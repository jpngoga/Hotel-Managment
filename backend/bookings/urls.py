
from django.urls import path

from .views import (
    BookingListCreateView,
    BookingDetailView,
    RoomTransferCreateView,
)

urlpatterns = [
    path('', BookingListCreateView.as_view(), name='booking-list-create'),

    path(
        '<int:pk>/transfer/',
        RoomTransferCreateView.as_view(),
        name='booking-room-transfer'
    ),

    path('<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
]
