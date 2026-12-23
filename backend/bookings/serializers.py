
from rest_framework import serializers
from django.db.models import Sum
from drf_spectacular.utils import extend_schema_field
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
    @extend_schema_field(
        serializers.DecimalField(max_digits=10, decimal_places=2)
    )
    def get_amount_paid(self, obj):
        return obj.payments.filter(
            status=Payment.PaymentStatus.COMPLETED
        ).aggregate(
            total=Sum('amount')
        )['total'] or 0
    @extend_schema_field(
        serializers.DecimalField(max_digits=10, decimal_places=2)
    )
    def get_outstanding_balance(self, obj):
        if obj.status == Booking.BookingStatus.CANCELLED:
         return 0

        return max(
            obj.total_price - self.get_amount_paid(obj),
            0
        )
    @extend_schema_field(serializers.CharField())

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
class RoomTransferRequestSerializer(serializers.Serializer):
    new_room_id = serializers.IntegerField()
    reason = serializers.CharField(
        required=False,
        allow_blank=True
    )

class RoomTransferResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
    booking_id = serializers.IntegerField()
    from_room = serializers.CharField()
    to_room = serializers.CharField()
    new_total_price = serializers.CharField()

class BookingCheckInResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
    booking_id = serializers.IntegerField()
    status = serializers.CharField()
    checked_in_at = serializers.DateTimeField()
    early_check_in = serializers.BooleanField()
    previous_check_in = serializers.DateField()
    new_check_in = serializers.DateField()
    additional_charge = serializers.CharField()
    new_total_price = serializers.CharField()
class BookingCheckOutResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
    booking_id = serializers.IntegerField()
    status = serializers.CharField()
    checked_out_at = serializers.DateTimeField()
    room_status = serializers.CharField()

class BookingCancellationRequestSerializer(serializers.Serializer):
    reason = serializers.CharField(
        required=True,
        allow_blank=False
    )


class BookingCancellationResponseSerializer(serializers.Serializer):
    message = serializers.CharField()
    booking_id = serializers.IntegerField()
    status = serializers.CharField()
    reason = serializers.CharField()
    cancelled_by = serializers.CharField()
    cancelled_at = serializers.DateTimeField()
class CustomerBookingSerializer(serializers.ModelSerializer):

    room_number = serializers.CharField(
        source='room.room_number',
        read_only=True
    )

    amount_paid = serializers.SerializerMethodField()

    outstanding_balance = serializers.SerializerMethodField()

    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            'id',
            'room_number',
            'check_in',
            'check_out',
            'number_of_guests',
            'total_price',
            'status',
            'amount_paid',
            'outstanding_balance',
            'payment_status',
            'created_at',
        ]
        read_only_fields = fields

    def get_amount_paid(self, obj):
        return obj.payments.filter(
            status=Payment.PaymentStatus.COMPLETED
        ).aggregate(
            total=Sum('amount')
        )['total'] or 0

    def get_outstanding_balance(self, obj):
     if obj.status == Booking.BookingStatus.CANCELLED:
         return 0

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
