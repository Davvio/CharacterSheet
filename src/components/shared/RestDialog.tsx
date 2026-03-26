import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Slider, Box } from '@mui/material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';

interface RestDialogProps {
  type: 'short' | 'long';
  open: boolean;
  onClose: () => void;
}

export default function RestDialog({ type, open, onClose }: RestDialogProps) {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const shortRest = useAppStore((s) => s.shortRest);
  const longRest = useAppStore((s) => s.longRest);
  const [hitDiceToSpend, setHitDiceToSpend] = useState(0);

  if (!character) return null;
  const { hitDice, currentHp, maxHp } = character.combat;
  const availableHitDice = hitDice.total - hitDice.used;

  const handleConfirm = () => {
    if (type === 'short') shortRest(hitDiceToSpend); else longRest();
    setHitDiceToSpend(0);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{type === 'short' ? 'Short Rest' : 'Long Rest'}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2 }}>HP: {currentHp}/{maxHp}</Typography>
        {type === 'short' && (
          <Box>
            <Typography variant="subtitle2">Hit Dice to spend: {hitDiceToSpend} (Available: {availableHitDice}/{hitDice.total} {hitDice.dieType})</Typography>
            <Slider value={hitDiceToSpend} onChange={(_, v) => setHitDiceToSpend(v as number)} min={0} max={availableHitDice} step={1} marks valueLabelDisplay="auto" disabled={availableHitDice === 0} />
          </Box>
        )}
        {type === 'long' && (
          <Box>
            <Typography variant="body2">This will:</Typography>
            <ul style={{ margin: '8px 0', paddingLeft: 20 }}>
              <li><Typography variant="body2">Restore HP to maximum ({maxHp})</Typography></li>
              <li><Typography variant="body2">Recover {Math.ceil(hitDice.total / 2)} hit dice</Typography></li>
              <li><Typography variant="body2">Reset all spell slots</Typography></li>
              <li><Typography variant="body2">Reset short &amp; long rest features</Typography></li>
            </ul>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleConfirm} variant="contained">{type === 'short' ? 'Short Rest' : 'Long Rest'}</Button>
      </DialogActions>
    </Dialog>
  );
}
