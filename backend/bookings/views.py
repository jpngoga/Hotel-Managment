from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404

from rest_framework import generics, status, serializers
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError, PermissionDenied
from rest_framework.response import Response

from drf_spectacular.utils import (
    extend_schema,
    inline_serializer,
    OpenApiResponse,
)

from rooms.models import Room, RoomPricingPlan

from .models import Booking, RoomTransfer, BookingCancellation
from .serializers import (
    BookingSerializer,
    CustomerBookingSerializer,
    RoomTransferRequestSerializer,
    RoomTransferResponseSerializer,
    BookingCheckInResponseSerializer,
    BookingCheckOutResponseSerializer,
    BookingCancellationRequestSerializer,
    BookingCancellationResponseSerializer,
)



def calculate_booking_total(room, check_in, check_out):
    """
    Calculate the booking total using the best applicable
    pricing plan for each night.
    """

    plans = list(
        RoomPricingPlan.objects.filter(
            is_active=True
        ).filter(
            category__isnull=True
        ) | RoomPricingPlan.objects.filter(
            is_active=True,
            category_id=room.category_id
        )
    ) if room.category_id else list(
        RoomPricingPlan.objects.filter(
            is_active=True,
            category__isnull=True
        )
    )

    # Higher priority wins. Category-specific plans win ties.
    plans.sort(
        key=lambda plan: (
            -plan.priority,
            plan.category_id is None
        )
    )

    total = Decimal('0.00')
    current_date = check_in

    while current_date < check_out:
        selected_price = room.price_per_night

        for plan in plans:
            # Apply optional date boundaries.
            if plan.start_date and current_date < plan.start_date:
                continue

            if plan.end_date and current_date > plan.end_date:
                continue

            # Check whether the plan applies to this night.
            if plan.pricing_type == 'STANDARD':
                applies = True

            elif plan.pricing_type == 'WEEKEND':
                applies = current_date.weekday() >= 5

            elif plan.pricing_type in ('SEASONAL', 'EVENT'):
                applies = True

            else:
                applies = False

            if applies:
                selected_price = plan.price_per_night
                break

        total += selected_price
        current_date += timezone.timedelta(days=1)

    return total
class BookingListCreateView(generics.ListCreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.is_staff:
            return Booking.objects.all()

        return Booking.objects.filter(customer=user)

    def perform_create(self, serializer):
        user = self.request.user

        room = serializer.validated_data['room']
        check_in = serializer.validated_data['check_in']
        check_out = serializer.validated_data['check_out']

        if check_in < timezone.localdate():
            raise ValidationError(
                "Check-in date cannot be in the past."
            )

        if room.status in [
            'DIRTY',
            'CLEANING',
            'OUT_OF_ORDER',
            'MAINTENANCE'
        ]:
            raise ValidationError(
                "This room is not currently available for booking."
            )

        if user.is_staff:
            customer = serializer.validated_data.get('customer')

            if customer is None:
                raise ValidationError(
                    {"customer": "Please select a customer."}
                )

            requested_source = self.request.data.get('source')

            if requested_source not in (None, 'STAFF', 'WALK_IN'):
                raise ValidationError(
                    {"source": "Staff bookings must use STAFF or WALK_IN."}
                )

            booking_source = (
                Booking.BookingSource.WALK_IN
                if requested_source == 'WALK_IN'
                else Booking.BookingSource.STAFF
            )

        else:
            customer = user
            booking_source = Booking.BookingSource.ONLINE

        with transaction.atomic():
            overlapping = Booking.objects.select_for_update().filter(
                room=room,
                status__in=[
                    Booking.BookingStatus.PENDING,
                    Booking.BookingStatus.CONFIRMED
                ],
                check_in__lt=check_out,
                check_out__gt=check_in
            )

            if overlapping.exists():
                raise ValidationError(
                    "This room is already booked for the selected dates."
                )

            total_price = calculate_booking_total(
                room,
                check_in,
                check_out
            )

            serializer.save(
                customer=customer,
                total_price=total_price,
                status=(
                    Booking.BookingStatus.CONFIRMED
                    if booking_source == Booking.BookingSource.WALK_IN
                    else Booking.BookingStatus.PENDING
                ),
                source=booking_source
            )
class BookingDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.is_staff:
            return Booking.objects.all()

        return Booking.objects.filter(customer=user)

    def perform_update(self, serializer):
        if not self.request.user.is_staff:
            raise PermissionDenied(
                "Only staff members can update bookings."
            )

        instance = self.get_object()

        requested_status = serializer.validated_data.get('status')

        if requested_status is not None:
            raise ValidationError(
            "Use the dedicated booking action to change booking status."
            )
            if requested_status != Booking.BookingStatus.CANCELLED:
                raise ValidationError(
                    "Use the dedicated check-in or check-out action "
                    "to change booking status."
                )

            if instance.status not in [
                Booking.BookingStatus.PENDING,
                Booking.BookingStatus.CONFIRMED
            ]:
                raise ValidationError(
                    "Only pending or confirmed bookings can be cancelled."
                )

        if instance.status in [
            Booking.BookingStatus.CHECKED_IN,
            Booking.BookingStatus.COMPLETED,
            Booking.BookingStatus.CANCELLED
        ]:
            raise ValidationError(
                "This booking can no longer be edited."
            )

        room = serializer.validated_data.get(
            'room', instance.room
        )
        check_in = serializer.validated_data.get(
            'check_in', instance.check_in
        )
        check_out = serializer.validated_data.get(
            'check_out', instance.check_out
        )
        booking_status = serializer.validated_data.get(
            'status', instance.status
        )

        if check_in < timezone.localdate() and (
            check_in != instance.check_in
        ):
            raise ValidationError(
                "Check-in date cannot be moved into the past."
            )

        if room.status in [
            'DIRTY',
            'CLEANING',
            'OUT_OF_ORDER',
            'MAINTENANCE'
        ] and room != instance.room:
            raise ValidationError(
                "The selected room is not available for booking."
            )

        with transaction.atomic():
            if booking_status in [
                Booking.BookingStatus.PENDING,
                Booking.BookingStatus.CONFIRMED
            ]:
                overlapping = Booking.objects.select_for_update().filter(
                    room=room,
                    status__in=[
                        Booking.BookingStatus.PENDING,
                        Booking.BookingStatus.CONFIRMED
                    ],
                    check_in__lt=check_out,
                    check_out__gt=check_in
                ).exclude(pk=instance.pk)

                if overlapping.exists():
                    raise ValidationError(
                        "This room is already booked for the selected dates."
                    )

            total_price = calculate_booking_total(
                room,
                check_in,
                check_out
            )

            serializer.save(total_price=total_price)

    def perform_destroy(self, instance):
        if not self.request.user.is_staff:
            raise PermissionDenied(
                "Only staff members can delete bookings."
            )

        instance.delete()


class RoomTransferCreateView(generics.GenericAPIView):
    serializer_class = RoomTransferRequestSerializer
    permission_classes = [IsAuthenticated]


    @extend_schema(
        summary="Transfer booking to another room",
        description=(
            "Transfers an existing booking to another room. "
            "Only authenticated staff members can perform this action. "
            "The destination room must be operationally available "
            "and have sufficient capacity."
        ),
        request=RoomTransferRequestSerializer,
        responses={
            200: RoomTransferResponseSerializer,
            400: OpenApiResponse(
                description="Invalid transfer request or unavailable room."
            ),
            403: OpenApiResponse(
                description="Only staff members can transfer rooms."
            ),
            404: OpenApiResponse(
                description="Booking or destination room not found."
            ),
        },
    )

    def post(self, request, pk):
        if not request.user.is_staff:
            raise PermissionDenied(
                "Only staff members can transfer rooms."
            )

        new_room_id = request.data.get('new_room_id')
        reason = request.data.get('reason', '')

        if not new_room_id:
            raise ValidationError(
                {"new_room_id": "A destination room is required."}
            )

        with transaction.atomic():
            booking = get_object_or_404(
                Booking.objects.select_for_update(),
                pk=pk
            )

            if booking.status not in [
                Booking.BookingStatus.PENDING,
                Booking.BookingStatus.CONFIRMED
            ]:
                raise ValidationError(
                    "Only pending or confirmed bookings can be transferred."
                )

            new_room = get_object_or_404(
                Room.objects.select_for_update(),
                pk=new_room_id
            )

            if new_room.id == booking.room_id:
                raise ValidationError(
                    "The destination must be a different room."
                )

            if booking.number_of_guests > new_room.capacity:
                raise ValidationError(
                    "The destination room does not have enough capacity."
                )

            unavailable_statuses = [
                'OCCUPIED',
                'RESERVED',
                'DIRTY',
                'CLEANING',
                'OUT_OF_ORDER',
                'MAINTENANCE'
            ]

            if new_room.status in unavailable_statuses:
                raise ValidationError(
                    "The destination room is not operationally available."
                )

            overlapping = Booking.objects.select_for_update().filter(
                room=new_room,
                status__in=[
                    Booking.BookingStatus.PENDING,
                    Booking.BookingStatus.CONFIRMED
                ],
                check_in__lt=booking.check_out,
                check_out__gt=booking.check_in
            )

            if overlapping.exists():
                raise ValidationError(
                    "The destination room is already booked for these dates."
                )

            old_room = booking.room

            RoomTransfer.objects.create(
                booking=booking,
                from_room=old_room,
                to_room=new_room,
                transferred_by=request.user,
                reason=reason
            )

            booking.room = new_room
            booking.total_price = calculate_booking_total(
                new_room,
                booking.check_in,
                booking.check_out
            )

            booking.save(update_fields=[
                'room',
                'total_price',
                'updated_at'
            ])

        return Response(
            {
                "message": "Room transferred successfully.",
                "booking_id": booking.id,
                "from_room": old_room.room_number,
                "to_room": new_room.room_number,
                "new_total_price": str(booking.total_price)
            },
            status=status.HTTP_200_OK
        )


class BookingCheckInView(generics.GenericAPIView):

    permission_classes = [IsAuthenticated]
    @extend_schema(
        summary="Check in a guest",
        description=(
            "Checks in a guest with a confirmed booking. "
            "Only authenticated staff members can perform this action. "
            "Early check-in may result in an additional charge."
        ),
        request=None,
        responses={
            200: BookingCheckInResponseSerializer,
            400: OpenApiResponse(
                description="Booking cannot be checked in."
            ),
            403: OpenApiResponse(
                description="Only staff members can check in guests."
            ),
            404: OpenApiResponse(
                description="Booking not found."
            ),
        },
    )

    def post(self, request, pk):

        if not request.user.is_staff:
            raise PermissionDenied(
                "Only staff members can check in guests."
            )

        with transaction.atomic():

            booking = get_object_or_404(
                Booking.objects.select_for_update(),
                pk=pk
            )

            if booking.status != Booking.BookingStatus.CONFIRMED:
                raise ValidationError(
                    "Only confirmed bookings can be checked in."
                )

            today = timezone.localdate()
            previous_check_in = booking.check_in
            previous_total = booking.total_price

            if today >= booking.check_out:
                raise ValidationError(
                    "This booking has already passed its checkout date."
                )

            early_check_in = today < previous_check_in
            additional_nights = 0
            additional_charge = Decimal('0.00')

            room = Room.objects.select_for_update().get(
                pk=booking.room_id
            )

            unavailable_statuses = [
                Room.RoomStatus.OCCUPIED,
                Room.RoomStatus.DIRTY,
                Room.RoomStatus.CLEANING,
                Room.RoomStatus.OUT_OF_ORDER,
                Room.RoomStatus.MAINTENANCE
            ]

            if room.status in unavailable_statuses:
                raise ValidationError(
                    "The room is not operationally available for check-in."
                )

            if early_check_in:

                overlapping = Booking.objects.select_for_update().filter(
                    room=room,
                    status__in=[
                        Booking.BookingStatus.PENDING,
                        Booking.BookingStatus.CONFIRMED
                    ],
                    check_in__lt=previous_check_in,
                    check_out__gt=today
                ).exclude(pk=booking.pk)

                if overlapping.exists():
                    raise ValidationError(
                        "The room is already booked during the requested early check-in period."
                    )

                additional_nights = (previous_check_in - today).days

                new_total = calculate_booking_total(
                    room,
                    today,
                    booking.check_out
                )

                additional_charge = new_total - previous_total

                booking.check_in = today
                booking.total_price = new_total

            booking.status = Booking.BookingStatus.CHECKED_IN
            booking.checked_in_at = timezone.now()

            room.status = Room.RoomStatus.OCCUPIED

            booking.save(update_fields=[
                'check_in',
                'total_price',
                'status',
                'checked_in_at',
                'updated_at'
            ])

            room.save(update_fields=['status'])

        return Response(
            {
                "message": "Guest checked in successfully.",
                "booking_id": booking.id,
                "status": booking.status,
                "checked_in_at": booking.checked_in_at,
                "early_check_in": early_check_in,
                "previous_check_in": previous_check_in,
                "new_check_in": booking.check_in,
                "additional_nights": additional_nights,
                "additional_charge": str(additional_charge),
                "new_total_price": str(booking.total_price)
            },
            status=status.HTTP_200_OK
        )


class BookingCheckOutView(generics.GenericAPIView):

    permission_classes = [IsAuthenticated]
    @extend_schema(
    summary="Check out a guest",
    description=(
        "Checks out a guest with an active checked-in booking. "
        "Only authenticated staff members can perform this action. "
        "The room is marked as dirty after checkout."
    ),
    request=None,
    responses={
        200: BookingCheckOutResponseSerializer,
        400: OpenApiResponse(
            description="Booking cannot be checked out."
        ),
        403: OpenApiResponse(
            description="Only staff members can check out guests."
        ),
        404: OpenApiResponse(
            description="Booking not found."
        ),
    },
)

    def post(self, request, pk):

        if not request.user.is_staff:
            raise PermissionDenied(
                "Only staff members can check out guests."
            )

        with transaction.atomic():

            booking = get_object_or_404(
                Booking.objects.select_for_update(),
                pk=pk
            )

            if booking.status != Booking.BookingStatus.CHECKED_IN:
                raise ValidationError(
                    "Only checked-in bookings can be checked out."
                )

            room = Room.objects.select_for_update().get(
                pk=booking.room_id
            )

            if room.status != Room.RoomStatus.OCCUPIED:
                raise ValidationError(
                    "The room is not marked as occupied."
                )

            booking.status = Booking.BookingStatus.COMPLETED
            booking.checked_out_at = timezone.now()

            room.status = Room.RoomStatus.DIRTY

            booking.save(update_fields=[
                'status',
                'checked_out_at',
                'updated_at'
            ])

            room.save(update_fields=['status'])

        return Response(
            {
                "message": "Guest checked out successfully.",
                "booking_id": booking.id,
                "status": booking.status,
                "checked_out_at": booking.checked_out_at,
                "room_status": room.status
            },
            status=status.HTTP_200_OK
        )
class BookingCancellationView(generics.GenericAPIView):

    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary="Cancel a booking",
        description=(
            "Cancels a pending or confirmed booking. "
            "Staff can cancel any booking. Customers can only "
            "cancel their own bookings. A cancellation reason is required."
        ),
        request=BookingCancellationRequestSerializer,
        responses={
            200: BookingCancellationResponseSerializer,
            400: OpenApiResponse(
                description=(
                    "A cancellation reason is required, "
                    "or the booking cannot be cancelled."
                )
            ),
            403: OpenApiResponse(
                description="You are not permitted to cancel this booking."
            ),
            404: OpenApiResponse(
                description="Booking not found."
            ),
        },
    )
    def post(self, request, pk):

        if request.user.is_staff:
            bookings = Booking.objects.all()
        elif request.user.role == 'CUSTOMER':
            bookings = Booking.objects.filter(customer=request.user)
        else:
            raise PermissionDenied(
                "Only staff members and customers can cancel bookings."
            )

        reason = request.data.get('reason', '').strip()

        if not reason:
            raise ValidationError({
                "reason": "A cancellation reason is required."
            })

        with transaction.atomic():
            booking = get_object_or_404(
                bookings.select_for_update(),
                pk=pk
            )

            if booking.status not in [
                Booking.BookingStatus.PENDING,
                Booking.BookingStatus.CONFIRMED
            ]:
                raise ValidationError(
                    "Only pending or confirmed bookings can be cancelled."
                )

            cancellation = BookingCancellation.objects.create(
                booking=booking,
                reason=reason,
                cancelled_by=request.user
            )

            booking.status = Booking.BookingStatus.CANCELLED
            booking.save(update_fields=['status', 'updated_at'])

        return Response(
            {
                "message": "Booking cancelled successfully.",
                "booking_id": booking.id,
                "status": booking.status,
                "reason": cancellation.reason,
                "cancelled_by": request.user.username,
                "cancelled_at": cancellation.cancelled_at
            },
            status=status.HTTP_200_OK
        )

class CustomerBookingListView(generics.ListAPIView):

    serializer_class = CustomerBookingSerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        if self.request.user.role != 'CUSTOMER':
            raise PermissionDenied(
                "Only customers can view their booking history."
            )

        return Booking.objects.filter(
            customer=self.request.user
        ).select_related(
            'room'
        ).order_by(
            '-created_at'
        )