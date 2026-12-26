from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from importlib import import_module

try:
    spectacular_views = import_module('drf_spectacular.views')
except ModuleNotFoundError:
    spectacular_views = None

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),
    path('api/rooms/', include('rooms.urls')),
    path('api/bookings/', include('bookings.urls')),
    path('api/customers/', include('customers.urls')),
    path('api/payments/', include('payments.urls')),
    path('api/employees/', include('employees.urls')),
    path('api/reports/', include('reports.urls')),
    path('api/contact/', include('contact.urls')),
]

if spectacular_views is not None:
    urlpatterns += [
        path('api/schema/', spectacular_views.SpectacularAPIView.as_view(), name='schema'),
        path(
            'api/docs/',
            spectacular_views.SpectacularSwaggerView.as_view(url_name='schema'),
            name='swagger-ui',
        ),
    ]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )