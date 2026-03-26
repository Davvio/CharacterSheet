import { Box, Typography } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getArmorClass, getModifier } from '../../utils/calculations';

export default function QuickStats() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });

  if (!character) return null;

  const { combat, abilityScores, inventory, spells } = character;
  const ac = getArmorClass(abilityScores.dex, inventory, combat.acOverride);
  const init = combat.initiativeOverride.isOverridden ? combat.initiativeOverride.overrideValue : getModifier(abilityScores.dex);
  const hpPercent = combat.maxHp > 0 ? (combat.currentHp / combat.maxHp) * 100 : 0;
  const hpColor = hpPercent > 50 ? 'success.main' : hpPercent > 25 ? 'warning.main' : 'error.main';

  return (
    <Box sx={{ display: 'flex', gap: 0.75, mb: 2, flexWrap: 'wrap' }}>
      <Box sx={{ flex: 1, minWidth: 70, bgcolor: 'action.hover', borderRadius: 1, p: 0.75, textAlign: 'center', border: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 9 }}>HP</Typography>
        <Typography variant="body1" fontWeight={700} color={hpColor}>
          {combat.currentHp}<Typography component="span" variant="caption" color="text.secondary">/{combat.maxHp}</Typography>
        </Typography>
      </Box>
      <Box sx={{ minWidth: 50, bgcolor: 'action.hover', borderRadius: 1, p: 0.75, textAlign: 'center', border: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 9 }}>AC</Typography>
        <Typography variant="body1" fontWeight={700} color="primary.main">{ac}</Typography>
      </Box>
      <Box sx={{ minWidth: 50, bgcolor: 'action.hover', borderRadius: 1, p: 0.75, textAlign: 'center', border: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 9 }}>INIT</Typography>
        <Typography variant="body1" fontWeight={700} color="primary.main">{init >= 0 ? `+${init}` : init}</Typography>
      </Box>
      {spells.spellSlots.slice(0, 3).map((slot) => (
        <Box key={slot.level} sx={{ minWidth: 44, bgcolor: 'action.hover', borderRadius: 1, p: 0.75, textAlign: 'center', border: 1, borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 8 }}>{slot.level}st</Typography>
          <Typography variant="body2" fontWeight={700}>{slot.max - slot.used}/{slot.max}</Typography>
        </Box>
      ))}
    </Box>
  );
}
