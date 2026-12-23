from rest_framework import serializers

from .models import Payment
class PaymentSerializer(serializers.ModelSerializer):

    booking_id = serializers.IntegerField(
        source='booking.id',
        read_only=True
    )

    class Meta:
        model = Payment

        fields = [
            'id',
            'booking',
            'booking_id',
            'amount',
            'payment_method',
            'status',
            'transaction_reference',
            'payment_date',
            'recorded_by',
            'approved_by',
            'approved_at',
            'rejected_by',
            'rejected_at',
            'rejection_reason',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'booking_id',
            'status',
            'recorded_by',
            'approved_by',
            'approved_at',
            'rejected_by',
            'rejected_at',
            'rejection_reason',
            'created_at',
            'updated_at'
        ]


    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Payment amount must be greater than zero."
            )

        booking = self.initial_data.get("booking")

        if booking is None and self.instance:
            booking = self.instance.booking_id

        if booking is None:
            return value

        from bookings.models import Booking

        try:
            booking_obj = Booking.objects.get(pk=booking)
        except (Booking.DoesNotExist, ValueError, TypeError):
            raise serializers.ValidationError(
                "Invalid booking."
            )

        if booking_obj.status == Booking.BookingStatus.CANCELLED:
            raise serializers.ValidationError(
                "Payments cannot be recorded against cancelled bookings."
            )

        existing_paid = sum(
            payment.amount
            for payment in booking_obj.payments.filter(
                status=Payment.PaymentStatus.COMPLETED
            ).exclude(pk=self.instance.pk if self.instance else None)
        )

        outstanding_balance = booking_obj.total_price - existing_paid

        if value > outstanding_balance:
            raise serializers.ValidationError(
                f"Payment exceeds the outstanding balance of "
                f"{outstanding_balance}."
            )

        return value

    def validate(self, attrs):
        if (
            self.instance
            and self.instance.status == Payment.PaymentStatus.COMPLETED
           ):
            raise serializers.ValidationError(
                "Completed payment records cannot be modified."
            )

        return attrs

class PaymentRejectionRequestSerializer(serializers.Serializer):
    rejection_reason = serializers.CharField(
        required=True,
        allow_blank=False
    )
class CustomerPaymentSerializer(serializers.ModelSerializer):

    booking_id = serializers.IntegerField(
        source='booking.id',
        read_only=True
    )

    room_number = serializers.CharField(
        source='booking.room.room_number',
        read_only=True
    )

    class Meta:
        model = Payment

        fields = [
            'id',
            'booking_id',
            'room_number',
            'amount',
            'payment_method',
            'status',
            'transaction_reference',
            'payment_date',
            'created_at',
        ]

        read_only_fields = fields