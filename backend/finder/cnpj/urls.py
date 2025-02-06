from django.urls import path
from .views import UploadExcelView

urlpatterns = [
    path('', UploadExcelView.as_view(), name='upload_excel_cnpj'),
]
