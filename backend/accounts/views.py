
from django.contrib.auth import authenticate, get_user_model

from rest_framework import generics, status, serializers
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from drf_spectacular.utils import ( # pyright: ignore[reportMissingImports]
    extend_schema,
    OpenApiResponse,
    inline_serializer,
)

from .serializers import RegisterSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

@extend_schema(
    summary='User login',
    description='Authenticate a user and return an API token.',
    request=inline_serializer(
        name='LoginRequest',
        fields={
            'username': serializers.CharField(),
            'password': serializers.CharField(),
        },
    ),
    responses={
        200: inline_serializer(
            name='LoginResponse',
            fields={
                'message': serializers.CharField(),
                'token': serializers.CharField(),
                'user': inline_serializer(
                    name='LoginUser',
                    fields={
                        'id': serializers.IntegerField(),
                        'username': serializers.CharField(),
                        'email': serializers.EmailField(),
                        'role': serializers.CharField(),
                        'is_staff': serializers.BooleanField(),
                    },
                ),
            },
        ),
        400: inline_serializer(
             name='LoginBadRequest',
             fields={'error': serializers.CharField()},
        ),
        401: inline_serializer(
            name='LoginUnauthorized',
            fields={'error': serializers.CharField()},
        ),
            },
    )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response(
                {'error': 'Username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is None:
            return Response(
                {'error': 'Invalid username or password.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        token, created = Token.objects.get_or_create(user=user)

        return Response({
            'message': 'Login successful.',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role,
                'is_staff': user.is_staff,
            }
        })

@extend_schema(
    summary='User logout',
    description='Invalidate the authenticated user API token.',
    request=None,
    responses={
        200: inline_serializer(
            name='LogoutResponse',
            fields={
                'message': serializers.CharField(),
            },
        ),
        401: OpenApiResponse(
            description='Authentication credentials were not provided or are invalid.'
        ),
    },
)

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary='User logout',
        description='Invalidate the authenticated user API token.',
        request=None,
        responses={
            200: inline_serializer(
                name='LogoutResponse',
                fields={
                    'message': serializers.CharField(),
                },
            ),
            401: OpenApiResponse(
                description='Authentication credentials were not provided or are invalid.'
            ),
        },
    )
    def post(self, request):
        request.user.auth_token.delete()

        return Response({
            'message': 'Logout successful.'
        })

@extend_schema(
    summary='Retrieve user profile',
    description='Retrieve the authenticated user profile.',
    responses={
        200: inline_serializer(
            name='ProfileResponse',
            fields={
                'id': serializers.IntegerField(),
                'username': serializers.CharField(),
                'email': serializers.EmailField(),
                'phone': serializers.CharField(allow_null=True, allow_blank=True),
                'role': serializers.CharField(),
            },
        ),
        401: OpenApiResponse(description='Authentication required.'),
    },
)

class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'phone': user.phone,
            'role': user.role,
        })

    @extend_schema(
    summary='Update user profile',
    description='Update the authenticated user email and phone number.',
    request=inline_serializer(
        name='ProfileUpdateRequest',
        fields={
            'email': serializers.EmailField(required=False),
            'phone': serializers.CharField(
                required=False,
                allow_blank=True,
                allow_null=True,
            ),
        },
    ),
    responses={
        200: inline_serializer(
            name='ProfileUpdateResponse',
            fields={
                'message': serializers.CharField(),
                'email': serializers.EmailField(),
                'phone': serializers.CharField(allow_null=True, allow_blank=True),
            },
        ),
        400: OpenApiResponse(description='Invalid input or email already registered.'),
        401: OpenApiResponse(description='Authentication required.'),
    },
)

    def put(self, request):
        user = request.user

        email = request.data.get('email', user.email)
        phone = request.data.get('phone', user.phone)

        if not isinstance(email, str) or not isinstance(phone, str):
            return Response(
                {'error': 'Email and phone must be text values.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(
            email__iexact=email
        ).exclude(pk=user.pk).exists():
            return Response(
                {'error': 'This email is already registered.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.email = email
        user.phone = phone
        user.save(update_fields=['email', 'phone'])

        return Response({
            'message': 'Profile updated successfully.',
            'email': user.email,
            'phone': user.phone,
        })
