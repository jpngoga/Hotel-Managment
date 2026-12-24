from django.db import models
from datetime import timedelta
from django.utils import timezone
from rest_framework.fields import DateField
from rest_framework.exceptions import ValidationError
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import BasePermission
from drf_spectacular.utils import extend_schema

from .serializers import (
    DashboardReportSerializer,
    AnalyticsReportSerializer,
)
from rooms.models import Room
from bookings.models import Booking
from customers.models import CustomerProfile
from employees.models import Employee
from payments.models import Payment


class IsHotelAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "ADMIN"
        )


class DashboardReportView(APIView):
    permission_classes = [IsHotelAdmin]

    @extend_schema(
        summary="Retrieve dashboard report",
        description="Returns summary statistics for the hotel management dashboard.",
        responses=DashboardReportSerializer,
    )
    def get(self, request):
        report = {
            "total_customers": CustomerProfile.objects.count(),
            "total_employees": Employee.objects.count(),
            "total_rooms": Room.objects.count(),
            "available_rooms": Room.objects.filter(
                status__in=[
                    Room.RoomStatus.VACANT,
                    Room.RoomStatus.AVAILABLE,
                ]
            ).count(),
            "total_bookings": Booking.objects.count(),
            "pending_bookings": Booking.objects.filter(
                status=Booking.BookingStatus.PENDING
            ).count(),
            "confirmed_bookings": Booking.objects.filter(
                status=Booking.BookingStatus.CONFIRMED
            ).count(),
            "cancelled_bookings": Booking.objects.filter(
                status=Booking.BookingStatus.CANCELLED
            ).count(),
            "total_payments": Payment.objects.count(),
            "completed_payments": Payment.objects.filter(
                status=Payment.PaymentStatus.COMPLETED
            ).count(),
            "total_revenue": Payment.objects.filter(
                status=Payment.PaymentStatus.COMPLETED
            ).aggregate(
                total=models.Sum("amount")
            )["total"] or 0,
        }

        return Response(report)

class AnalyticsReportView(APIView):
    permission_classes = [IsHotelAdmin]

    @extend_schema(
        summary="Retrieve hotel analytics",
        description=(
            "Returns date-filtered booking, revenue, "
            "occupancy, and trend statistics."
        ),
        responses=AnalyticsReportSerializer,
    )
    def get(self, request):
        today = timezone.localdate()

        default_start = today.replace(day=1)

        date_field = DateField()

        try:
            start_date = date_field.run_validation(
                request.query_params.get(
                    "start_date",
                    default_start.isoformat()
                )
            )
            end_date = date_field.run_validation(
                request.query_params.get(
                    "end_date",
                    today.isoformat()
                )
            )
        except ValidationError:
            raise ValidationError(
                "Dates must use YYYY-MM-DD format."
            )

        if start_date > end_date:
            raise ValidationError(
                "start_date cannot be after end_date."
            )

        days = (end_date - start_date).days + 1

        if days > 366:
            raise ValidationError(
                "The reporting period cannot exceed 366 days."
            )

        booking_period = Booking.objects.filter(
            created_at__date__range=(start_date, end_date)
        )

        payment_period = Payment.objects.filter(
            status=Payment.PaymentStatus.COMPLETED,
            payment_date__date__range=(start_date, end_date)
        )

        revenue = payment_period.aggregate(
            total=models.Sum("amount")
        )["total"] or 0

        total_rooms = Room.objects.count()
        total_room_nights = total_rooms * days

        occupancy_bookings = Booking.objects.filter(
            status__in=[
                Booking.BookingStatus.CONFIRMED,
                Booking.BookingStatus.CHECKED_IN,
                Booking.BookingStatus.COMPLETED,
            ],
            check_in__lt=end_date + timedelta(days=1),
            check_out__gt=start_date,
               ).only(
            "check_in",
            "check_out",
            "room_id",
        )

        occupied_room_nights_set = set()

        for booking in occupancy_bookings:
            overlap_start = max(
                booking.check_in,
                start_date
            )
            overlap_end = min(
                booking.check_out,
                end_date + timedelta(days=1)
            )

            current_day = overlap_start

            while current_day < overlap_end:
                occupied_room_nights_set.add(
                    (booking.room_id, current_day)
                )
                current_day += timedelta(days=1)

        occupied_room_nights = len(
            occupied_room_nights_set
        )

        occupancy_rate = (
            occupied_room_nights / total_room_nights * 100
            if total_room_nights
            else 0
        )

        booking_trends = []
        revenue_trends = []

        for day_offset in range(days):
            current_date = start_date + timedelta(
                days=day_offset
            )

            booking_trends.append({
                "period": current_date.isoformat(),
                "bookings": booking_period.filter(
                    created_at__date=current_date
                ).count(),
            })

            daily_revenue = payment_period.filter(
                payment_date__date=current_date
            ).aggregate(
                total=models.Sum("amount")
            )["total"] or 0

            revenue_trends.append({
                "period": current_date.isoformat(),
                "revenue": daily_revenue,
            })

        report = {
            "start_date": start_date,
            "end_date": end_date,

            "total_bookings": booking_period.count(),

            "pending_bookings": booking_period.filter(
                status=Booking.BookingStatus.PENDING
            ).count(),

            "confirmed_bookings": booking_period.filter(
                status=Booking.BookingStatus.CONFIRMED
            ).count(),

            "checked_in_bookings": booking_period.filter(
                status=Booking.BookingStatus.CHECKED_IN
            ).count(),

            "completed_bookings": booking_period.filter(
                status=Booking.BookingStatus.COMPLETED
            ).count(),

            "cancelled_bookings": booking_period.filter(
                status=Booking.BookingStatus.CANCELLED
            ).count(),

            "total_revenue": revenue,

            "total_rooms": total_rooms,
            "occupied_room_nights": occupied_room_nights,
            "total_room_nights": total_room_nights,
            "occupancy_rate": round(occupancy_rate, 2),

            "booking_trends": booking_trends,
            "revenue_trends": revenue_trends,
        }

        return Response(
            AnalyticsReportSerializer(report).data
        )