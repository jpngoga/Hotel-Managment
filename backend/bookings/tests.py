from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from django.urls import reverse
from datetime import timedelta

from django.test import TestCase
from django.utils import timezone

from rooms.models import Room
from .models import Booking, BookingCancellation
from .serializers import (
    BookingSerializer,
    CustomerBookingSerializer,
)

from payments.models import Payment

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

    def create_test_booking(self, booking_status):
        User = get_user_model()

        customer = User.objects.create_user(
            username=f"customer_{booking_status.lower()}",
            password="TestPassword123!",
            role="CUSTOMER"
        )

        return Booking.objects.create(
            customer=customer,
            room=self.room,
            check_in=self.today + timedelta(days=2),
            check_out=self.today + timedelta(days=5),
            number_of_guests=2,
            total_price=300,
            status=booking_status
        )

    def test_cancelled_unpaid_booking_has_zero_balance(self):
        booking = self.create_test_booking(
            Booking.BookingStatus.CANCELLED
        )

        for serializer_class in (
            BookingSerializer,
            CustomerBookingSerializer
        ):
            serializer = serializer_class(booking)

            self.assertEqual(
                serializer.data['outstanding_balance'],
                0
            )

            self.assertEqual(
                serializer.data['amount_paid'],
                0
            )

    def test_cancelled_partially_paid_booking_has_zero_balance(self):
        booking = self.create_test_booking(
            Booking.BookingStatus.CANCELLED
        )

        Payment.objects.create(
            booking=booking,
            amount=100,
            payment_method=Payment.PaymentMethod.CASH,
            status=Payment.PaymentStatus.COMPLETED
        )

        for serializer_class in (
            BookingSerializer,
            CustomerBookingSerializer
        ):
            serializer = serializer_class(booking)

            self.assertEqual(
                serializer.data['outstanding_balance'],
                0
            )

            self.assertEqual(
                serializer.data['amount_paid'],
                100
            )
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
        User = get_user_model()

        self.staff = User.objects.create_user(
            username='staff_checkin',
            password='TestPassword123!',
            is_staff=True,
            role='ADMIN'
        )
    def create_confirmed_booking(self):
        return Booking.objects.create(
            customer=self.customer,
            room=self.room,
            check_in=self.today,
            check_out=self.today + timedelta(days=3),
            number_of_guests=2,
            total_price=300,
            status=Booking.BookingStatus.CONFIRMED
        )
    def test_staff_can_check_in_confirmed_booking(self):
        booking = self.create_confirmed_booking()

        url = reverse(
            'booking-check-in',
            args=[booking.pk]
        )
        self.client.force_authenticate(user=self.staff)

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        booking.refresh_from_db()
        self.room.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CHECKED_IN
        )
        self.assertIsNotNone(booking.checked_in_at)

        self.assertEqual(
            self.room.status,
            Room.RoomStatus.OCCUPIED
        )
    def test_customer_cannot_check_in_booking(self):
        booking = self.create_confirmed_booking()

        url = reverse(
            'booking-check-in',
            args=[booking.pk]
        )
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
        booking.refresh_from_db()
        self.room.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CONFIRMED
        )
        self.assertEqual(
            self.room.status,
            Room.RoomStatus.VACANT
        )


    def test_booking_can_be_checked_in_early_with_additional_charge(self):

        booking = self.create_confirmed_booking()

        booking.check_in = self.today + timedelta(days=2)
        booking.check_out = self.today + timedelta(days=5)
        booking.total_price = 300
        booking.save()

        url = reverse(
            'booking-check-in',
            args=[booking.pk]
        )

        self.client.force_authenticate(user=self.staff)

        response = self.client.post(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        booking.refresh_from_db()
        self.room.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CHECKED_IN
        )

        self.assertEqual(
            booking.check_in,
            self.today
        )

        self.assertEqual(
            response.data['additional_nights'],
            2
        )

        self.assertEqual(
            booking.total_price,
            500
        )

        self.assertEqual(
            self.room.status,
            Room.RoomStatus.OCCUPIED
        )

    def test_staff_can_check_out_checked_in_booking(self):
        booking = self.create_confirmed_booking()
        booking.status = Booking.BookingStatus.CHECKED_IN
        booking.checked_in_at = timezone.now()
        booking.save()
        self.room.status = Room.RoomStatus.OCCUPIED
        self.room.save()
        url = reverse(
            'booking-check-out',
            args=[booking.pk]
        )
        self.client.force_authenticate(user=self.staff)
        response = self.client.post(url)
        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )
        booking.refresh_from_db()
        self.room.refresh_from_db()
        self.assertEqual(
            booking.status,
            Booking.BookingStatus.COMPLETED
        )
        self.assertIsNotNone(booking.checked_out_at)
        self.assertEqual(
            self.room.status,
            Room.RoomStatus.DIRTY
        )
    def test_booking_cannot_be_checked_out_before_check_in(self):
        booking = self.create_confirmed_booking()
        url = reverse(
            'booking-check-out',
            args=[booking.pk]
        )
        self.client.force_authenticate(user=self.staff)
        response = self.client.post(url)
        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )
        booking.refresh_from_db()
        self.room.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CONFIRMED
        )
        self.assertEqual(
            self.room.status,
            Room.RoomStatus.VACANT
        )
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

    def test_staff_can_cancel_confirmed_booking_with_reason(self):
        booking = self.create_confirmed_booking()

        self.client.force_authenticate(user=self.staff)

        response = self.client.post(
            reverse('booking-cancel', args=[booking.pk]),
            {
                'reason': 'Guest changed travel plans.'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CANCELLED
        )

        cancellation = BookingCancellation.objects.get(
            booking=booking
        )

        self.assertEqual(
            cancellation.reason,
            'Guest changed travel plans.'
        )

        self.assertEqual(
            cancellation.cancelled_by,
            self.staff
        )

    def test_staff_can_cancel_pending_booking(self):
        booking = Booking.objects.create(
            customer=self.customer,
            room=self.room,
            check_in=self.today + timedelta(days=3),
            check_out=self.today + timedelta(days=5),
            number_of_guests=2,
            total_price=200,
            status=Booking.BookingStatus.PENDING
        )

        self.client.force_authenticate(user=self.staff)

        response = self.client.post(
            reverse('booking-cancel', args=[booking.pk]),
            {'reason': 'Duplicate reservation.'},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CANCELLED
        )

    def test_customer_can_cancel_own_booking(self):
        booking = self.create_confirmed_booking()

        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            reverse('booking-cancel', args=[booking.pk]),
            {'reason': 'Change of travel plans.'},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CANCELLED
        )

        self.assertEqual(
            BookingCancellation.objects.count(),
            1
        )

        cancellation = BookingCancellation.objects.get(
            booking=booking
        )

        self.assertEqual(
            cancellation.cancelled_by,
            self.customer
        )


def test_customer_cannot_cancel_another_customers_booking(self):
    User = get_user_model()

    another_customer = User.objects.create_user(
        username='customer2',
        password='TestPassword123!',
        role='CUSTOMER'
    )

    booking = Booking.objects.create(
        customer=another_customer,
        room=self.room,
        check_in=self.today,
        check_out=self.today + timedelta(days=3),
        number_of_guests=2,
        total_price=300,
        status=Booking.BookingStatus.CONFIRMED
    )

    self.client.force_authenticate(user=self.customer)

    response = self.client.post(
        reverse('booking-cancel', args=[booking.pk]),
        {'reason': 'Attempt to cancel another booking.'},
        format='json'
    )

    self.assertEqual(
        response.status_code,
        status.HTTP_404_NOT_FOUND
    )

    booking.refresh_from_db()

    self.assertEqual(
        booking.status,
        Booking.BookingStatus.CONFIRMED
    )

    self.assertEqual(
        BookingCancellation.objects.count(),
        0
    )
    def test_cancellation_requires_a_reason(self):
        booking = self.create_confirmed_booking()

        self.client.force_authenticate(user=self.staff)

        response = self.client.post(
            reverse('booking-cancel', args=[booking.pk]),
            {'reason': '   '},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            BookingCancellation.objects.count(),
            0
        )

    def test_checked_in_booking_cannot_be_cancelled(self):
        booking = self.create_confirmed_booking()

        booking.status = Booking.BookingStatus.CHECKED_IN
        booking.save()

        self.client.force_authenticate(user=self.staff)

        response = self.client.post(
            reverse('booking-cancel', args=[booking.pk]),
            {'reason': 'Attempted cancellation.'},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            BookingCancellation.objects.count(),
            0
        )

    def test_generic_update_cannot_cancel_booking(self):
        booking = self.create_confirmed_booking()

        self.client.force_authenticate(user=self.staff)

        response = self.client.patch(
            reverse('booking-detail', args=[booking.pk]),
            {'status': Booking.BookingStatus.CANCELLED},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CONFIRMED
        )

        self.assertEqual(
            BookingCancellation.objects.count(),
            0
        )

    def test_staff_can_create_walk_in_booking(self):
        self.client.force_authenticate(user=self.staff)

        data = self.booking_data.copy()
        data['customer'] = self.customer.pk
        data['source'] = Booking.BookingSource.WALK_IN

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

        self.assertEqual(
            booking.source,
            Booking.BookingSource.WALK_IN
        )

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.CONFIRMED
        )

        self.assertEqual(booking.customer, self.customer)
        self.assertEqual(booking.room, self.room)

    def test_customer_cannot_create_walk_in_booking(self):
        self.client.force_authenticate(user=self.customer)

        data = self.booking_data.copy()
        data['source'] = Booking.BookingSource.WALK_IN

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

        self.assertEqual(
            booking.source,
            Booking.BookingSource.ONLINE
        )

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.PENDING
        )

        self.assertEqual(booking.customer, self.customer)

    def test_staff_booking_defaults_to_staff_source(self):
        self.client.force_authenticate(user=self.staff)

        data = self.booking_data.copy()
        data['customer'] = self.customer.pk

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

        self.assertEqual(
            booking.source,
            Booking.BookingSource.STAFF
        )

        self.assertEqual(
            booking.status,
            Booking.BookingStatus.PENDING
        )
