from datetime import date, datetime, time, timedelta
from django.utils import timezone
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from customers.models import CustomerProfile
from employees.models import Employee
from rooms.models import Room
from bookings.models import Booking
from payments.models import Payment


User = get_user_model()


class DashboardReportAPITests(APITestCase):

    def setUp(self):
        self.admin = User.objects.create_user(
            username="report_admin",
            password="TestPassword123!",
            role="ADMIN"
        )

        self.receptionist = User.objects.create_user(
            username="report_receptionist",
            password="TestPassword123!",
            role="RECEPTIONIST"
        )

        self.customer = User.objects.create_user(
            username="report_customer",
            password="TestPassword123!",
            role="CUSTOMER"
        )

        self.report_url = reverse("dashboard-report")

        CustomerProfile.objects.create(
            user=self.customer,
            address="Kigali, Rwanda"
        )

        Employee.objects.create(
            full_name="John Employee",
            email="john.report@example.com",
            phone="+250788123456",
            position="Receptionist",
            salary="500000.00",
            hire_date=date(2025, 1, 15),
            employment_status="ACTIVE"
        )

        self.vacant_room = self.create_room(
            "101",
            Room.RoomStatus.VACANT
        )

        self.available_room = self.create_room(
            "102",
            Room.RoomStatus.AVAILABLE
        )

        self.occupied_room = self.create_room(
            "103",
            Room.RoomStatus.OCCUPIED
        )

        self.pending_booking = self.create_booking(
            self.vacant_room,
            Booking.BookingStatus.PENDING
        )

        self.confirmed_booking = self.create_booking(
            self.available_room,
            Booking.BookingStatus.CONFIRMED
        )

        self.cancelled_booking = self.create_booking(
            self.occupied_room,
            Booking.BookingStatus.CANCELLED
        )

        Payment.objects.create(
            booking=self.confirmed_booking,
            amount=Decimal("120.50"),
            payment_method=Payment.PaymentMethod.CASH,
            status=Payment.PaymentStatus.COMPLETED
        )

        Payment.objects.create(
            booking=self.confirmed_booking,
            amount=Decimal("50.000"),
            payment_method=Payment.PaymentMethod.CARD,
            status=Payment.PaymentStatus.PENDING
        )

        Payment.objects.create(
            booking=self.confirmed_booking,
            amount=Decimal("25.00"),
            payment_method=Payment.PaymentMethod.CASH,
            status=Payment.PaymentStatus.REJECTED
        )

    def create_room(self, room_number, room_status):
        return Room.objects.create(
            room_number=room_number,
            room_type=Room.RoomType.SINGLE,
            description="Report test room",
            price_per_night="100.000",
            capacity=1,
            status=room_status
        )

    def create_booking(self, room, booking_status):
        return Booking.objects.create(
        customer=self.customer,
        room=room,
        check_in=date(2026, 12, 25),
        check_out=date(2026, 12, 27),
        number_of_guests=1,
        total_price=Decimal("200.00"),
        status=booking_status
    )
    def test_admin_can_access_dashboard_without_is_staff(self):
        self.assertFalse(self.admin.is_staff)

        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.report_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_dashboard_returns_correct_statistics(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.report_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["total_customers"], 1)
        self.assertEqual(response.data["total_employees"], 1)
        self.assertEqual(response.data["total_rooms"], 3)

        self.assertEqual(response.data["available_rooms"], 2)

        self.assertEqual(response.data["total_bookings"], 3)
        self.assertEqual(response.data["pending_bookings"], 1)
        self.assertEqual(response.data["confirmed_bookings"], 1)
        self.assertEqual(response.data["cancelled_bookings"], 1)

        self.assertEqual(response.data["total_payments"], 3)
        self.assertEqual(response.data["completed_payments"], 1)

    def test_revenue_includes_only_completed_payments(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.get(self.report_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(
            response.data["total_revenue"],
            Decimal("120.50")
        )

    def test_receptionist_cannot_access_dashboard(self):
        self.client.force_authenticate(user=self.receptionist)

        response = self.client.get(self.report_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_customer_cannot_access_dashboard(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.report_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_unauthenticated_user_cannot_access_dashboard(self):
        response = self.client.get(self.report_url)

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN
            ]
        )

class AnalyticsReportAPITests(APITestCase):

    def setUp(self):
        User = get_user_model()

        self.admin = User.objects.create_user(
            username="analytics_admin",
            password="TestPassword123!",
            role="ADMIN",
            is_staff=False
        )

        self.receptionist = User.objects.create_user(
            username="analytics_receptionist",
            password="TestPassword123!",
            role="RECEPTIONIST"
        )

        self.customer = User.objects.create_user(
            username="analytics_customer",
            password="TestPassword123!",
            role="CUSTOMER"
        )

        self.client.force_authenticate(user=self.admin)

        self.report_url = reverse("analytics-report")

        self.start_date = date(2026, 12, 25)
        self.end_date = date(2026, 12, 26)

        self.customer_profile = CustomerProfile.objects.create(
            user=self.customer
        )

        self.room = Room.objects.create(
            room_number="AN101",
            room_type="SINGLE",
            description="Analytics test room",
            price_per_night=100,
            capacity=1,
            status="VACANT"
        )

    def create_booking(
        self,
        room,
        check_in,
        check_out,
        booking_status="CONFIRMED"
    ):
        booking = Booking.objects.create(
            customer=self.customer,
            room=room,
            check_in=check_in,
            check_out=check_out,
            number_of_guests=1,
            total_price=Decimal("200.00"),
            status=booking_status
        )

        Booking.objects.filter(pk=booking.pk).update(
            created_at=timezone.make_aware(
                datetime.combine(check_in, time.min)
            )
        )

        return booking

    def create_payment(
        self,
        booking,
        amount,
        payment_status,
        payment_date
    ):
        return Payment.objects.create(
            booking=booking,
            amount=Decimal(amount),
            payment_method="CASH",
            status=payment_status,
            payment_date=payment_date
        )

    def test_analytics_returns_selected_date_range(self):
        self.create_booking(
            self.room,
            self.start_date,
            date(2026, 12, 27)
        )

        response = self.client.get(
            self.report_url,
            {
                "start_date": "2026-12-25",
                "end_date": "2026-12-26"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["total_bookings"], 1)
        self.assertEqual(
        response.data["start_date"],
        "2026-12-25"
)
        self.assertEqual(
        response.data["end_date"],
        "2026-12-26"
)

    def test_revenue_includes_only_completed_payments(self):
        booking = self.create_booking(
            self.room,
            self.start_date,
            date(2026, 12, 27)
        )

        payment_date = timezone.make_aware(
            datetime(2026, 12, 25, 12, 0)
        )

        self.create_payment(
            booking,
            "150.00",
            "COMPLETED",
            payment_date
        )

        self.create_payment(
            booking,
            "50.00",
            "PENDING",
            payment_date
        )

        response = self.client.get(
            self.report_url,
            {
                "start_date": "2026-12-25",
                "end_date": "2026-12-26"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["total_revenue"],
            "150.00"
        )

    def test_revenue_trend_uses_payment_date(self):
        booking = self.create_booking(
            self.room,
            self.start_date,
            date(2026, 12, 27)
        )

        payment_date = timezone.make_aware(
            datetime(2026, 12, 25, 12, 0)
        )

        self.create_payment(
            booking,
            "175.00",
            "COMPLETED",
            payment_date
        )

        response = self.client.get(
            self.report_url,
            {
                "start_date": "2026-12-25",
                "end_date": "2026-12-26"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        first_day = response.data["revenue_trends"][0]

        self.assertEqual(first_day["period"], "2026-12-25")
        self.assertEqual(
            first_day["revenue"],
            "175.00"
        )

    def test_occupancy_does_not_double_count_overlapping_bookings(self):
        self.create_booking(
            self.room,
            date(2026, 12, 25),
            date(2026, 12, 27)
        )

        self.create_booking(
            self.room,
            date(2026, 12, 25),
            date(2026, 12, 27)
        )

        response = self.client.get(
            self.report_url,
            {
                "start_date": "2026-12-25",
                "end_date": "2026-12-26"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["occupied_room_nights"], 2)
        self.assertEqual(response.data["total_room_nights"], 2)
        self.assertEqual(response.data["occupancy_rate"], 100.0)

    def test_invalid_date_range_is_rejected(self):
        response = self.client.get(
            self.report_url,
            {
                "start_date": "2026-12-27",
                "end_date": "2026-12-25"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_reporting_period_over_366_days_is_rejected(self):
        response = self.client.get(
            self.report_url,
            {
                "start_date": "2025-01-01",
                "end_date": "2026-01-02"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_receptionist_cannot_access_analytics(self):
        self.client.force_authenticate(user=self.receptionist)

        response = self.client.get(self.report_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_customer_cannot_access_analytics(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.report_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )