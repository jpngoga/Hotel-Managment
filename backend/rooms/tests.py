from rest_framework.test import APIRequestFactory, force_authenticate

from .views import (
    start_room_maintenance,
    RoomServiceRecordListCreateView,
    RoomServiceRecordDetailView
)
from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone

from rest_framework.exceptions import ValidationError

from bookings.models import Booking

from .models import Room, RoomServiceRecord
from .serializers import RoomServiceRecordSerializer



class RoomServiceRecordSerializerTests(TestCase):

    def setUp(self):
        self.room = Room.objects.create(
            room_number='TEST-101',
            room_type='DOUBLE',
            description='Test room',
            price_per_night='100.00',
            capacity=2,
            status='VACANT'
        )

        self.valid_data = {
            'room': self.room.id,
            'record_type': 'MAINTENANCE',
            'title': 'Air conditioning repair',
            'description': 'Repair the air conditioning unit',
            'status': 'SCHEDULED',
            'scheduled_date': date(2026, 12, 15),
            'cost': '50.00',
            'findings': '',
            'notes': ''
        }

    def test_valid_maintenance_record(self):
        serializer = RoomServiceRecordSerializer(
            data=self.valid_data
        )

        self.assertTrue(
            serializer.is_valid(),
            serializer.errors
        )

    def test_negative_cost_is_rejected(self):
        data = {
            **self.valid_data,
            'cost': '-10.00'
        }

        serializer = RoomServiceRecordSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn('cost', serializer.errors)

    def test_completed_record_requires_completion_date(self):
        data = {
            **self.valid_data,
            'status': 'COMPLETED'
        }

        serializer = RoomServiceRecordSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn('completed_date', serializer.errors)

    def test_completed_inspection_requires_findings(self):
        data = {
            **self.valid_data,
            'record_type': 'INSPECTION',
            'status': 'COMPLETED',
            'completed_date': date(2026, 12, 15)
        }

        serializer = RoomServiceRecordSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn('findings', serializer.errors)

    def test_follow_up_date_cannot_precede_scheduled_date(self):
        data = {
            **self.valid_data,
            'follow_up_date': date(2026, 12, 14)
        }

        serializer = RoomServiceRecordSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn('follow_up_date', serializer.errors)

    def test_valid_completed_inspection(self):
        data = {
            **self.valid_data,
            'record_type': 'INSPECTION',
            'status': 'COMPLETED',
            'completed_date': date(2026, 12, 16),
            'findings': 'Inspection passed successfully.'
        }

        serializer = RoomServiceRecordSerializer(data=data)

        self.assertTrue(
            serializer.is_valid(),
            serializer.errors
        )

    def test_follow_up_date_can_be_after_completion(self):
        data = {
            **self.valid_data,
            'status': 'COMPLETED',
            'completed_date': date(2026, 12, 16),
            'follow_up_date': date(2026, 12, 20)
        }

        serializer = RoomServiceRecordSerializer(data=data)

        self.assertTrue(
            serializer.is_valid(),
            serializer.errors
        )

class RoomMaintenanceWorkflowTests(TestCase):

    def setUp(self):
        User = get_user_model()

        self.admin = User.objects.create_user(
            username='maintenance_admin',
            password='TestPassword123!',
            is_staff=True,
            role='ADMIN'
        )

        self.room = Room.objects.create(
            room_number='MAINT-101',
            room_type='DOUBLE',
            description='Maintenance test room',
            price_per_night='100.00',
            capacity=2,
            status=Room.RoomStatus.VACANT
        )
    def test_creating_in_progress_maintenance_sets_room_out_of_order(self):
        factory = APIRequestFactory()

        request = factory.post(
            '/room-service-records/',
            {
                'room': self.room.pk,
                'record_type': 'MAINTENANCE',
                'title': 'Emergency repair',
                'description': 'Repair damaged equipment',
                'status': 'IN_PROGRESS',
                'scheduled_date': timezone.localdate().isoformat(),
            },
            format='json'
        )

        force_authenticate(request, user=self.admin)

        response = RoomServiceRecordListCreateView.as_view()(request)

        self.assertEqual(response.status_code, 201)

        self.room.refresh_from_db()

        self.assertEqual(
            self.room.status,
            Room.RoomStatus.OUT_OF_ORDER
        )

    def test_updating_scheduled_maintenance_starts_maintenance(self):
        record = RoomServiceRecord.objects.create(
            room=self.room,
            record_type='MAINTENANCE',
            title='Scheduled repair',
            status='SCHEDULED',
            scheduled_date=timezone.localdate()
        )

        factory = APIRequestFactory()

        request = factory.patch(
            f'/room-service-records/{record.pk}/',
            {'status': 'IN_PROGRESS'},
            format='json'
        )

        force_authenticate(request, user=self.admin)

        response = RoomServiceRecordDetailView.as_view()(
            request,
            pk=record.pk
        )

        self.assertEqual(response.status_code, 200)

        self.room.refresh_from_db()

        self.assertEqual(
            self.room.status,
            Room.RoomStatus.OUT_OF_ORDER
        )

    def test_creating_in_progress_inspection_does_not_change_room_status(self):
        factory = APIRequestFactory()

        request = factory.post(
            '/room-service-records/',
            {
                'room': self.room.pk,
                'record_type': 'INSPECTION',
                'title': 'Room inspection',
                'description': 'Inspect room condition',
                'status': 'IN_PROGRESS',
                'scheduled_date': timezone.localdate().isoformat(),
            },
            format='json'
        )

        force_authenticate(request, user=self.admin)

        response = RoomServiceRecordListCreateView.as_view()(request)

        self.assertEqual(response.status_code, 201)

        self.room.refresh_from_db()

        self.assertEqual(
            self.room.status,
            Room.RoomStatus.VACANT
        )

    def create_booking(self, status):
        today = timezone.localdate()

        return Booking.objects.create(
            customer=self.admin,
            room=self.room,
            check_in=today + timedelta(days=7),
            check_out=today + timedelta(days=9),
            number_of_guests=1,
            total_price='200.00',
            status=status
        )

    def test_vacant_room_can_start_maintenance(self):
        start_room_maintenance(self.room.pk)

        self.room.refresh_from_db()

        self.assertEqual(
            self.room.status,
            Room.RoomStatus.OUT_OF_ORDER
        )

    def test_occupied_room_cannot_start_maintenance(self):
        self.room.status = Room.RoomStatus.OCCUPIED
        self.room.save()

        with self.assertRaises(ValidationError):
            start_room_maintenance(self.room.pk)

    def test_reserved_room_cannot_start_maintenance(self):
        self.room.status = Room.RoomStatus.RESERVED
        self.room.save()

        with self.assertRaises(ValidationError):
            start_room_maintenance(self.room.pk)

    def test_pending_booking_blocks_maintenance(self):
        self.create_booking(Booking.BookingStatus.PENDING)

        with self.assertRaises(ValidationError):
            start_room_maintenance(self.room.pk)

    def test_confirmed_booking_blocks_maintenance(self):
        self.create_booking(Booking.BookingStatus.CONFIRMED)

        with self.assertRaises(ValidationError):
            start_room_maintenance(self.room.pk)

    def test_scheduled_maintenance_does_not_change_room_status(self):
        record = RoomServiceRecord.objects.create(
            room=self.room,
            record_type=RoomServiceRecord.RecordType.MAINTENANCE,
            title='Scheduled repair',
            description='Repair air conditioning',
            status=RoomServiceRecord.RecordStatus.SCHEDULED,
            scheduled_date=timezone.localdate()
        )

        self.assertEqual(
            record.room.status,
            Room.RoomStatus.VACANT
        )

    def test_completed_maintenance_does_not_release_room(self):
        self.room.status = Room.RoomStatus.OUT_OF_ORDER
        self.room.save()

        record = RoomServiceRecord.objects.create(
            room=self.room,
            record_type=RoomServiceRecord.RecordType.MAINTENANCE,
            title='Completed repair',
            status=RoomServiceRecord.RecordStatus.COMPLETED,
            scheduled_date=timezone.localdate(),
            completed_date=timezone.localdate()
        )

        self.room.refresh_from_db()

        self.assertEqual(
            self.room.status,
            Room.RoomStatus.OUT_OF_ORDER
        )