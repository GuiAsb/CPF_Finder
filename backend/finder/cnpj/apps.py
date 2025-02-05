from django.apps import AppConfig
from django.urls import include


class CnpjConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'finder.cnpj'
