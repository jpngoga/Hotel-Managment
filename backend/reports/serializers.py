from rest_framework import serializers


class DashboardReportSerializer(serializers.Serializer):
    total_customers = serializers.IntegerField()
    total_employees = serializers.IntegerField()
    total_rooms = serializers.IntegerField()
    available_rooms = serializers.IntegerField()
    total_bookings = serializers.IntegerField()
    pending_bookings = serializers.IntegerField()
    confirmed_bookings = serializers.IntegerField()
    cancelled_bookings = serializers.IntegerField()
    total_payments = serializers.IntegerField()
    completed_payments = serializers.IntegerField()
    total_revenue = serializers.DecimalField(
        max_digits=10,
        decimal_places=2
    )

class BookingTrendSerializer(serializers.Serializer):
    period = serializers.CharField()
    bookings = serializers.IntegerField()


class RevenueTrendSerializer(serializers.Serializer):
    period = serializers.CharField()
    revenue = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )


class AnalyticsReportSerializer(serializers.Serializer):
    start_date = serializers.DateField()
    end_date = serializers.DateField()

    total_bookings = serializers.IntegerField()
    pending_bookings = serializers.IntegerField()
    confirmed_bookings = serializers.IntegerField()
    checked_in_bookings = serializers.IntegerField()
    completed_bookings = serializers.IntegerField()
    cancelled_bookings = serializers.IntegerField()

    total_revenue = serializers.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    total_rooms = serializers.IntegerField()
    occupied_room_nights = serializers.IntegerField()
    total_room_nights = serializers.IntegerField()
    occupancy_rate = serializers.FloatField()

    booking_trends = BookingTrendSerializer(many=True)
    revenue_trends = RevenueTrendSerializer(many=True)
