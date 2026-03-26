import { Box, Typography, IconButton, Paper } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { keyframes } from '@mui/system';
import { useState, useEffect } from 'react';

const slideIn = keyframes`
  from { transform: translateY(-10px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const diceRoll = keyframes`
  0% { transform: rotateZ(0deg) scale(0.7); opacity: 0.5; }
  40% { transform: rotateZ(360deg) scale(1.1); opacity: 1; }
  60% { transform: rotateZ(380deg) scale(0.95); }
  100% { transform: rotateZ(360deg) scale(1); }
`;

const glowPulse = keyframes`
  0% { text-shadow: 0 0 0 transparent; }
  50% { text-shadow: 0 0 12px currentColor; }
  100% { text-shadow: 0 0 4px currentColor; }
`;

export interface RollResult {
  id: string;
  label: string;
  bonus: number;
  dieRoll: number;
  total: number;
  isNat20: boolean;
  isNat1: boolean;
  timestamp: number;
}

interface SkillRollPopupProps {
  roll: RollResult;
  onClose: (id: string) => void;
}

export default function SkillRollPopup({ roll, onClose }: SkillRollPopupProps) {
  const [animating, setAnimating] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setAnimating(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const resultColor = roll.isNat20 ? 'success.main' : roll.isNat1 ? 'error.main' : 'primary.main';

  return (
    <Paper
      elevation={6}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 1.5,
        py: 0.75,
        borderRadius: 1.5,
        border: 1,
        borderColor: roll.isNat20 ? 'success.main' : roll.isNat1 ? 'error.main' : 'divider',
        animation: `${slideIn} 0.3s ease-out`,
        width: { xs: '80vw', sm: 'auto' },
        minWidth: { sm: 280 },
        maxWidth: { sm: 360 },
      }}
    >
      {/* Dice icon */}
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: 1,
          bgcolor: 'action.hover',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          animation: animating ? `${diceRoll} 0.5s ease-out` : 'none',
        }}
      >
        <Typography variant="body2" fontWeight={700} sx={{ fontSize: 14 }}>
          {roll.dieRoll}
        </Typography>
      </Box>

      {/* Info */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontSize: 12, lineHeight: 1.2 }} noWrap>
          {roll.label}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
          d20({roll.dieRoll}) {roll.bonus >= 0 ? '+' : ''}{roll.bonus}
        </Typography>
      </Box>

      {/* Total */}
      <Typography
        variant="h6"
        fontWeight={700}
        color={resultColor}
        sx={{
          fontSize: 22,
          lineHeight: 1,
          minWidth: 32,
          textAlign: 'right',
          animation: !animating ? `${glowPulse} 0.6s ease-out` : 'none',
        }}
      >
        {roll.total}
      </Typography>

      {/* Nat label */}
      {(roll.isNat20 || roll.isNat1) && (
        <Typography
          variant="caption"
          fontWeight={700}
          color={resultColor}
          sx={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}
        >
          {roll.isNat20 ? 'NAT 20!' : 'NAT 1'}
        </Typography>
      )}

      {/* Close */}
      <IconButton size="small" onClick={() => onClose(roll.id)} sx={{ p: 0.25, ml: 0.5, flexShrink: 0 }}>
        <CloseIcon sx={{ fontSize: 14 }} />
      </IconButton>
    </Paper>
  );
}
