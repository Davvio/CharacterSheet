import { Typography, Box } from '@mui/material';
import DiceRoller from '../components/dice/DiceRoller';

export default function DiceRollerPage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>Dice Roller</Typography>
      <DiceRoller />
    </Box>
  );
}
