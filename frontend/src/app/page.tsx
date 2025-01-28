'use client';

import { Box, Typography, Button, Paper, Grid, Container, Divider } from '@mui/material';
import Link from 'next/link';
import SearchIcon from '@mui/icons-material/Search';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SupportIcon from '@mui/icons-material/Support';
import { motion } from 'framer-motion';
import { keyframes } from '@mui/system';

export default function Home() {
  const features = [
    {
      icon: <SearchIcon sx={{ fontSize: 48 }} />,
      title: 'Consulta Rápida',
      description: 'Realize consultas em lote de CPFs no CadÚnico de forma eficiente e rápida'
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 48 }} />,
      title: 'Segurança',
      description: 'Seus dados são processados com total segurança e confidencialidade garantida'
    },
    {
      icon: <SpeedIcon sx={{ fontSize: 48 }} />,
      title: 'Performance',
      description: 'Sistema otimizado para processar grandes volumes de consultas'
    }
  ];

  const steps = [
    {
      icon: <CloudUploadIcon sx={{ fontSize: 40 }} />,
      title: 'Upload do Arquivo',
      description: 'Faça upload do arquivo XLSX com os CPFs'
    },
    {
      icon: <AnalyticsIcon sx={{ fontSize: 40 }} />,
      title: 'Processamento',
      description: 'Seus dados são processados automaticamente'
    },
    {
      icon: <SupportIcon sx={{ fontSize: 40 }} />,
      title: 'Resultado',
      description: 'Baixe o arquivo com os resultados da consulta'
    }
  ];

  const gradientAnimation = keyframes`
    0% {
      background-position: 0% 50%;
    }
    50% {
      background-position: 100% 50%;
    }
    100% {
      background-position: 0% 50%;
    }
  `;

  return (
    <Box 
      component="main" 
      sx={{ 
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(45deg, #000510 0%, #00204a 100%)',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            linear-gradient(rgba(33, 150, 243, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(33, 150, 243, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          animation: `${gradientAnimation} 15s ease infinite`,
          opacity: 0.5,
          zIndex: 1,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 50% 50%, rgba(33, 150, 243, 0.1) 0%, rgba(0, 0, 0, 0) 50%)',
          opacity: 0.7,
          zIndex: 2,
        }
      }}
    >
      <Container 
        maxWidth="lg" 
        sx={{ 
          position: 'relative',
          zIndex: 3 
        }}
      >
        {/* Hero Section */}
        <Box 
          sx={{ 
            pt: { xs: 8, md: 12 }, 
            pb: { xs: 8, md: 12 },
            textAlign: 'center' 
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Typography 
              variant="h1" 
              component="h1" 
              sx={{ 
                fontSize: { xs: '2.5rem', md: '3.75rem' },
                fontWeight: 800,
                mb: 3,
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              Sistema de Consulta CPF
            </Typography>
            <Typography 
              variant="h5" 
              color="text.secondary" 
              sx={{ 
                mb: 4,
                maxWidth: '800px',
                mx: 'auto'
              }}
            >
              Consulta integrada de CPF no CadÚnico com processamento em lote, 
              oferecendo resultados rápidos e precisos para sua necessidade
            </Typography>
            <Button 
              variant="contained" 
              size="large" 
              component={Link} 
              href="/consultaCPF"
              startIcon={<SearchIcon />}
              sx={{ 
                py: 2, 
                px: 6,
                fontSize: '1.2rem',
                borderRadius: '50px',
                background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
                boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976D2 30%, #2196F3 90%)',
                  transform: 'translateY(-2px)',
                  transition: 'all 0.3s ease'
                }
              }}
            >
              Iniciar Consulta
            </Button>
          </motion.div>
        </Box>

        {/* Features Section */}
        <Grid container spacing={4} sx={{ mb: 8 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    height: '100%',
                    textAlign: 'center',
                    borderRadius: 3,
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    '&:hover': {
                      borderColor: 'primary.main',
                      transform: 'translateY(-4px)',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 20px rgba(33, 150, 243, 0.2)'
                    }
                  }}
                >
                  <Box 
                    sx={{ 
                      color: 'primary.main',
                      mb: 2,
                      transform: 'scale(1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.1)'
                      }
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography 
                    variant="h5" 
                    gutterBottom
                    sx={{ fontWeight: 600 }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography 
                    color="text.secondary" 
                    sx={{ 
                      color: 'rgba(255, 255, 255, 0.7)'
                    }}
                  >
                    {feature.description}
                  </Typography>
                </Paper>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* How it Works Section */}
        <Box sx={{ py: 8 }}>
          <Typography 
            variant="h3" 
            textAlign="center" 
            gutterBottom
            sx={{ 
              fontWeight: 700,
              mb: 6
            }}
          >
            Como Funciona
          </Typography>
          <Grid container spacing={4}>
            {steps.map((step, index) => (
              <Grid item xs={12} md={4} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 + 0.5 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      position: 'relative'
                    }}
                  >
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'primary.main',
                        color: 'white',
                        mb: 2
                      }}
                    >
                      {step.icon}
                    </Box>
                    <Typography 
                      variant="h6" 
                      gutterBottom
                      sx={{ fontWeight: 600 }}
                    >
                      {step.title}
                    </Typography>
                    <Typography 
                      color="text.secondary" 
                      sx={{ 
                        color: 'rgba(255, 255, 255, 0.7)'
                      }}
                    >
                      {step.description}
                    </Typography>
                  </Box>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
}
