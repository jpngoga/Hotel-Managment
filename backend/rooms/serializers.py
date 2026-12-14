
from rest_framework import serializers
from .models import Room, RoomCategory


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
