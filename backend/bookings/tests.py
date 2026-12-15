from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from django.urls import reverse
from datetime import timedelta

from django.test import TestCase
from django.utils import timezone

from rooms.models import Room
from .models import Booking
from .serializers import BookingSerializer


class BookingSerializerTests(TestCase):

    def setUp(self):
        self.room = Room.objects.create(
            room_number='TEST-101',
            room_type=Room.RoomType.DOUBLE,
            price_per_night=100,
            capacity=2,
            status=Room.RoomStatus.VACANT
        )

        self.today = timezone.localdate()

        self.valid_data = {
            'room': self.room.pk,
            'check_in': self.today + timedelta(days=2),
            'check_out': self.today + timedelta(days=5),
            'number_of_guests': 2,
        }
    
    def test_valid_booking_data_is_accepted(self):
        serializer = BookingSerializer(data=self.valid_data)

        self.assertTrue(
            serializer.is_valid(),
            serializer.errors
        )

    def test_check_out_must_be_after_check_in(self):
        data = self.valid_data.copy()
        data['check_out'] = data['check_in']

        serializer = BookingSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn('non_field_errors', serializer.errors)

    def test_number_of_guests_cannot_exceed_room_capacity(self):
        data = self.valid_data.copy()
        data['number_of_guests'] = 3

        serializer = BookingSerializer(data=data)

        self.assertFalse(serializer.is_valid())
        self.assertIn('non_field_errors', serializer.errors)


class BookingAPITests(APITestCase):

    def setUp(self):
        User = get_user_model()

        self.customer = User.objects.create_user(
            username='customer1',
            password='TestPassword123!',
            role='CUSTOMER'
        )

        self.room = Room.objects.create(
            room_number='API-101',
            room_type=Room.RoomType.DOUBLE,
            price_per_night=100,
            capacity=2,
            status=Room.RoomStatus.VACANT
        )

        self.today = timezone.localdate()

        self.booking_url = reverse('booking-list-create')

        self.booking_data = {
            'room': self.room.pk,
            'check_in': self.today + timedelta(days=3),
            'check_out': self.today + timedelta(days=5),
            'number_of_guests': 2,
        }

    def test_authenticated_customer_can_create_booking(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.booking_url,
            self.booking_data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Booking.objects.count(), 1)

        booking = Booking.objects.first()

        self.assertEqual(booking.customer, self.customer)
        self.assertEqual(booking.room, self.room)
        self.assertEqual(booking.status, Booking.BookingStatus.PENDING)
        self.assertGreater(booking.total_price, 0)

    
    def test_staff_can_create_booking_for_selected_customer(self):
        User = get_user_model()

        staff = User.objects.create_user(
            username='staff1',
            password='TestPassword123!',
            is_staff=True,
            role='ADMIN'
        )

        selected_customer = User.objects.create_user(
            username='customer2',
            password='TestPassword123!',
            role='CUSTOMER'
        )

        self.client.force_authenticate(user=staff)

        data = self.booking_data.copy()
        data['customer'] = selected_customer.pk

        response = self.client.post(
            self.booking_url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        booking = Booking.objects.get()

        self.assertEqual(booking.customer, selected_customer)
        self.assertEqual(booking.room, self.room)

    
    def test_customer_cannot_create_booking_for_another_customer(self):
        User = get_user_model()

        another_customer = User.objects.create_user(
            username='customer3',
            password='TestPassword123!',
            role='CUSTOMER'
        )

        self.client.force_authenticate(user=self.customer)

        data = self.booking_data.copy()
        data['customer'] = another_customer.pk

        response = self.client.post(
            self.booking_url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        booking = Booking.objects.get()

        self.assertEqual(booking.customer, self.customer)

    
    def test_unauthenticated_user_cannot_create_booking(self):
        response = self.client.post(
            self.booking_url,
            self.booking_data,
            format='json'
        )
        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )