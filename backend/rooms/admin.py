
from django.contrib import admin

from .models import (
    Room,
    RoomCategory,
    RoomPricingPlan,
    RoomServiceRecord,
)


@admin.register(RoomCategory)
class RoomCategoryAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'code',
        'default_price_per_night',
        'default_capacity',
        'is_active',
    )
    list_filter = ('is_active',)
    search_fields = ('name', 'code', 'description')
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
    list_filter = ('category', 'room_type', 'status')
    search_fields = ('room_number', 'description')
    ordering = ('room_number',)


@admin.register(RoomPricingPlan)
class RoomPricingPlanAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'pricing_type',
        'category',
        'price_per_night',
        'start_date',
        'end_date',
        'priority',
        'is_active',
    )
    list_filter = ('pricing_type', 'category', 'is_active')
    search_fields = ('name', 'event_name')
    ordering = ('-priority', 'name')


@admin.register(RoomServiceRecord)
class RoomServiceRecordAdmin(admin.ModelAdmin):
    list_display = (
        'room',
        'record_type',
        'title',
        'status',
        'scheduled_date',
        'completed_date',
        'cost',
    )
    list_filter = ('record_type', 'status', 'scheduled_date')
    search_fields = ('room__room_number', 'title', 'description')
    ordering = ('-scheduled_date',)
