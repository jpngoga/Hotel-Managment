from django.urls import path
from .views import DashboardReportView, AnalyticsReportView

urlpatterns = [
    path('dashboard/', DashboardReportView.as_view(), name='dashboard-report'),
    path('analytics/', AnalyticsReportView.as_view(), name='analytics-report'),
]