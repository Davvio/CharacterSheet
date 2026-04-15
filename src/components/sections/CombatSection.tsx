import { useState } from 'react';
import { Box, Button, Chip, Divider, Typography, Grid, IconButton, Menu, MenuItem } from '@mui/material';
import { Add as AddIcon, Hotel as RestIcon } from '@mui/icons-material';
import { useAppStore } from '../../store/store';
import { getModifier, getArmorClass } from '../../utils/calculations';
import HpTracker from '../shared/HpTracker';
import DeathSaves from '../shared/DeathSaves';
import RestDialog from '../shared/RestDialog';

const ALL_CONDITIONS = [
  'Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled',
  'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 'Poisoned',
  'Prone', 'Restrained', 'Stunned', 'Unconscious', 'Exhaustion',
  'Concentration',
];

export default function CombatSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const addCondition = useAppStore((s) => s.addCondition);
  const removeCondition = useAppStore((s) => s.removeCondition);
  const [condMenuAnchor, setCondMenuAnchor] = useState<null | HTMLElement>(null);
  const [restType, setRestType] = useState<'short' | 'long' | null>(null);

  if (!character) return null;
  const { combat, abilityScores, inventory } = character;
  const conditions = combat.conditions || [];
  const dexMod = getModifier(abilityScores.dex);
  const ac = getArmorClass(abilityScores.dex, inventory, combat.acOverride);
  const initiative = combat.initiativeOverride.isOverridden ? combat.initiativeOverride.overrideValue : dexMod;
  const availableConditions = ALL_CONDITIONS.filter((c) => !conditions.includes(c));

  return (
    <Box>
      {/* Conditions - compact row */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: conditions.length > 0 ? 1.5 : 0.5, flexWrap: 'wrap' }}>
        <IconButton size="small" onClick={(e) => setCondMenuAnchor(e.currentTarget)} title="Add condition" sx={{ p: 0.25 }}>
          <AddIcon fontSize="small" />
        </IconButton>
        {conditions.length === 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>No conditions</Typography>
        )}
        {conditions.map((c) => (
          <Chip key={c} label={c} size="small" color="error" variant="outlined" onDelete={() => removeCondition(c)}
            sx={{ height: 22, fontSize: 11, '& .MuiChip-deleteIcon': { fontSize: 14 } }} />
        ))}
        <Menu anchorEl={condMenuAnchor} open={!!condMenuAnchor} onClose={() => setCondMenuAnchor(null)}>
          {availableConditions.map((c) => (
            <MenuItem key={c} dense onClick={() => { addCondition(c); setCondMenuAnchor(null); }}
              sx={{ fontSize: 13 }}>{c}</MenuItem>
          ))}
        </Menu>
      </Box>

      <HpTracker />
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2}>
        <Grid size={{ xs: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">AC</Typography>
            <Typography variant="h5" fontWeight={700}>{ac}</Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">Initiative</Typography>
            <Typography variant="h5" fontWeight={700}>{initiative >= 0 ? `+${initiative}` : initiative}</Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">Speed</Typography>
            <Typography variant="h5" fontWeight={700}>{combat.speed} ft</Typography>
          </Box>
        </Grid>
      </Grid>
      <Divider sx={{ my: 2 }} />
      <DeathSaves />
      <Divider sx={{ my: 2 }} />
      <Typography variant="subtitle2">
        Hit Dice: {combat.hitDice.total - combat.hitDice.used}/{combat.hitDice.total} ({combat.hitDice.dieType})
      </Typography>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button variant="outlined" size="small" startIcon={<RestIcon />} onClick={() => setRestType('short')}>Short Rest</Button>
        <Button variant="outlined" size="small" startIcon={<RestIcon />} onClick={() => setRestType('long')}>Long Rest</Button>
      </Box>
      <RestDialog type={restType ?? 'short'} open={restType !== null} onClose={() => setRestType(null)} />
    </Box>
  );
}
