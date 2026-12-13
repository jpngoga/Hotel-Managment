from rest_framework import serializers
from .models import Booking
from payments.models import Payment
from django.db.models import Sum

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
            'customer',
            'total_price',
            'created_at',
            'updated_at'
        )

    def get_amount_paid(self, obj):
        return obj.payments.filter(
            status=Payment.PaymentStatus.COMPLETED
        ).aggregate(
            total=Sum('amount')
        )['total'] or 0

    def get_outstanding_balance(self, obj):
        amount_paid = self.get_amount_paid(obj)
        return max(obj.total_price - amount_paid, 0)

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
        check_in = data.get('check_in')
        check_out = data.get('check_out')
        room = data.get('room')
        number_of_guests = data.get('number_of_guests')

        if check_in and check_out:
            if check_in >= check_out:
                raise serializers.ValidationError(
                    "Check-out date must be after check-in date."
                )

        if room and number_of_guests:
            if number_of_guests > room.capacity:
                raise serializers.ValidationError(
                    "Number of guests exceeds room capacity."
                )

        return data