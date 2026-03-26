import { Fab } from '@mui/material';
import { Casino as DiceIcon } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { keyframes } from '@mui/system';

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
`;

export default function DiceFAB() {
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname === '/dice') return null;

  return (
    <Fab
      color="primary"
      onClick={() => navigate('/dice')}
      sx={{
        position: 'fixed',
        bottom: { xs: 16, md: 24 },
        right: { xs: '50%', md: 24 },
        transform: { xs: 'translateX(50%)', md: 'none' },
        animation: `${bounce} 3s ease-in-out infinite`,
        zIndex: 1200,
      }}
    >
      <DiceIcon />
    </Fab>
  );
}
