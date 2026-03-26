import { Box, Typography, Checkbox, FormControlLabel, Chip, Divider, LinearProgress } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getArmorClass } from '../../utils/calculations';
import NumericInput from '../shared/NumericInput';

export default function CharacterTopBar() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const updateIdentity = useAppStore((s) => s.updateIdentity);
  const takeDamage = useAppStore((s) => s.takeDamage);
  const healHp = useAppStore((s) => s.healHp);
  const setMaxHp = useAppStore((s) => s.setMaxHp);
  const toggleEquipped = useAppStore((s) => s.toggleEquipped);

  if (!character) return null;

  const { identity, combat, abilityScores, inventory } = character;
  const shield = inventory.find((i) => i.type === 'shield');
  const shieldEquipped = shield?.equipped ?? false;
  const ac = getArmorClass(abilityScores.dex, inventory, combat.acOverride);
  const init = combat.initiativeOverride.isOverridden
    ? combat.initiativeOverride.overrideValue
    : getModifier(abilityScores.dex);
  const hpPercent = combat.maxHp > 0 ? (combat.currentHp / combat.maxHp) * 100 : 0;
  const hpColor = hpPercent > 50 ? 'success' : hpPercent > 25 ? 'warning' : 'error';

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, p: 0.5, rowGap: 0.5 }}>

      {/* Group 1: Identity + HP — stays together */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
        <Box
          component="input"
          type="text"
          value={identity.name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateIdentity({ name: e.target.value })}
          sx={{
            fontSize: 16, fontWeight: 700, fontFamily: 'inherit',
            border: 'none', outline: 'none', background: 'transparent', color: 'inherit',
            p: 0, minWidth: 50, maxWidth: 140,
            width: `${Math.max(2, identity.name.length) * 0.55}em`,
            '&:hover': { bgcolor: 'action.hover', borderRadius: 0.5 },
            '&:focus': { bgcolor: 'action.selected', borderRadius: 0.5 },
          }}
        />
        <Chip label={`Lv${identity.level}`} size="small" color="primary" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
        {identity.class && (
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12, whiteSpace: 'nowrap' }}>
            {identity.class}
          </Typography>
        )}

        <Divider orientation="vertical" flexItem sx={{ alignSelf: 'stretch', mx: 0.25 }} />

        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 9, letterSpacing: 1 }}>HP</Typography>
        <NumericInput
          value={combat.currentHp}
          onChange={(val) => {
            const diff = val - combat.currentHp;
            if (diff > 0) healHp(diff);
            else if (diff < 0) takeDamage(-diff);
          }}
          min={0} size="medium"
        />
        <Typography variant="caption" color="text.secondary">/</Typography>
        <NumericInput value={combat.maxHp} onChange={(v) => setMaxHp(Math.max(1, v))} min={1} size="small" />
        <LinearProgress variant="determinate" value={hpPercent} color={hpColor} sx={{ width: 32, height: 4, borderRadius: 2 }} />
      </Box>

      {/* Group 2: AC + SPD + INIT + extras — wraps as a block */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
        <Divider orientation="vertical" flexItem sx={{ alignSelf: 'stretch', mx: 0.25 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
          <NumericInput value={ac} onChange={() => {}} label="AC" size="small" color="var(--mui-palette-primary-main)" />
          {shield && (
            <FormControlLabel
              control={<Checkbox checked={shieldEquipped} onChange={() => toggleEquipped(shield.id)} size="small" sx={{ p: 0 }} />}
              label={<Typography variant="caption" sx={{ fontSize: 8 }}>Sh</Typography>}
              sx={{ ml: 0, mr: 0, gap: 0 }}
            />
          )}
        </Box>

        <NumericInput value={combat.speed} onChange={() => {}} label="SPD" size="small" />
        <NumericInput value={init} onChange={() => {}} label="INIT" size="small" />

        {combat.currentHp === 0 && (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Typography variant="caption" color="success.main" sx={{ fontSize: 10 }}>S:{combat.deathSaves.successes}</Typography>
            <Typography variant="caption" color="error.main" sx={{ fontSize: 10 }}>F:{combat.deathSaves.failures}</Typography>
          </Box>
        )}

        {character.spells.spellSlots.length > 0 && (
          <>
            <Divider orientation="vertical" flexItem sx={{ alignSelf: 'stretch', mx: 0.25 }} />
            {character.spells.spellSlots.map((slot) => (
              <Chip
                key={slot.level}
                label={`${slot.level}:${slot.max - slot.used}/${slot.max}`}
                size="small"
                variant={slot.used >= slot.max ? 'outlined' : 'filled'}
                color={slot.used >= slot.max ? 'default' : 'secondary'}
                sx={{ fontSize: 9, height: 18, '& .MuiChip-label': { px: 0.5 } }}
              />
            ))}
          </>
        )}
      </Box>
    </Box>
  );
}
