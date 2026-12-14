
from django.db import models
from django.db import models
from django.conf import settings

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


class RoomServiceRecord(models.Model):

    class RecordType(models.TextChoices):
        MAINTENANCE = 'MAINTENANCE', 'Maintenance'
        INSPECTION = 'INSPECTION', 'Inspection'

    class RecordStatus(models.TextChoices):
        SCHEDULED = 'SCHEDULED', 'Scheduled'
        IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
        COMPLETED = 'COMPLETED', 'Completed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    room = models.ForeignKey(
        Room,
        on_delete=models.PROTECT,
        related_name='service_records'
    )

    record_type = models.CharField(
        max_length=20,
        choices=RecordType.choices,
        default=RecordType.MAINTENANCE
    )

    title = models.CharField(max_length=200)

    description = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=RecordStatus.choices,
        default=RecordStatus.SCHEDULED
    )

    scheduled_date = models.DateField()

    completed_date = models.DateField(
        null=True,
        blank=True
    )

    follow_up_date = models.DateField(
        null=True,
        blank=True
    )

    cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    findings = models.TextField(blank=True)

    notes = models.TextField(blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='room_service_records'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.get_record_type_display()} - Room {self.room.room_number}"

class RoomPricingPlan(models.Model):

    class PricingType(models.TextChoices):
        STANDARD = 'STANDARD', 'Standard'
        WEEKEND = 'WEEKEND', 'Weekend'
        SEASONAL = 'SEASONAL', 'Seasonal'
        EVENT = 'EVENT', 'Event'

    name = models.CharField(max_length=150)

    pricing_type = models.CharField(
        max_length=20,
        choices=PricingType.choices
    )

    category = models.ForeignKey(
        RoomCategory,
        on_delete=models.CASCADE,
        related_name='pricing_plans',
        null=True,
        blank=True
    )

    price_per_night = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    start_date = models.DateField(null=True, blank=True)

    end_date = models.DateField(null=True, blank=True)

    event_name = models.CharField(
        max_length=150,
        blank=True
    )

    priority = models.PositiveIntegerField(default=1)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} - {self.price_per_night}"
