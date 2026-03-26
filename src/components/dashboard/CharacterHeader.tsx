import { Box, Typography, LinearProgress, Chip } from '@mui/material';
import { useAppStore } from '../../store/store';

export default function CharacterHeader() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });

  if (!character) return null;

  const { identity, combat } = character;
  const hpPercent = combat.maxHp > 0 ? (combat.currentHp / combat.maxHp) * 100 : 0;
  const hpColor = hpPercent > 50 ? 'success' : hpPercent > 25 ? 'warning' : 'error';

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="h4">{identity.name || 'Unnamed'}</Typography>
        <Chip label={`Level ${identity.level}`} size="small" />
        {identity.class && <Chip label={identity.class} size="small" variant="outlined" />}
        {identity.species && <Chip label={identity.species} size="small" variant="outlined" />}
      </Box>
      <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="body2" sx={{ minWidth: 80 }}>
          HP: {combat.currentHp}/{combat.maxHp}
          {combat.tempHp > 0 && ` (+${combat.tempHp})`}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={hpPercent}
          color={hpColor}
          sx={{ flex: 1, height: 8, borderRadius: 4 }}
        />
      </Box>
    </Box>
  );
}
