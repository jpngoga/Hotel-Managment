
from rest_framework import serializers
from django.db.models import Sum

from .models import Booking
from payments.models import Payment


class BookingSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source='customer.username',
        read_only=True
    )

    room_number = serializers.CharField(
        source='room.room_number',
        read_only=True
    )

    amount_paid = serializers.SerializerMethodField()
    outstanding_balance = serializers.SerializerMethodField()
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = '__all__'

        read_only_fields = (
            'id',
            'total_price',
            'source',
            'checked_in_at',
            'checked_out_at',
            'created_at',
            'updated_at'
        )

        extra_kwargs = {
            'customer': {'required': False}
    }

    def get_amount_paid(self, obj):
        return obj.payments.filter(
            status=Payment.PaymentStatus.COMPLETED
        ).aggregate(
            total=Sum('amount')
        )['total'] or 0

    def get_outstanding_balance(self, obj):
        return max(
            obj.total_price - self.get_amount_paid(obj),
            0
        )

    def get_payment_status(self, obj):
        amount_paid = self.get_amount_paid(obj)

        if amount_paid == 0:
            return "UNPAID"
        if amount_paid < obj.total_price:
            return "PARTIALLY_PAID"
        if amount_paid == obj.total_price:
            return "PAID"
        return "OVERPAID"

    def validate(self, data):
        instance = self.instance

        check_in = data.get(
            'check_in',
            instance.check_in if instance else None
        )
        check_out = data.get(
            'check_out',
            instance.check_out if instance else None
        )
        room = data.get(
            'room',
            instance.room if instance else None
        )
        guests = data.get(
            'number_of_guests',
            instance.number_of_guests if instance else None
        )

        if check_in and check_out and check_in >= check_out:
            raise serializers.ValidationError(
                "Check-out date must be after check-in date."
            )

        if room and guests is not None and guests > room.capacity:
            raise serializers.ValidationError(
                "Number of guests exceeds room capacity."
            )

        return data
