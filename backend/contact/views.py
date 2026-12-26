from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, BasePermission
from rest_framework.generics import get_object_or_404

from .models import ContactMessage
from .serializers import ContactMessageSerializer


class IsHotelAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "ADMIN"
        )


class PublicContactMessageView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "Your message has been received. Thank you for contacting GrandStay.",
                    "data": serializer.data,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )


class AdminContactMessageListView(APIView):
    permission_classes = [IsHotelAdmin]

    def get(self, request):
        messages = ContactMessage.objects.all()
        serializer = ContactMessageSerializer(messages, many=True)
        return Response(serializer.data)


class AdminContactMessageDetailView(APIView):
    permission_classes = [IsHotelAdmin]

    def patch(self, request, pk):
        contact_message = get_object_or_404(
            ContactMessage,
            pk=pk,
        )

        new_status = request.data.get("status")

        valid_statuses = [
            choice[0] for choice in ContactMessage.Status.choices
        ]

        if new_status not in valid_statuses:
            return Response(
                {"status": ["Invalid message status."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        contact_message.status = new_status
        contact_message.save(update_fields=["status", "updated_at"])

        return Response(
            ContactMessageSerializer(contact_message).data
        )
