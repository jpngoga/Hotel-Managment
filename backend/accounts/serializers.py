
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import transaction

from rest_framework import serializers

from customers.models import CustomerProfile

User = get_user_model()



class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    full_name = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'phone',
            'full_name',
            'password'
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def validate_full_name(self, value):
        if len(value.strip().split()) < 2:
            raise serializers.ValidationError(
                "Please enter your first and last name."
            )
        return value.strip()

    @transaction.atomic
    def create(self, validated_data):
        full_name = validated_data.pop('full_name')
        name_parts = full_name.split()

        validated_data['first_name'] = name_parts[0]
        validated_data['last_name'] = ' '.join(name_parts[1:])

        user = User.objects.create_user(
            **validated_data,
            role=User.Role.CUSTOMER
        )

        CustomerProfile.objects.create(user=user)

        return user

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'phone',
            'password'
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    @transaction.atomic
    def create(self, validated_data):
        user = User.objects.create_user(
            **validated_data,
            role=User.Role.CUSTOMER
        )

        CustomerProfile.objects.create(user=user)

        return user
