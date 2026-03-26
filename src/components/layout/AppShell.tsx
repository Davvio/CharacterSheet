import { AppBar, Toolbar, Typography, IconButton, Container, Box } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import DiceFAB from '../dice/DiceFAB';

export default function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isCharacterPage = location.pathname.startsWith('/character/');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <AppBar position="static" sx={{ backgroundImage: 'none', flexShrink: 0 }}>
        <Toolbar variant="dense">
          {!isHome && (
            <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ flexGrow: 1, fontSize: 16 }}>
            D&amp;D 2024 Character Sheet
          </Typography>
        </Toolbar>
      </AppBar>
      {isCharacterPage ? (
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <Outlet />
        </Box>
      ) : (
        <Container maxWidth="lg" sx={{ flex: 1, py: 3, overflow: 'auto' }}>
          <Outlet />
        </Container>
      )}
      <DiceFAB />
    </Box>
  );
}
