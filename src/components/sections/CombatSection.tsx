import { Box, Divider, Typography, Grid } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getArmorClass } from '../../utils/calculations';
import HpTracker from '../shared/HpTracker';
import DeathSaves from '../shared/DeathSaves';

export default function CombatSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });

  if (!character) return null;
  const { combat, abilityScores, inventory } = character;
  const dexMod = getModifier(abilityScores.dex);
  const ac = getArmorClass(abilityScores.dex, inventory, combat.acOverride);
  const initiative = combat.initiativeOverride.isOverridden ? combat.initiativeOverride.overrideValue : dexMod;

  return (
    <Box>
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
    </Box>
  );
}
