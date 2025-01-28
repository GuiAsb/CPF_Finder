from .views import UploadExcelView
from django.urls import path

urlpatterns = [
    # ...
    path('cpf_finder/', UploadExcelView.as_view(), name='upload_excel'),
    # ...
]
