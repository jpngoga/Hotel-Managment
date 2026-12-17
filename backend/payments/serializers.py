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

        return value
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