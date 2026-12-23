
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from rooms.models import Room
from bookings.models import Booking
from .models import Payment


User = get_user_model()


class PaymentAPITests(APITestCase):

    def setUp(self):
        self.admin = User.objects.create_user(
            username="payment_admin",
            password="TestPassword123!",
            role="ADMIN"
        )

        self.receptionist = User.objects.create_user(
            username="payment_receptionist",
            password="TestPassword123!",
            role="RECEPTIONIST"
        )

        self.customer = User.objects.create_user(
            username="payment_customer",
            password="TestPassword123!",
            role="CUSTOMER"
        )

        self.room = Room.objects.create(
            room_number="PAY-101",
            room_type=Room.RoomType.DOUBLE,
            price_per_night=100,
            capacity=2,
            status=Room.RoomStatus.VACANT
        )

        today = timezone.localdate()

        self.booking = Booking.objects.create(
            customer=self.customer,
            room=self.room,
            check_in=today + timedelta(days=2),
            check_out=today + timedelta(days=5),
            number_of_guests=2,
            total_price=300,
            status=Booking.BookingStatus.CONFIRMED
        )

        self.payment_url = reverse("payment-list-create")

    def create_payment(self, recorded_by, method="MOBILE_MONEY"):
        return Payment.objects.create(
            booking=self.booking,
            amount=100,
            payment_method=method,
            status=Payment.PaymentStatus.PENDING,
            recorded_by=recorded_by
        )

    def test_admin_can_record_cash_payment(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.payment_url,
            {
                "booking": self.booking.pk,
                "amount": "100.00",
                "payment_method": "CASH"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        payment = Payment.objects.get(pk=response.data["id"])

        self.assertEqual(payment.status, Payment.PaymentStatus.COMPLETED)
        self.assertEqual(payment.recorded_by, self.admin)
        self.assertIsNotNone(payment.payment_date)

    def test_receptionist_can_record_non_cash_payment(self):
        self.client.force_authenticate(user=self.receptionist)

        response = self.client.post(
            self.payment_url,
            {
                "booking": self.booking.pk,
                "amount": "100.00",
                "payment_method": "MOBILE_MONEY"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        payment = Payment.objects.get(pk=response.data["id"])

        self.assertEqual(payment.status, Payment.PaymentStatus.PENDING)
        self.assertEqual(payment.recorded_by, self.receptionist)
        self.assertIsNone(payment.payment_date)

    def test_customer_cannot_record_payment_through_staff_endpoint(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.payment_url,
            {
                "booking": self.booking.pk,
                "amount": "100.00",
                "payment_method": "CASH"
            }
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_cannot_approve_own_payment(self):
        payment = self.create_payment(self.receptionist)

        self.client.force_authenticate(user=self.receptionist)

        response = self.client.post(
            reverse("payment-approve", args=[payment.pk])
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_other_staff_can_approve_pending_payment(self):
        payment = self.create_payment(self.receptionist)

        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            reverse("payment-approve", args=[payment.pk])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        payment.refresh_from_db()

        self.assertEqual(payment.status, Payment.PaymentStatus.COMPLETED)
        self.assertEqual(payment.approved_by, self.admin)
        self.assertIsNotNone(payment.approved_at)
        self.assertIsNotNone(payment.payment_date)

    def test_other_staff_can_reject_pending_payment(self):
        payment = self.create_payment(self.receptionist)

        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            reverse("payment-reject", args=[payment.pk]),
            {"rejection_reason": "Transaction could not be verified."},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        payment.refresh_from_db()

        self.assertEqual(payment.status, Payment.PaymentStatus.REJECTED)
        self.assertEqual(payment.rejected_by, self.admin)
        self.assertEqual(
            payment.rejection_reason,
            "Transaction could not be verified."
        )
        self.assertIsNotNone(payment.rejected_at)

    def test_rejection_requires_reason(self):
        payment = self.create_payment(self.receptionist)

        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            reverse("payment-reject", args=[payment.pk]),
            {"rejection_reason": "   "},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_customer_can_only_view_own_payment_history(self):
        payment = self.create_payment(self.receptionist)

        self.client.force_authenticate(user=self.customer)

        response = self.client.get(
            reverse("customer-payment-history")
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["id"], payment.pk)


    def test_payment_cannot_exceed_booking_balance(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.payment_url,
            {
                "booking": self.booking.pk,
                "amount": "400.00",
                "payment_method": "CASH"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_payment_cannot_be_recorded_for_cancelled_booking(self):
        self.booking.status = Booking.BookingStatus.CANCELLED
        self.booking.save(update_fields=["status"])

        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            self.payment_url,
            {
                "booking": self.booking.pk,
                "amount": "100.00",
                "payment_method": "CASH"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_completed_payment_cannot_be_modified(self):
        payment = Payment.objects.create(
            booking=self.booking,
            amount=100,
            payment_method=Payment.PaymentMethod.CASH,
            status=Payment.PaymentStatus.COMPLETED,
            recorded_by=self.receptionist
        )

        self.client.force_authenticate(user=self.admin)

        response = self.client.patch(
            reverse("payment-detail", args=[payment.pk]),
            {"amount": "200.00"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        payment.refresh_from_db()

        self.assertEqual(payment.amount, 100)

    def test_completed_payment_cannot_be_deleted(self):
        payment = Payment.objects.create(
            booking=self.booking,
            amount=100,
            payment_method=Payment.PaymentMethod.CASH,
            status=Payment.PaymentStatus.COMPLETED,
            recorded_by=self.receptionist
        )

        self.client.force_authenticate(user=self.admin)

        response = self.client.delete(
            reverse("payment-detail", args=[payment.pk])
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertTrue(
            Payment.objects.filter(pk=payment.pk).exists()
        )
