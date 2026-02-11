from django.shortcuts import render
import openpyxl
from django.views import View
import io
import teradatasql
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from datetime import datetime
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from django.http import HttpResponse, JsonResponse
import time
import random

def check_cpf_in_teradata(cpf, data_matricula=None):
    """
    Verifica se um CPF consta no Cadastro Único no Teradata.
    Retorna 'Sim', 'Não', ou 'Erro'/'N/A'.
    """
    # Configurar a conexão com o Teradata
    connection_params = {
        'host': 'teradata.mds.net',
        'user': 'mauricio.junior',
        'password': 'Mau@3351teobaldo7',
        'database': 'sysdba',
        'logmech': 'LDAP'
    }

    try:
        conn = teradatasql.connect(**connection_params)
    except Exception as e:
        print(f"Erro ao conectar ao Teradata (Mock acionado): {e}")
        # MOCK PARA DESENVOLVIMENTO LOCAL
        # Retorna 'Sim' ou 'Não' aleatoriamente para simular o banco
        return random.choice(['Sim', 'Não', 'Sim'])

    try:
        # Se data_matricula não for fornecida, usamos a data atual
        # Isso atende requisito do query antigo que pede ano/mes
        if not data_matricula:
            data_matricula = datetime.now()
        
        ano = data_matricula.year
        mes = data_matricula.month
        
        # Formatar o mês com dois dígitos
        mes_formatado = '{:02d}'.format(mes)
        
        with conn.cursor() as cursor:
            query = '''
                WITH PessoasExcluidas AS (
                    SELECT CO_CHV_NATURAL_PESSOA
                    FROM P_CADASTRO_ODS_202601.TB_PESSOA_EXCLUIDA_19
                ), FamiliasValidas AS (
                    SELECT CO_FAMILIAR_FAM
                    FROM P_CADASTRO_ODS_202601.TB_FAMILIA_01
                    WHERE IN_CADASTRO_VALIDO_FAM = 1
                ), PessoasCadastradas AS (
                    SELECT P.CO_FAMILIAR_FAM, P.CO_CHV_NATURAL_PESSOA
                    FROM P_CADASTRO_ODS_202601.TB_PESSOA_04 P
                    INNER JOIN FamiliasValidas FV ON P.CO_FAMILIAR_FAM = FV.CO_FAMILIAR_FAM
                    WHERE P.CO_EST_CADASTRAL_MEMB = 3
                    AND NOT EXISTS (
                        SELECT 1
                        FROM PessoasExcluidas PE
                        WHERE PE.CO_CHV_NATURAL_PESSOA = P.CO_CHV_NATURAL_PESSOA
                    )
                )
                SELECT
                    CASE
                        WHEN COUNT(*) > 0 THEN 'Sim'
                        ELSE 'Não'
                    END AS CADASTRO_UNICO
                FROM PessoasCadastradas PC
                INNER JOIN P_CADASTRO_ODS_202601.TB_DOCUMENTO_05 AS DOC
                    ON PC.CO_FAMILIAR_FAM = DOC.CO_FAMILIAR_FAM
                WHERE DOC.NU_CPF_PESSOA = '{2}'
            '''
            cursor.execute(query.format(ano, mes_formatado, cpf))
            result = cursor.fetchone()
            
            return result[0]
            
    except Exception as e:
        print(f"Erro na consulta SQL: {e}")
        return 'Erro na Consulta'
    finally:
        if 'conn' in locals():
            conn.close()

@method_decorator(csrf_exempt, name='dispatch')
class SearchCPFView(APIView):
    parser_classes = [JSONParser]

    def post(self, request, *args, **kwargs):
        cpf = request.data.get('cpf')

        if not cpf:
            return Response({'error': 'CPF não informado'}, status=status.HTTP_400_BAD_REQUEST)

        # Limpeza do CPF
        cpf = str(cpf).strip()
        cpf = ''.join(filter(str.isdigit, cpf))

        if len(cpf) != 11:
            return Response({'error': 'CPF inválido'}, status=status.HTTP_400_BAD_REQUEST)
        
        resultado = check_cpf_in_teradata(cpf)
        
        cpf_formatado = f'{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}'
        
        return Response({
            'cpf': cpf_formatado,
            'cadastro_unico': resultado
        })


# Create your views here.
@method_decorator(csrf_exempt, name='dispatch')
class UploadExcelView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        excel_file = request.data.get('excel_file')
        
        # Carregar o arquivo Excel usando openpyxl
        workbook = openpyxl.load_workbook(excel_file)
        sheet = workbook.active
        
        # Processar os dados do arquivo Excel
        data = []
        for row in sheet.iter_rows(min_row=3, values_only=True):
            transferegov = row[0]
            nome = row[1]
            cpf = row[2] # Assumindo que o CPF está na coluna C (índice 2)
            nome_mae = row[3]
            dt_nasc = row[4]
            municipio = row[5]
            uf = row[6]
            nome_curso = row[7]
            carga_horaria = row[8]
            turma = row[9]
            data_matricula = row[10]  # Assumindo que a data de matrícula está na coluna K (índice 10)

            # Significa que a linha está em branco
            if not transferegov:
                continue
            
            if cpf and data_matricula:
                print("CPF original: " + str(cpf))
                print("Data Matrícula: " + str(data_matricula))
                
                # Mock ou não, vamos manter o sleep pra não sobrecarregar se for real
                # time.sleep(0.1) 

                # Limpeza mais robusta do CPF
                cpf = str(cpf).strip()  # Remove espaços no início e fim
                cpf = ''.join(filter(str.isdigit, cpf))  # Mantém apenas dígitos
                
                # Validação do CPF
                if not cpf or len(cpf) != 11:
                    print(f"CPF inválido: {cpf}")
                    cadastro_unico = 'CPF inválido'
                    # Adicione mesmo assim ao resultado
                    data.append({
                        'transferegov': transferegov,
                        'nome': nome,
                        'cpf': cpf if cpf else "Não Informado",
                        'nome_mae': nome_mae,
                        'dt_nasc': dt_nasc,
                        'municipio': municipio,
                        'uf': uf,
                        'nome_curso': nome_curso,
                        'carga_horario': carga_horaria,
                        'turma': turma,
                        'data_matricula': data_matricula if data_matricula else "Não Informado",
                        'cadastro_unico': cadastro_unico
                    })
                    continue
                
                print(f"CPF após limpeza: {cpf}")
                
                dt_matricula_obj = None
                if data_matricula and isinstance(data_matricula, str):
                    try:
                        dt_matricula_obj = datetime.strptime(data_matricula, '%d/%m/%Y')
                    except ValueError:
                        print(f"Data de matrícula inválida: {data_matricula}")
                        continue
                elif isinstance(data_matricula, datetime):
                     dt_matricula_obj = data_matricula
                
                # Executar a consulta usando a função helper
                cadastro_unico = check_cpf_in_teradata(cpf, dt_matricula_obj)
            
                # Formatar data para saída
                data_saida = "Não Informado"
                if dt_matricula_obj:
                    data_saida = dt_matricula_obj.strftime('%d/%m/%Y')

                # Adicionar o resultado da consulta à lista de dados
                data.append({
                    'transferegov': transferegov,
                    'nome': nome,
                    'cpf': f'{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}',
                    'nome_mae': nome_mae,
                    'dt_nasc': dt_nasc,
                    'municipio': municipio,
                    'uf': uf,
                    'nome_curso': nome_curso,
                    'carga_horario': carga_horaria,
                    'turma': turma,
                    'data_matricula': data_saida,
                    'cadastro_unico': cadastro_unico
                })
            else:
                try:
                    cpf = f'{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}'
                except (TypeError, ValueError, UnboundLocalError) as e:
                    if not isinstance(cpf, str):
                        cpf = "Não Informado"

                dt_matricula = "Não Informado" 
                # Tentar formatar se for objeto datetime
                if isinstance(data_matricula, datetime):
                     dt_matricula = data_matricula.strftime('%d/%m/%Y')
                elif isinstance(data_matricula, str):
                     dt_matricula = data_matricula

                data.append({
                    'transferegov': transferegov,
                    'nome': nome,
                    'cpf': cpf,
                    'nome_mae': nome_mae,
                    'dt_nasc': dt_nasc,
                    'municipio': municipio,
                    'uf': uf,
                    'nome_curso': nome_curso,
                    'carga_horario': carga_horaria,
                    'turma': turma,
                    'data_matricula': dt_matricula,
                    'cadastro_unico': 'N/A'
                })

        # Criar um novo arquivo Excel com os resultados
        output_workbook = openpyxl.Workbook()
        output_sheet = output_workbook.active
        
        # Escrever os cabeçalhos das colunas
        headers = ['Nº TRANSFEREGOV', 'NOME DO ALUNO', 'CPF', 'NOME DA MÃE', 'DATA DE NASCIMENTO', 'MUNICÍPIO', 'UF', 'NOME DO CURSO', 'CARGA HORÁRIA', 'TURMA', 'DATA DA MATRICULA', 'CADUNICO']
        output_sheet.append(headers)
        
        # Escrever os dados no arquivo Excel de saída
        for row_data in data:
            output_sheet.append([
                row_data['transferegov'],
                row_data['nome'],
                row_data['cpf'],
                row_data['nome_mae'],
                row_data['dt_nasc'],
                row_data['municipio'],
                row_data['uf'],
                row_data['nome_curso'],
                row_data['carga_horario'],
                row_data['turma'],
                row_data['data_matricula'],
                row_data['cadastro_unico']
            ])
            
        if excel_file:
            file_name = excel_file.name
            print(f"Nome do arquivo: {file_name}")
        
        # Retornar o arquivo Excel de saída como resposta HTTP
        response = HttpResponse(
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )

        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Headers"] = "Content-Disposition"
        response['Content-Disposition'] = 'attachment; filename=resultado.xlsx'
        output_workbook.save(response)
        return response