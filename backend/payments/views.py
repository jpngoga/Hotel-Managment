from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import PermissionDenied, ValidationError
from drf_spectacular.utils import extend_schema, OpenApiResponse
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import CanApprovePayment
from django.utils import timezone
from rest_framework import generics
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated


from .permissions import IsAdminOrReceptionist, IsAdminOnly

from .models import Payment
from .serializers import (
    PaymentSerializer,
    PaymentRejectionRequestSerializer,
    CustomerPaymentSerializer,
)

class PaymentListCreateView(generics.ListCreateAPIView):
    serializer_class = PaymentSerializer

    def get_permissions(self):
        return [IsAdminOrReceptionist()]

    def get_queryset(self):
        return Payment.objects.select_related(
            'booking',
            'booking__customer',
            'booking__room'
        ).order_by('-created_at')

    def perform_create(self, serializer):
        payment_method = serializer.validated_data['payment_method']

        if payment_method == Payment.PaymentMethod.CASH:
            serializer.save(
                recorded_by=self.request.user,
                status=Payment.PaymentStatus.COMPLETED,
                payment_date=timezone.now()
            )
        else:
            serializer.save(
                recorded_by=self.request.user,
                status=Payment.PaymentStatus.PENDING,
                payment_date=None
            )


class PaymentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PaymentSerializer

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAdminOrReceptionist()]
        return [IsAdminOnly()]

    def perform_destroy(self, instance):
        if instance.status == Payment.PaymentStatus.COMPLETED:
            raise ValidationError(
                "Completed payment records cannot be deleted."
            )
        instance.delete()

    def get_queryset(self):
        return Payment.objects.select_related(
            'booking',
            'booking__customer',
            'booking__room'
        )
class PaymentApprovalView(APIView):

    permission_classes = [CanApprovePayment]
    @extend_schema(
        summary="Approve a payment",
        description=(
            "Approves a pending non-cash payment. "
            "Cash payments do not require approval."
        ),
        request=None,
        responses={
            200: PaymentSerializer,
            400: OpenApiResponse(
                description="Payment is not pending or is a cash payment."
            ),
            403: OpenApiResponse(
                description="User does not have permission to approve this payment."
            ),
            404: OpenApiResponse(
                description="Payment not found."
            ),
        },
    )


    def post(self, request, pk):

        with transaction.atomic():

            payment = get_object_or_404(
                Payment.objects.select_for_update(),
                pk=pk
            )

            self.check_object_permissions(request, payment)

            if payment.status != Payment.PaymentStatus.PENDING:
                raise ValidationError(
                    "Only pending payments can be approved."
                )

            if payment.payment_method == Payment.PaymentMethod.CASH:
                raise ValidationError(
                    "Cash payments do not require approval."
                )

            payment.status = Payment.PaymentStatus.COMPLETED
            payment.approved_by = request.user
            payment.approved_at = timezone.now()
            payment.payment_date = timezone.now()

            payment.save(update_fields=[
                'status',
                'approved_by',
                'approved_at',
                'payment_date',
                'updated_at'
            ])

        return Response(
            PaymentSerializer(payment).data,
            status=status.HTTP_200_OK
        )

class PaymentRejectionView(APIView):

    permission_classes = [CanApprovePayment]
    @extend_schema(
        summary="Reject a payment",
        description=(
            "Rejects a pending non-cash payment. "
            "A rejection reason is required."
        ),
        request=PaymentRejectionRequestSerializer,
        responses={
            200: PaymentSerializer,
            400: OpenApiResponse(
                description="Missing rejection reason or payment cannot be rejected."
            ),
            403: OpenApiResponse(
                description="Permission denied."
            ),
            404: OpenApiResponse(
                description="Payment not found."
            ),
        },
    )

    def post(self, request, pk):

        reason = request.data.get('rejection_reason', '').strip()

        if not reason:
            raise ValidationError(
                "A rejection reason is required."
            )

        with transaction.atomic():

            payment = get_object_or_404(
                Payment.objects.select_for_update(),
                pk=pk
            )

            self.check_object_permissions(request, payment)

            if payment.status != Payment.PaymentStatus.PENDING:
                raise ValidationError(
                    "Only pending payments can be rejected."
                )

            if payment.payment_method == Payment.PaymentMethod.CASH:
                raise ValidationError(
                    "Cash payments cannot be rejected through this workflow."
                )

            payment.status = Payment.PaymentStatus.REJECTED
            payment.rejected_by = request.user
            payment.rejected_at = timezone.now()
            payment.rejection_reason = reason

            payment.save(update_fields=[
                'status',
                'rejected_by',
                'rejected_at',
                'rejection_reason',
                'updated_at'
            ])

        return Response(
            PaymentSerializer(payment).data,
            status=status.HTTP_200_OK
        )
class CustomerPaymentListView(generics.ListAPIView):

    serializer_class = CustomerPaymentSerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        if self.request.user.role != 'CUSTOMER':
            raise PermissionDenied(
                "Only customers can view their payment history."
            )

        return Payment.objects.filter(
            booking__customer=self.request.user
        ).select_related(
            'booking',
            'booking__room'
        ).order_by(
            '-created_at'
        )