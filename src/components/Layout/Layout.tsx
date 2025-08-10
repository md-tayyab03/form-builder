import React from 'react';
import { Box, Container, AppBar, Toolbar, Typography, Button, Stack, Fab } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Build, Preview, List, Add } from '@mui/icons-material';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: '/create', label: 'Create Form', icon: <Build /> },
    { path: '/preview', label: 'Preview', icon: <Preview /> },
    { path: '/myforms', label: 'My Forms', icon: <List /> },
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      bgcolor: 'background.default',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              flexGrow: 1,
              fontWeight: 700,
              background: 'linear-gradient(45deg, #1976d2 30%, #90caf9 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Form Builder
          </Typography>
          
          <Stack direction="row" spacing={1}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                startIcon={item.icon}
                variant={location.pathname === item.path ? 'contained' : 'outlined'}
                sx={{
                  minWidth: 120,
                  borderRadius: 2,
                  borderColor: 'primary.main',
                  color: location.pathname === item.path ? 'white' : 'primary.main',
                  '&:hover': {
                    backgroundColor: location.pathname === item.path ? 'primary.dark' : 'rgba(25, 118, 210, 0.1)',
                  }
                }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        </Toolbar>
      </AppBar>

      <Container 
        maxWidth="lg" 
        sx={{ 
          py: 4, 
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {children}
      </Container>

      {/* Floating Action Button - Show only on specific pages */}
      {(location.pathname === '/myforms') && (
        <Fab
          color="primary"
          aria-label="create new form"
          onClick={() => navigate('/create')}
          sx={{
            position: 'fixed',
            bottom: 100, // Above the footer
            right: 32,
            background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
            '&:hover': {
              background: 'linear-gradient(45deg, #1565c0 30%, #1976d2 90%)',
            },
            zIndex: 1000,
          }}
        >
          <Add />
        </Fab>
      )}

      <Box 
        component="footer" 
        sx={{ 
          py: 2,
          borderTop: 1,
          borderColor: 'divider',
          textAlign: 'center',
          mt: 'auto'
        }}
      >
        <Typography variant="body2" color="text.secondary">
          © 2025 Form Builder
        </Typography>
      </Box>
    </Box>
  );
};

export default Layout;