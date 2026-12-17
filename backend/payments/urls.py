from django.urls import path
from .views import (
    PaymentListCreateView,
    PaymentDetailView,
    PaymentApprovalView,
    PaymentRejectionView,
    CustomerPaymentListView,
)

urlpatterns = [
    path('', PaymentListCreateView.as_view(), name='payment-list-create'),

    path(
        'my-payments/',
        CustomerPaymentListView.as_view(),
        name='customer-payment-history'
    ),

    path('<int:pk>/', PaymentDetailView.as_view(), name='payment-detail'),

    path(
        '<int:pk>/approve/',
        PaymentApprovalView.as_view(),
        name='payment-approve'
    ),

    path(
        '<int:pk>/reject/',
        PaymentRejectionView.as_view(),
        name='payment-reject'
    ),
]
