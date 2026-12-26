from django.urls import path

from .views import (
    PublicContactMessageView,
    AdminContactMessageListView,
    AdminContactMessageDetailView,
)

urlpatterns = [
    path(
        "messages/",
        PublicContactMessageView.as_view(),
        name="public-contact-message",
    ),
    path(
        "messages/inbox/",
        AdminContactMessageListView.as_view(),
        name="admin-contact-inbox",
    ),
    path(
        "messages/inbox/<int:pk>/",
        AdminContactMessageDetailView.as_view(),
        name="admin-contact-message-detail",
    ),
]
