import { Box, Typography, IconButton, Checkbox } from '@mui/material';
import { Refresh as ResetIcon } from '@mui/icons-material';
import { useAppStore } from '../../store/store';

export default function DeathSaves() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const addSuccess = useAppStore((s) => s.addDeathSaveSuccess);
  const addFailure = useAppStore((s) => s.addDeathSaveFailure);
  const resetDeathSaves = useAppStore((s) => s.resetDeathSaves);

  if (!character) return null;
  const { successes, failures } = character.combat.deathSaves;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle2">Death Saves</Typography>
        <IconButton size="small" onClick={resetDeathSaves} title="Reset"><ResetIcon fontSize="small" /></IconButton>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" color="success.main" sx={{ mr: 0.5 }}>S:</Typography>
          {[0, 1, 2].map((i) => (
            <Checkbox key={`s-${i}`} checked={successes > i} onChange={() => addSuccess()} size="small" color="success" sx={{ p: 0.25 }} disabled={successes > i} />
          ))}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="body2" color="error.main" sx={{ mr: 0.5 }}>F:</Typography>
          {[0, 1, 2].map((i) => (
            <Checkbox key={`f-${i}`} checked={failures > i} onChange={() => addFailure()} size="small" color="error" sx={{ p: 0.25 }} disabled={failures > i} />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
