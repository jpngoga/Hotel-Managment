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