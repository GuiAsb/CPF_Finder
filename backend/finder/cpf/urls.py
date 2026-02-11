from django.urls import path
from .views import UploadExcelView, SearchCPFView

urlpatterns = [
    path('', UploadExcelView.as_view(), name='upload_excel_cpf'),
    path('search/', SearchCPFView.as_view(), name='search_cpf'),
] 