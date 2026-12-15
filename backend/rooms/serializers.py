
from rest_framework import serializers

from .models import Room, RoomCategory, RoomPricingPlan, RoomServiceRecord
class RoomCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = RoomCategory
        fields = '__all__'
        read_only_fields = (
            'id',
            'created_at',
            'updated_at',
        )

    def validate_default_price_per_night(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError(
                "Default room price must be greater than zero."
            )
        return value

    def validate_default_capacity(self, value):
        if value is not None and value < 1:
            raise serializers.ValidationError(
                "Default capacity must be at least one."
            )
        return value


class RoomSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = Room
        fields = '__all__'
        read_only_fields = (
            'id',
            'created_at',
            'updated_at',
        )

    def validate_price_per_night(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Room price must be greater than zero."
            )
        return value

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Room capacity must be at least one."
            )
        return value


class RoomPricingPlanSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = RoomPricingPlan
        fields = '__all__'
        read_only_fields = (
            'id',
            'created_at',
            'updated_at',
        )

    def validate_price_per_night(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Pricing plan amount must be greater than zero."
            )
        return value

    def validate(self, attrs):
        instance = self.instance

        pricing_type = attrs.get(
            'pricing_type',
            instance.pricing_type if instance else None
        )
        start_date = attrs.get(
            'start_date',
            instance.start_date if instance else None
        )
        end_date = attrs.get(
            'end_date',
            instance.end_date if instance else None
        )
        event_name = attrs.get(
            'event_name',
            instance.event_name if instance else ''
        )

        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError({
                'end_date': 'End date cannot be before start date.'
            })

        if pricing_type in ('SEASONAL', 'EVENT'):
            if not start_date or not end_date:
                raise serializers.ValidationError(
                    'Seasonal and event plans require start and end dates.'
                )

        if pricing_type == 'EVENT' and not event_name.strip():
            raise serializers.ValidationError({
                'event_name': 'Event plans require an event name.'
            })

        return attrs

class RoomServiceRecordSerializer(serializers.ModelSerializer):
    room_number = serializers.CharField(
        source='room.room_number',
        read_only=True
    )

    created_by_name = serializers.CharField(
        source='created_by.username',
        read_only=True
    )

    class Meta:
        model = RoomServiceRecord
        fields = '__all__'
        read_only_fields = (
            'id',
            'created_by',
            'created_at',
            'updated_at',
        )

    def validate_cost(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Cost cannot be negative."
            )
        return value

    def validate(self, attrs):
        instance = self.instance

        # Support both create requests and partial updates.
        status = attrs.get(
            'status',
            instance.status if instance else None
        )
        record_type = attrs.get(
            'record_type',
            instance.record_type if instance else None
        )
        completed_date = attrs.get(
            'completed_date',
            instance.completed_date if instance else None
        )
        scheduled_date = attrs.get(
            'scheduled_date',
            instance.scheduled_date if instance else None
        )
        follow_up_date = attrs.get(
            'follow_up_date',
            instance.follow_up_date if instance else None
        )
        findings = attrs.get(
            'findings',
            instance.findings if instance else ''
        )

        # Completed records must have a completion date.
        if status == 'COMPLETED' and not completed_date:
            raise serializers.ValidationError({
                'completed_date':
                    'A completion date is required for completed records.'
            })

        # Completed inspections must document their findings.
        if (
            status == 'COMPLETED'
            and record_type == 'INSPECTION'
            and not (findings or '').strip()
        ):
            raise serializers.ValidationError({
                'findings':
                    'Inspection findings are required before completion.'
            })

        # Follow-up cannot be scheduled before completion,
        # or before the scheduled date if not yet completed.
        reference_date = completed_date or scheduled_date

        if (
            follow_up_date
            and reference_date
            and follow_up_date < reference_date
        ):
            raise serializers.ValidationError({
                'follow_up_date':
                    'Follow-up date cannot be earlier than the '
                    'completion date or scheduled date.'
            })

        return attrs

    room_number = serializers.CharField(
        source='room.room_number',
        read_only=True
    )

    created_by_name = serializers.CharField(
        source='created_by.username',
        read_only=True
    )

    class Meta:
        model = RoomServiceRecord
        fields = '__all__'
        read_only_fields = (
            'id',
            'created_by',
            'created_at',
            'updated_at',
        )

    def validate_cost(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Cost cannot be negative."
            )
        return value