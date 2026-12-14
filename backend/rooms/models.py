
from django.db import models


class RoomCategory(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    code = models.CharField(
        max_length=20,
        unique=True
    )

    description = models.TextField(blank=True)

    default_price_per_night = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    default_capacity = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    amenities = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class Room(models.Model):

    class RoomType(models.TextChoices):
        SINGLE = 'SINGLE', 'Single'
        DOUBLE = 'DOUBLE', 'Double'
        DELUXE = 'DELUXE', 'Deluxe'
        SUITE = 'SUITE', 'Suite'

    class RoomStatus(models.TextChoices):
        VACANT = 'VACANT', 'Vacant'
        OCCUPIED = 'OCCUPIED', 'Occupied'
        RESERVED = 'RESERVED', 'Reserved'
        DIRTY = 'DIRTY', 'Dirty'
        CLEANING = 'CLEANING', 'Cleaning'
        OUT_OF_ORDER = 'OUT_OF_ORDER', 'Out of Order'

        # Keep existing values temporarily for compatibility
        AVAILABLE = 'AVAILABLE', 'Available (Legacy)'
        MAINTENANCE = 'MAINTENANCE', 'Under Maintenance (Legacy)'

    category = models.ForeignKey(
        RoomCategory,
        on_delete=models.PROTECT,
        related_name='rooms',
        null=True,
        blank=True
)
    room_number = models.CharField(
        max_length=20,
        unique=True
    )

    room_type = models.CharField(
        max_length=20,
        choices=RoomType.choices
    )

    description = models.TextField()

    price_per_night = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    capacity = models.PositiveIntegerField()

    amenities = models.TextField(
        blank=True,
        help_text="Example: WiFi, TV, Air Conditioning"
    )

    image = models.ImageField(
        upload_to='rooms/',
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=RoomStatus.choices,
        default=RoomStatus.AVAILABLE
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Room {self.room_number} - {self.room_type}"
