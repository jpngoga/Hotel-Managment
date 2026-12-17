
from django.urls import path

from .views import (
    BookingListCreateView,
    BookingDetailView,
    CustomerBookingListView,
    RoomTransferCreateView,
    BookingCheckInView,
    BookingCheckOutView,
    BookingCancellationView,

)

urlpatterns = [
    path('', BookingListCreateView.as_view(), name='booking-list-create'),
    path(
        'my-bookings/',
        CustomerBookingListView.as_view(),
    name='customer-booking-history'
    ),

    path(
        '<int:pk>/transfer/',
        RoomTransferCreateView.as_view(),
        name='booking-room-transfer'
    ),

    path(
        '<int:pk>/check-in/',
        BookingCheckInView.as_view(),
        name='booking-check-in'
    ),
    path(
        '<int:pk>/check-out/',
        BookingCheckOutView.as_view(),
        name='booking-check-out'
    ),
    path(
        '<int:pk>/cancel/',
        BookingCancellationView.as_view(),
        name='booking-cancel'
    ),
    path('<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
]
