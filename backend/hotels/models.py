from django.conf import settings
from django.db import models


class Hotel(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)

    description = models.TextField(blank=True)

    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)

    address = models.TextField()
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)

    timezone = models.CharField(
        max_length=64,
        default="Africa/Kigali"
    )

    check_in_time = models.TimeField(default="14:00")
    check_out_time = models.TimeField(default="11:00")

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

from django.conf import settings


class HotelMembership(models.Model):

    class Role(models.TextChoices):
        OWNER = "OWNER", "Owner"
        MANAGER = "MANAGER", "Manager"
        RECEPTIONIST = "RECEPTIONIST", "Receptionist"
        ACCOUNTANT = "ACCOUNTANT", "Accountant"
        HOUSEKEEPING = "HOUSEKEEPING", "Housekeeping"

    hotel = models.ForeignKey(
        Hotel,
        on_delete=models.CASCADE,
        related_name="memberships"
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="hotel_memberships"
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices
    )

    is_active = models.BooleanField(default=True)

    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["hotel__name", "user__username"]
        constraints = [
            models.UniqueConstraint(
                fields=["hotel", "user"],
                name="unique_user_hotel_membership"
            )
        ]

    def __str__(self):
        return f"{self.user} - {self.hotel} ({self.role})"

