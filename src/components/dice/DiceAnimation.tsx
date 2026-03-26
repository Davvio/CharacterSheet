import { Box, Typography } from '@mui/material';
import { keyframes } from '@mui/system';

const diceLand = keyframes`
  0% { transform: rotateX(720deg) rotateY(360deg) translateY(-80px) scale(0.5); opacity: 0.5; }
  60% { transform: rotateX(0deg) rotateY(0deg) translateY(8px) scale(1.1); opacity: 1; }
  80% { transform: rotateX(0deg) rotateY(0deg) translateY(-3px) scale(0.98); }
  100% { transform: rotateX(0deg) rotateY(0deg) translateY(0) scale(1); }
`;

const resultGlow = keyframes`
  0% { text-shadow: 0 0 0 transparent; }
  50% { text-shadow: 0 0 20px currentColor; }
  100% { text-shadow: 0 0 8px currentColor; }
`;

interface DiceAnimationProps {
  result: number | null;
  rolling: boolean;
}

export default function DiceAnimation({ result, rolling }: DiceAnimationProps) {
  return (
    <Box sx={{ perspective: '300px', mb: 2, display: 'flex', justifyContent: 'center' }}>
      <Box
        sx={{
          width: 80,
          height: 80,
          bgcolor: 'background.paper',
          border: 2,
          borderColor: 'primary.main',
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: (theme) => `0 8px 32px ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.15)'}, 0 0 16px ${theme.palette.primary.main}33`,
          animation: rolling ? `${diceLand} 0.6s ease-out` : 'none',
          transformStyle: 'preserve-3d',
        }}
        key={result}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: 'primary.main',
            animation: result && !rolling ? `${resultGlow} 0.8s ease-out` : 'none',
          }}
        >
          {result ?? '?'}
        </Typography>
      </Box>
    </Box>
  );
}
