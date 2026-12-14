
from django.contrib import admin
from .models import Room, RoomCategory


@admin.register(RoomCategory)
class RoomCategoryAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'code',
        'default_price_per_night',
        'default_capacity',
        'is_active',
    )

    list_filter = (
        'is_active',
    )

    search_fields = (
        'name',
        'code',
        'description',
    )

    ordering = ('name',)


@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):

    list_display = (
        'room_number',
        'category',
        'room_type',
        'price_per_night',
        'capacity',
        'status',
    )

    list_filter = (
        'category',
        'room_type',
        'status',
    )

    search_fields = (
        'room_number',
        'description',
    )

    ordering = ('room_number',)
