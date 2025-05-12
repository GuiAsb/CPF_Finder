from django.db import models

class Estabelecimento(models.Model):
    cnpj_basiso = models.CharField(max_length=8, unique=True)  # CNPJ com 14 caracteres
    cnpj_ordem = models.CharField(max_length=3)
    cnpj_dv = models.CharField(max_length=2)
    nome_fantasia = models.CharField(max_length=255, null=True, blank=True)
    cnae_principal = models.CharField(max_length=10)  # Código CNAE
    data_abertura = models.DateField(null=True, blank=True)
    uf = models.CharField(max_length=2)
    
    def __str__(self):
        return self.razao_social
