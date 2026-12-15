from typing import Self

from django.db import transaction
from django.db.migrations import serializer
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.exceptions import ValidationError

from bookings.models import Booking

from .models import Room, RoomCategory, RoomPricingPlan, RoomServiceRecord
from .serializers import (
    RoomSerializer,
    RoomCategorySerializer,
    RoomPricingPlanSerializer,
    RoomServiceRecordSerializer
)


class RoomListCreateView(generics.ListCreateAPIView):
    serializer_class = RoomSerializer

    def get_queryset(self):
        queryset = Room.objects.select_related(
            'category'
        ).all().order_by('room_number')

        room_type = self.request.query_params.get('room_type')
        status = self.request.query_params.get('status')
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        capacity = self.request.query_params.get('capacity')

        if room_type:
            queryset = queryset.filter(room_type=room_type.upper())
        if status:
            queryset = queryset.filter(status=status.upper())
        if min_price:
            queryset = queryset.filter(price_per_night__gte=min_price)
        if max_price:
            queryset = queryset.filter(price_per_night__lte=max_price)
        if capacity:
            queryset = queryset.filter(capacity__gte=capacity)

        return queryset

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [AllowAny()]


class RoomDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Room.objects.select_related('category').all()
    serializer_class = RoomSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsAdminUser()]
        return [AllowAny()]


class RoomCategoryListCreateView(generics.ListCreateAPIView):
    serializer_class = RoomCategorySerializer

    def get_queryset(self):
        queryset = RoomCategory.objects.all().order_by('name')

        if not (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            queryset = queryset.filter(is_active=True)

        return queryset

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [AllowAny()]


class RoomCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = RoomCategorySerializer

    def get_queryset(self):
        queryset = RoomCategory.objects.all()

        if not (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            queryset = queryset.filter(is_active=True)

        return queryset

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsAdminUser()]
        return [AllowAny()]


class RoomPricingPlanListCreateView(generics.ListCreateAPIView):
    serializer_class = RoomPricingPlanSerializer

    def get_queryset(self):
        queryset = RoomPricingPlan.objects.select_related(
            'category'
        ).all().order_by('-priority', 'name')

        if not (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            queryset = queryset.filter(is_active=True)

        pricing_type = self.request.query_params.get('pricing_type')
        category = self.request.query_params.get('category')

        if pricing_type:
            queryset = queryset.filter(pricing_type=pricing_type.upper())

        if category:
            queryset = queryset.filter(category_id=category)

        return queryset

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [AllowAny()]


class RoomPricingPlanDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = RoomPricingPlanSerializer

    def get_queryset(self):
        queryset = RoomPricingPlan.objects.select_related(
            'category'
        ).all()

        if not (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            queryset = queryset.filter(is_active=True)

        return queryset

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsAdminUser()]
        return [AllowAny()]

def start_room_maintenance(room_id):
    with transaction.atomic():
        room = Room.objects.select_for_update().get(pk=room_id)

        if room.status in [
            Room.RoomStatus.OCCUPIED,
            Room.RoomStatus.RESERVED,
        ]:
            raise ValidationError(
                "Maintenance cannot start while the room "
                "is occupied or reserved."
            )

        active_bookings = Booking.objects.select_for_update().filter(
            room=room,
            status__in=[
                Booking.BookingStatus.PENDING,
                Booking.BookingStatus.CONFIRMED,
            ],
            check_out__gt=timezone.localdate(),
        )

        if active_bookings.exists():
            raise ValidationError(
                "Maintenance cannot start because this room "
                "has a future pending or confirmed booking."
            )

        room.status = Room.RoomStatus.OUT_OF_ORDER
        room.save(update_fields=['status', 'updated_at'])


class RoomServiceRecordListCreateView(generics.ListCreateAPIView):
    serializer_class = RoomServiceRecordSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = RoomServiceRecord.objects.select_related(
            'room', 'created_by'
        ).all().order_by('-scheduled_date', '-created_at')

        room = self.request.query_params.get('room')
        record_type = self.request.query_params.get('record_type')
        status = self.request.query_params.get('status')

        if room:
            queryset = queryset.filter(room_id=room)

        if record_type:
            queryset = queryset.filter(record_type=record_type.upper())

        if status:
            queryset = queryset.filter(status=status.upper())

        return queryset

    def perform_create(self, serializer):
        validated_data = serializer.validated_data

        record_type = validated_data.get('record_type')
        record_status = validated_data.get(
            'status',
            RoomServiceRecord.RecordStatus.SCHEDULED
        )
        room = validated_data['room']

        with transaction.atomic():
            serializer.save(created_by=self.request.user)

            if (
                record_type == RoomServiceRecord.RecordType.MAINTENANCE
                and record_status == RoomServiceRecord.RecordStatus.IN_PROGRESS
            ):
                start_room_maintenance(room.pk)

class RoomServiceRecordDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = RoomServiceRecord.objects.select_related(
        'room', 'created_by'
    ).all()
    serializer_class = RoomServiceRecordSerializer
    permission_classes = [IsAdminUser]
    def perform_update(self, serializer):
        instance = self.get_object()

        new_record_type = serializer.validated_data.get(
            'record_type', instance.record_type
        )
        new_status = serializer.validated_data.get(
            'status', instance.status
        )
        new_room = serializer.validated_data.get(
            'room', instance.room
        )

        should_start_maintenance = (
            new_record_type == RoomServiceRecord.RecordType.MAINTENANCE
            and new_status == RoomServiceRecord.RecordStatus.IN_PROGRESS
            and (
                instance.record_type != RoomServiceRecord.RecordType.MAINTENANCE
                or instance.status != RoomServiceRecord.RecordStatus.IN_PROGRESS
                or instance.room_id != new_room.pk
            )
        )

        with transaction.atomic():
            serializer.save()

            if should_start_maintenance:
                start_room_maintenance(new_room.pk)

    