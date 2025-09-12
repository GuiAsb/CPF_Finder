'use client';
import React, { useState } from 'react';
import { 
    Paper, 
    Typography, 
    Button, 
    Box, 
    Container,
    Alert,
    Snackbar,
    CircularProgress,
    IconButton
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InfoIcon from '@mui/icons-material/Info';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { motion } from 'framer-motion';
// import styles from './consultaCPF.module.css';
import { uploadArquivoCPF } from '@/app/lib/features/consultaCPF/consultaCPFAction';
import Loading from "@/components/ui/Loading";
import { formatBytes } from '@/app/common/utils';
import { keyframes } from '@mui/system';
import { useRouter } from 'next/navigation';
import DownloadIcon from '@mui/icons-material/Download';

const ConsultaCPF = () => {
    // const theme = useTheme();
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [_, setFileName] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error' | 'info'>('info');
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [downloadFileName, setDownloadFileName] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files[0]) {
            const file = files[0];
            if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
                setFile(file);
                setFileName(file.name);
                showSnackbar('Arquivo selecionado com sucesso!', 'success');
            } else {
                showSnackbar('Por favor, selecione um arquivo XLSX válido', 'error');
            }
        }
    };

    const showSnackbar = (message: string, severity: 'success' | 'error' | 'info') => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setOpenSnackbar(true);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!file) {
            showSnackbar('Por favor, selecione um arquivo', 'error');
            return;
        }

        setLoading(true);
        try {
            const result = await uploadArquivoCPF(file);
            
            if (result.success) {
                showSnackbar(result.message, 'success');
                setDownloadUrl(result.downloadUrl);
                setDownloadFileName(result.fileName);
            } else {
                if (result.message.includes('formato')) {
                    showSnackbar('Erro na planilha: Planilha não está formatada de forma correta', 'error');
                } else {
                    showSnackbar(result.message, 'error');
                }
            }
        } catch (error: any) {
            if (error.message && error.message.includes('formato')) {
                showSnackbar('Erro na planilha: Planilha não está formatada de forma correta', 'error');
            } else {
                showSnackbar('Erro ao processar o arquivo', 'error');
            }
            console.error('Erro:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFile = () => {
        setFile(null);
        setFileName('');
    };

    const handleVoltar = () => {
        router.push('/');
    };

    const handleDownloadModelo = () => {
        const link = document.createElement('a');
        link.href = '/Modelo_Planilha_CPF_Finder.xlsx';
        link.download = 'Modelo_Planilha_CPF_Finder.xlsx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderFileDetails = () => {
        if (!file) return null;

        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 3,
                    mt: 3,
                    borderRadius: 2,
                    backgroundColor: 'rgba(33, 150, 243, 0.15)',
                    border: '1px solid rgba(33, 150, 243, 0.3)',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                        backgroundColor: 'rgba(33, 150, 243, 0.2)',
                        transform: 'translateY(-2px)'
                    }
                }}
            >
                <InsertDriveFileIcon 
                    sx={{ 
                        fontSize: 40,
                        color: '#2196F3'
                    }} 
                />
                <Box sx={{ flexGrow: 1 }}>
                    <Typography 
                        variant="subtitle1" 
                        sx={{ 
                            fontWeight: 500,
                            color: 'rgba(255, 255, 255, 0.95)'
                        }}
                    >
                        {file.name}
                    </Typography>
                    <Typography 
                        variant="body2" 
                        sx={{ 
                            color: 'rgba(255, 255, 255, 0.7)'
                        }}
                    >
                        {formatBytes(file.size)} • XLSX
                    </Typography>
                </Box>
                <IconButton
                    onClick={handleRemoveFile}
                    size="small"
                    sx={{
                        color: '#ff4d4f',
                        backgroundColor: 'rgba(255, 77, 79, 0.1)',
                        '&:hover': {
                            backgroundColor: 'rgba(255, 77, 79, 0.2)',
                        }
                    }}
                >
                    <DeleteIcon />
                </IconButton>
            </Box>
        );
    };

    return (
        <Box 
            sx={{ 
                minHeight: '100vh',
                position: 'relative',
                overflow: 'hidden',
                background: 'linear-gradient(45deg, #000510 0%, #00204a 100%)',
            }}
        >
            {loading && <Loading open={loading} message="Processando arquivo..." />}
            
            <Container 
                maxWidth="lg" 
                sx={{ 
                    position: 'relative', 
                    zIndex: 3, 
                    py: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                }}
            >
                <Box sx={{ width: '100%' }}>
                    <Button
                        onClick={handleVoltar}
                        startIcon={<ArrowBackIcon />}
                        sx={{
                            color: 'white',
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            '&:hover': {
                                backgroundColor: 'rgba(255, 255, 255, 0.2)'
                            },
                            px: 3,
                            py: 1
                        }}
                    >
                        Voltar
                    </Button>
                </Box>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Paper 
                        elevation={0}
                        sx={{
                            p: 5,
                            background: 'rgba(255, 255, 255, 0.05)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: 3,
                            color: 'white'
                        }}
                    >
                        <Typography 
                            variant="h4" 
                            component="h1" 
                            gutterBottom
                            sx={{ 
                                color: 'primary.main',
                                fontWeight: 'bold',
                                mb: 3,
                                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}
                        >
                            Consulta CPF - CadÚnico
                        </Typography>

                        <Box 
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                p: 3,
                                borderRadius: 2,
                                background: 'rgba(33, 150, 243, 0.1)',
                                mb: 4,
                                border: '1px solid rgba(33, 150, 243, 0.2)'
                            }}
                        >
                            <InfoIcon sx={{ mr: 2, color: 'primary.main' }} />
                            <Box>
                                <Typography sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                                    Faça upload de um arquivo XLSX seguindo o modelo disponível para download. 
                                    A planilha deve conter as seguintes colunas obrigatórias:
                                </Typography>
                                <ul style={{ 
                                    marginTop: '8px', 
                                    marginLeft: '20px',
                                    color: 'rgba(255, 255, 255, 0.9)'
                                }}>
                                    <li>N Transferegov</li>
                                    <li>CPF</li>
                                    <li>Data Matricula</li>
                                </ul>
                                <Typography sx={{ 
                                    color: 'rgba(255, 255, 255, 0.9)',
                                    mt: 2,
                                    fontSize: '0.9rem',
                                    fontStyle: 'italic'
                                }}>
                                    Observação: Os dados devem começar na linha 3 da planilha.
                                </Typography>
                                <Button
                                    variant="outlined"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleDownloadModelo}
                                    sx={{
                                        mt: 2,
                                        color: 'primary.main',
                                        borderColor: 'primary.main',
                                        '&:hover': {
                                            borderColor: 'primary.light',
                                            backgroundColor: 'rgba(33, 150, 243, 0.1)'
                                        }
                                    }}
                                >
                                    Baixar Modelo de Planilha
                                </Button>
                            </Box>
                        </Box>
                        
                        
                        <form onSubmit={handleSubmit}>
                            <Box 
                                sx={{
                                    border: '2px dashed rgba(255, 255, 255, 0.2)',
                                    borderRadius: 3,
                                    p: 6,
                                    textAlign: 'center',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        borderColor: 'primary.main',
                                        transform: 'translateY(-4px)'
                                    }
                                }}
                            >
                                <input
                                    type="file"
                                    accept=".xlsx"
                                    onChange={handleFileChange}
                                    style={{ display: 'none' }}
                                    id="file-upload"
                                />
                                <label htmlFor="file-upload">
                                    <Button
                                        variant="contained"
                                        component="span"
                                        startIcon={<CloudUploadIcon />}
                                        sx={{
                                            py: 2,
                                            px: 4,
                                            fontSize: '1.1rem',
                                            borderRadius: '50px',
                                            background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                                            boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)',
                                            '&:hover': {
                                                background: 'linear-gradient(45deg, #1976D2 30%, #2196F3 90%)',
                                            }
                                        }}
                                    >
                                        {file ? 'Selecionar outro arquivo' : 'Selecionar Arquivo XLSX'}
                                    </Button>
                                </label>

                                {renderFileDetails()}

                                {!file && (
                                    <Typography 
                                        sx={{ 
                                            mt: 2,
                                            color: 'rgba(255, 255, 255, 0.7)'
                                        }}
                                    >
                                        Arraste e solte um arquivo XLSX aqui ou clique para selecionar
                                    </Typography>
                                )}
                            </Box>

                            <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={!file || loading}
                                    sx={{
                                        py: 2,
                                        px: 6,
                                        fontSize: '1.1rem',
                                        borderRadius: '50px',
                                        minWidth: 200,
                                        background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                                        '&:hover': {
                                            background: 'linear-gradient(45deg, #1976D2 30%, #2196F3 90%)',
                                        }
                                    }}
                                >
                                    {loading ? (
                                        <>
                                            <CircularProgress size={24} sx={{ mr: 1 }} />
                                            Processando...
                                        </>
                                    ) : (
                                        'Processar Arquivo'
                                    )}
                                </Button>

                                {downloadUrl && downloadFileName && !loading && (
                                    <Button
                                        variant="outlined"
                                        href={downloadUrl}
                                        download={downloadFileName}
                                        sx={{
                                            py: 2,
                                            px: 6,
                                            fontSize: '1.1rem',
                                            borderRadius: '50px',
                                            minWidth: 200,
                                            borderColor: 'primary.main',
                                            color: 'white',
                                            '&:hover': {
                                                borderColor: 'primary.light',
                                                backgroundColor: 'rgba(33, 150, 243, 0.1)'
                                            }
                                        }}
                                        onClick={() => {
                                            setFile(null);
                                            setFileName('');
                                            setDownloadUrl(null);
                                            setDownloadFileName(null);
                                        }}
                                    >
                                        Baixar Resultado
                                    </Button>
                                )}
                            </Box>
                        </form>
                    </Paper>
                </motion.div>
            </Container>

            <Snackbar
                open={openSnackbar}
                autoHideDuration={6000}
                onClose={() => setOpenSnackbar(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert 
                    onClose={() => setOpenSnackbar(false)} 
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ConsultaCPF;
