from django.shortcuts import render
import openpyxl
from django.views import View
import io
import teradatasql
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from datetime import datetime
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
from django.http import HttpResponse
import time

# Create your views here.
@method_decorator(csrf_exempt, name='dispatch')
class UploadExcelView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        excel_file = request.data.get('excel_file')
        
        # Carregar o arquivo Excel usando openpyxl
        workbook = openpyxl.load_workbook(excel_file)
        sheet = workbook.active
        
        # Configurar a conexão com o Teradata
        connection_params = {
            'host': 'teradata.mds.net',
            'user': 'mauricio.junior',
            'password': 'Mau@3351teobaldo7',
            'database': 'sysdba',
            'logmech': 'LDAP'
        }
        
        conn = teradatasql.connect(**connection_params)
        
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
                time.sleep(2)  # Espera 2 segundos antes de processar o próximo CPF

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
                
                if data_matricula and isinstance(data_matricula, str):
                    try:
                        data_matricula = datetime.strptime(data_matricula, '%d/%m/%Y')  # <-- Corrigido aqui
                    except ValueError:
                        print(f"Data de matrícula inválida: {data_matricula}")
                        continue
                
                ano = data_matricula.year
                mes = data_matricula.month
                dia = data_matricula.day
                
                # Formatar o mês com dois dígitos
                dia_formatado = '{:02d}'.format(dia)
                mes_formatado = '{:02d}'.format(mes)
                
                # Executar a consulta no banco de dados Teradata usando o CPF e a data de matrícula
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
                    
                    cadastro_unico = result[0]
            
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
                    'data_matricula': f'{dia_formatado}/{mes_formatado}/{ano}',
                    'cadastro_unico': cadastro_unico
                })
            else:
                try:
                    cpf = f'{cpf[:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}'
                except (TypeError, ValueError, UnboundLocalError) as e:
                    if not isinstance(cpf, str):
                        cpf = "Não Informado"

                try:
                    dt_matricula = f'{dia_formatado}/{mes_formatado}/{ano}'
                except (TypeError, ValueError, UnboundLocalError) as e:
                    dt_matricula = "Não Informado"

                # continue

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

        # Fechar a conexão com o Teradata
        conn.close()
        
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