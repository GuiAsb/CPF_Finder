from django.db import models

# Create your models here.

class ExcelData(models.Model):
    cpf = models.CharField(max_length=11)
    data_matricula = models.DateField()
    # ... outros campos relevantes ...

    def __str__(self):
        return self.cpf
