import { Box, IconButton, Typography, TextField, Chip } from '@mui/material';
import { Add as AddIcon, Remove as RemoveIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';

export default function HpTracker() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const takeDamage = useAppStore((s) => s.takeDamage);
  const healHp = useAppStore((s) => s.healHp);
  const setTempHp = useAppStore((s) => s.setTempHp);
  const setMaxHp = useAppStore((s) => s.setMaxHp);

  const [hpChange, setHpChange] = useState('');

  if (!character) return null;
  const { currentHp, maxHp, tempHp } = character.combat;

  const handleDamage = () => {
    const amount = Number(hpChange);
    if (amount > 0) { takeDamage(amount); setHpChange(''); }
  };

  const handleHeal = () => {
    const amount = Number(hpChange);
    if (amount > 0) { healHp(amount); setHpChange(''); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">Current</Typography>
          <Typography variant="h4" fontWeight={700}>{currentHp}</Typography>
        </Box>
        <Typography variant="h5" color="text.secondary">/</Typography>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">Max</Typography>
          <TextField
            type="number"
            value={maxHp}
            onChange={(e) => setMaxHp(Math.max(1, Number(e.target.value)))}
            size="small"
            sx={{ width: 70 }}
            slotProps={{ htmlInput: { style: { textAlign: 'center', fontSize: 18, fontWeight: 700, padding: '4px' } } }}
          />
        </Box>
        {tempHp > 0 && <Chip label={`+${tempHp} temp`} color="info" size="small" />}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton color="error" onClick={handleDamage} title="Take Damage"><RemoveIcon /></IconButton>
        <TextField
          type="number"
          value={hpChange}
          onChange={(e) => setHpChange(e.target.value)}
          size="small"
          placeholder="Amount"
          sx={{ width: 80 }}
          slotProps={{ htmlInput: { min: 0, style: { textAlign: 'center' } } }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleHeal(); }}
        />
        <IconButton color="success" onClick={handleHeal} title="Heal"><AddIcon /></IconButton>
      </Box>
      <Box sx={{ mt: 1 }}>
        <TextField type="number" label="Temp HP" value={tempHp} onChange={(e) => setTempHp(Math.max(0, Number(e.target.value)))} size="small" sx={{ width: 100 }} />
      </Box>
    </Box>
  );
}
