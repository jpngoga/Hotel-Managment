
from django.urls import path

from .views import (
    RoomListCreateView,
    RoomDetailView,
    RoomCategoryListCreateView,
    RoomCategoryDetailView,
    RoomPricingPlanListCreateView,
    RoomPricingPlanDetailView,
)

urlpatterns = [
    path('', RoomListCreateView.as_view(), name='room-list-create'),

    path('<int:pk>/', RoomDetailView.as_view(), name='room-detail'),

    path(
        'categories/',
        RoomCategoryListCreateView.as_view(),
        name='room-category-list-create'
    ),

    path(
        'categories/<int:pk>/',
        RoomCategoryDetailView.as_view(),
        name='room-category-detail'
    ),

    path(
        'pricing-plans/',
        RoomPricingPlanListCreateView.as_view(),
        name='pricing-plan-list-create'
    ),

    path(
        'pricing-plans/<int:pk>/',
        RoomPricingPlanDetailView.as_view(),
        name='pricing-plan-detail'
    ),
]
