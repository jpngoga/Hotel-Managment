from rest_framework import generics
from rest_framework.permissions import IsAdminUser
from rest_framework.filters import SearchFilter

from .models import CustomerProfile
from .serializers import CustomerProfileSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView

from .serializers import CustomerSelfServiceSerializer

class CustomerListView(generics.ListAPIView):
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsAdminUser]

    filter_backends = [SearchFilter]
    search_fields = [
        'user__username',
        'user__email',
        'national_id'
    ]

    def get_queryset(self):
        return CustomerProfile.objects.select_related(
            'user'
        ).order_by('-created_at')


class CustomerDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return CustomerProfile.objects.select_related('user')
class CustomerSelfServiceView(APIView):

    permission_classes = [IsAuthenticated]

    def get_profile(self, request):
        if request.user.role != 'CUSTOMER':
            raise PermissionDenied(
                "Only customers can access this profile."
            )

        return request.user.customer_profile

    def get(self, request):
        profile = self.get_profile(request)

        serializer = CustomerSelfServiceSerializer(profile)

        return Response(serializer.data)

    def patch(self, request):
        profile = self.get_profile(request)

        serializer = CustomerSelfServiceSerializer(
            profile,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data, status=status.HTTP_200_OK)