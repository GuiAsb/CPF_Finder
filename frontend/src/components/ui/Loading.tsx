'use client';

import { Box, LinearProgress, Typography } from '@mui/material';

interface LoadingProps {
  open: boolean;
  message?: string; // Mensagem opcional
}

export default function Loading({ open, message = 'Carregando...' }: LoadingProps) {
  if (!open) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center', // Centraliza horizontalmente
        justifyContent: 'center', // Centraliza verticalmente
        zIndex: (theme) => theme.zIndex.drawer + 2,
      }}
    >
      <Box sx={{ width: '300px', textAlign: 'center' }}>
        <LinearProgress
          sx={{
            height: 4,
            backgroundColor: 'rgba(33, 150, 243, 0.2)',
            '& .MuiLinearProgress-bar': {
              backgroundColor: '#2196F3',
              backgroundImage: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
            }
          }}
        />
        <Typography sx={{ mt: 2, color: '#ffffff' }}>
          {message}
        </Typography>
      </Box>
    </Box>
  );
} 