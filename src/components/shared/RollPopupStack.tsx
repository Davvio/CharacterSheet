import { Box } from '@mui/material';
import SkillRollPopup, { type RollResult } from './SkillRollPopup';

interface RollPopupStackProps {
  rolls: RollResult[];
  onClose: (id: string) => void;
}

export default function RollPopupStack({ rolls, onClose }: RollPopupStackProps) {
  if (rolls.length === 0) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: { xs: 72, md: 16 },
        left: { xs: '50%', md: 16 },
        transform: { xs: 'translateX(-50%)', md: 'none' },
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        zIndex: 1400,
        pointerEvents: 'auto',
      }}
    >
      {rolls.map((roll) => (
        <SkillRollPopup key={roll.id} roll={roll} onClose={onClose} />
      ))}
    </Box>
  );
}
