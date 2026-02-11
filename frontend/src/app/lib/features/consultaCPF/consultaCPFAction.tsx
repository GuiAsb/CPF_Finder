interface SuccessResponse {
    success: true;
    message: string;
    downloadUrl: string;
    fileName: string;
}

interface ErrorResponse {
    success: false;
    message: string;
}

type ApiResponse = SuccessResponse | ErrorResponse;

export const uploadArquivoCPF = async (file: File): Promise<ApiResponse> => {
    // Utilizando variável de ambiente para a URL da API
    // Em produção, isso será substituído pelo valor configurado no servidor
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    try {
        console.log('Testando conectividade com:', BASE_URL);

        const formData = new FormData();
        formData.append('excel_file', file, file.name);

        console.log('Iniciando upload do arquivo:', {
            url: `${BASE_URL}/cpf_finder/`,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type
        });

        const response = await fetch(`${BASE_URL}/cpf_finder/`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            },
            body: formData,
        }).catch(error => {
            console.error('Erro na requisição:', {
                message: error.message,
                type: error.type,
                code: error.code
            });
            throw error;
        });

        console.log('Resposta recebida:', {
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries())
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error('Erro da API:', errorData);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);

        return {
            success: true,
            message: 'Arquivo processado com sucesso!',
            downloadUrl: downloadUrl,
            fileName: 'resultado_consulta_cpf.xlsx'
        };

    } catch (error: unknown) {
        console.error('Erro detalhado:', {
            message: error instanceof Error ? error.message : 'Erro desconhecido',
            stack: error instanceof Error ? error.stack : undefined,
            type: error instanceof Error ? error.name : 'UnknownError'
        });

        return {
            success: false,
            message: `Erro de conexão: ${error instanceof Error ? error.message : 'Erro desconhecido'}. Verifique se o servidor está rodando na porta 8000.`
        };
    }
};

interface SearchSuccessResponse {
    success: true;
    cpf: string;
    cadastro_unico: string;
}

type SearchApiResponse = SearchSuccessResponse | ErrorResponse;

export const searchSingleCPF = async (cpf: string): Promise<SearchApiResponse> => {
    // Utilizando variável de ambiente para a URL da API
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    try {
        const response = await fetch(`${BASE_URL}/cpf_finder/search/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ cpf }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        return {
            success: true,
            cpf: data.cpf,
            cadastro_unico: data.cadastro_unico
        };

    } catch (error: unknown) {
        return {
            success: false,
            message: error instanceof Error ? error.message : 'Erro desconhecido ao consultar CPF.'
        };
    }
};
