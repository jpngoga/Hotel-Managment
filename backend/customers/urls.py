from django.urls import path

from .views import (
    CustomerListView,
    CustomerDetailView,
    CustomerSelfServiceView,
)

urlpatterns = [
    path('', CustomerListView.as_view(), name='customer-list'),
    path('me/', CustomerSelfServiceView.as_view(), name='customer-self-service'),
    path('<int:pk>/', CustomerDetailView.as_view(), name='customer-detail'),
]