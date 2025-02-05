import openpyxl
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import teradatasql

class UploadExcelView(APIView):
    def post(self, request, format=None):
        file = request.FILES['file']
        
        # Lógica para processar o arquivo Excel e extrair os CNPJs
        workbook = openpyxl.load_workbook(file)
        sheet = workbook.active
        cnpjs = []
        for row in sheet.iter_rows(values_only=True):
            cnpj = row[0]  # Assumindo que o CNPJ está na primeira coluna
            cnpjs.append(cnpj)
        
        # Lógica para consultar o banco de dados Teradata usando os CNPJs
        results = []
        with teradatasql.connect(host='hostname', user='username', password='password', database='database') as con:
            for cnpj in cnpjs:
                query = f"SELECT * FROM tabela WHERE cnpj = '{cnpj}'"
                with con.cursor() as cur:
                    cur.execute(query)
                    result = cur.fetchall()
                    results.append(result)
        
        return Response(results, status=status.HTTP_200_OK) 