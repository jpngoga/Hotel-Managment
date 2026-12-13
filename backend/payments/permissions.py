from rest_framework.permissions import BasePermission


class IsAdminOrReceptionist(BasePermission):
    """
    Allow only authenticated ADMIN and RECEPTIONIST users.
    """

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ['ADMIN', 'RECEPTIONIST']
        )
class CanApprovePayment(BasePermission):
    """
    Allow ADMIN and RECEPTIONIST to approve or reject
    payments recorded by another staff member.
    """

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ['ADMIN', 'RECEPTIONIST']
        )

    def has_object_permission(self, request, view, obj):
        return (
                    obj.recorded_by_id is not None
                    and obj.recorded_by_id != request.user.id
                )

class IsAdminOnly(BasePermission):
    """
    Allow only authenticated ADMIN users.
    """

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'ADMIN'
        )