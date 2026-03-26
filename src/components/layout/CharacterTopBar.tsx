import { Box, Typography, TextField, Checkbox, FormControlLabel, Chip, Divider, LinearProgress } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getArmorClass } from '../../utils/calculations';

export default function CharacterTopBar() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const updateIdentity = useAppStore((s) => s.updateIdentity);
  const takeDamage = useAppStore((s) => s.takeDamage);
  const healHp = useAppStore((s) => s.healHp);
  const setTempHp = useAppStore((s) => s.setTempHp);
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
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        px: { xs: 1, md: 3 },
        py: 1,
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1, md: 2 },
        flexShrink: 0,
        overflowX: 'auto',
        minHeight: 56,
      }}
    >
      {/* Name */}
      <TextField
        value={identity.name}
        onChange={(e) => updateIdentity({ name: e.target.value })}
        variant="standard"
        slotProps={{
          htmlInput: { style: { fontSize: 18, fontWeight: 700, padding: 0, width: 'auto' } },
          input: { disableUnderline: true },
        }}
        sx={{ minWidth: 100, maxWidth: 200 }}
      />

      {/* Level + Class */}
      <Chip label={`Lv${identity.level}`} size="small" color="primary" variant="outlined" sx={{ height: 22, fontSize: 11 }} />
      {identity.class && (
        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontSize: 13 }}>
          {identity.class}
        </Typography>
      )}

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* HP */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10, letterSpacing: 1 }}>HP</Typography>
        <TextField
          type="number"
          value={combat.currentHp}
          onChange={(e) => {
            const val = Number(e.target.value);
            const diff = val - combat.currentHp;
            if (diff > 0) healHp(diff);
            else if (diff < 0) takeDamage(-diff);
          }}
          variant="standard"
          slotProps={{
            htmlInput: { style: { fontSize: 18, fontWeight: 700, width: 40, textAlign: 'center', padding: 0 }, min: 0 },
            input: { disableUnderline: true },
          }}
        />
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>/</Typography>
        <TextField
          type="number"
          value={combat.maxHp}
          onChange={(e) => setMaxHp(Math.max(1, Number(e.target.value)))}
          variant="standard"
          slotProps={{
            htmlInput: { style: { fontSize: 13, width: 32, textAlign: 'center', padding: 0 }, min: 1 },
            input: { disableUnderline: true },
          }}
        />
        <LinearProgress variant="determinate" value={hpPercent} color={hpColor} sx={{ width: 50, height: 4, borderRadius: 2, ml: 0.5 }} />
        {combat.tempHp > 0 && (
          <Chip label={`+${combat.tempHp}`} size="small" color="info" variant="outlined" onDelete={() => setTempHp(0)} sx={{ height: 20, fontSize: 10 }} />
        )}
      </Box>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* AC */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box sx={{ textAlign: 'center', lineHeight: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 9, letterSpacing: 1, display: 'block' }}>AC</Typography>
          <Typography variant="body1" fontWeight={700} color="primary.main" sx={{ fontSize: 20, lineHeight: 1 }}>{ac}</Typography>
        </Box>
        {shield && (
          <FormControlLabel
            control={<Checkbox checked={shieldEquipped} onChange={() => toggleEquipped(shield.id)} size="small" sx={{ p: 0 }} />}
            label={<Typography variant="caption" sx={{ fontSize: 9 }}>Sh</Typography>}
            sx={{ ml: 0, mr: 0, gap: 0 }}
          />
        )}
      </Box>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      {/* Speed */}
      <Box sx={{ textAlign: 'center', lineHeight: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 9, letterSpacing: 1, display: 'block' }}>SPD</Typography>
        <Typography variant="body1" fontWeight={600} sx={{ fontSize: 15, lineHeight: 1 }}>{combat.speed}ft</Typography>
      </Box>

      {/* Initiative */}
      <Box sx={{ textAlign: 'center', lineHeight: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 9, letterSpacing: 1, display: 'block' }}>INIT</Typography>
        <Typography variant="body1" fontWeight={600} sx={{ fontSize: 15, lineHeight: 1 }}>{init >= 0 ? `+${init}` : init}</Typography>
      </Box>

      {/* Death Saves (only when at 0 HP) */}
      {combat.currentHp === 0 && (
        <>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Typography variant="caption" color="success.main" sx={{ fontSize: 11 }}>S:{combat.deathSaves.successes}</Typography>
            <Typography variant="caption" color="error.main" sx={{ fontSize: 11 }}>F:{combat.deathSaves.failures}</Typography>
          </Box>
        </>
      )}

      {/* Spell Slots (compact) */}
      {character.spells.spellSlots.length > 0 && (
        <>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {character.spells.spellSlots.map((slot) => (
              <Chip
                key={slot.level}
                label={`${slot.level}:${slot.max - slot.used}/${slot.max}`}
                size="small"
                variant={slot.used >= slot.max ? 'outlined' : 'filled'}
                color={slot.used >= slot.max ? 'default' : 'secondary'}
                sx={{ fontSize: 9, height: 20, '& .MuiChip-label': { px: 0.5 } }}
              />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
