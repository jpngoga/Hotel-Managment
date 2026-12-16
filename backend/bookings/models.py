from django.db import models
from django.conf import settings
from rooms.models import Room


class Booking(models.Model):

    class BookingStatus(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        CONFIRMED = 'CONFIRMED', 'Confirmed'
        CHECKED_IN = 'CHECKED_IN', 'Checked In'
        CANCELLED = 'CANCELLED', 'Cancelled'
        COMPLETED = 'COMPLETED', 'Completed'

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='bookings'
    )

    room = models.ForeignKey(
        Room,
        on_delete=models.PROTECT,
        related_name='bookings'
    )

    check_in = models.DateField()
    check_out = models.DateField()

    number_of_guests = models.PositiveIntegerField(default=1)

    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=BookingStatus.choices,
        default=BookingStatus.PENDING
    )

    class BookingSource(models.TextChoices):
        ONLINE = 'ONLINE', 'Online'
        STAFF = 'STAFF', 'Staff'
        WALK_IN = 'WALK_IN', 'Walk-in'

    source = models.CharField(
        max_length=20,
        choices=BookingSource.choices,
        default=BookingSource.ONLINE
    )


    checked_in_at = models.DateTimeField(
        null=True,
        blank=True
    )

    checked_out_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Booking {self.id} - Room {self.room.room_number}"



class RoomTransfer(models.Model):
    booking = models.ForeignKey(
        Booking,
        on_delete=models.PROTECT,
        related_name='room_transfers'
    )

    from_room = models.ForeignKey(
        Room,
        on_delete=models.PROTECT,
        related_name='transfers_from'
    )

    to_room = models.ForeignKey(
        Room,
        on_delete=models.PROTECT,
        related_name='transfers_to'
    )

    transferred_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='room_transfers'
    )

    reason = models.TextField(blank=True)

    transferred_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return (
            f"Booking {self.booking_id}: "
            f"Room {self.from_room.room_number} to "
            f"Room {self.to_room.room_number}"
        )

class BookingCancellation(models.Model):
    booking = models.ForeignKey(
        Booking,
        on_delete=models.PROTECT,
        related_name='cancellations'
    )
    reason = models.TextField()
    cancelled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='booking_cancellations'
    )
    cancelled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-cancelled_at']

    def __str__(self):
        return f"Cancellation for Booking {self.booking_id}"
