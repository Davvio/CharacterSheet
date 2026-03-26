import { Box, Typography, TextField, Checkbox, FormControlLabel, Chip, LinearProgress } from '@mui/material';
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
        px: { xs: 2, md: 4 },
        py: 2,
      }}
    >
      {/* Row 1: Name, Level, Class */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5, flexWrap: 'wrap' }}>
        <TextField
          value={identity.name}
          onChange={(e) => updateIdentity({ name: e.target.value })}
          variant="standard"
          slotProps={{
            htmlInput: {
              style: { fontSize: 28, fontWeight: 700, padding: 0 },
            },
          }}
          sx={{ minWidth: 200, flex: '0 1 auto' }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            label={`Lv ${identity.level}`}
            size="small"
            color="primary"
            variant="outlined"
          />
          {identity.class && (
            <Typography variant="body1" color="text.secondary">
              {identity.class}
              {identity.subclass && ` (${identity.subclass})`}
            </Typography>
          )}
          {identity.species && (
            <Typography variant="body2" color="text.secondary">
              {identity.species}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Row 2: Combat stats */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, md: 4 }, flexWrap: 'wrap' }}>
        {/* HP Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 10 }}>
              HP
            </Typography>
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
                htmlInput: {
                  style: { fontSize: 24, fontWeight: 700, width: 50, textAlign: 'center', padding: 0 },
                  min: 0,
                },
              }}
            />
            <Typography variant="body2" color="text.secondary">/</Typography>
            <TextField
              type="number"
              value={combat.maxHp}
              onChange={(e) => setMaxHp(Math.max(1, Number(e.target.value)))}
              variant="standard"
              slotProps={{
                htmlInput: {
                  style: { fontSize: 16, width: 40, textAlign: 'center', padding: 0 },
                  min: 1,
                },
              }}
            />
          </Box>
          {combat.tempHp > 0 && (
            <Chip
              label={`+${combat.tempHp} temp`}
              size="small"
              color="info"
              variant="outlined"
              onDelete={() => setTempHp(0)}
            />
          )}
          <LinearProgress
            variant="determinate"
            value={hpPercent}
            color={hpColor}
            sx={{ width: 80, height: 6, borderRadius: 3 }}
          />
        </Box>

        {/* Divider */}
        <Box sx={{ width: 1, height: 32, bgcolor: 'divider' }} />

        {/* AC */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 10 }}>
              AC
            </Typography>
            <Typography variant="h5" fontWeight={700} color="primary.main">
              {ac}
            </Typography>
          </Box>
          {shield && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={shieldEquipped}
                  onChange={() => toggleEquipped(shield.id)}
                  size="small"
                  sx={{ p: 0.25 }}
                />
              }
              label={<Typography variant="caption" color="text.secondary">Shield</Typography>}
              sx={{ ml: 0.5, mr: 0 }}
            />
          )}
        </Box>

        {/* Divider */}
        <Box sx={{ width: 1, height: 32, bgcolor: 'divider' }} />

        {/* Speed */}
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 10 }}>
            Speed
          </Typography>
          <Typography variant="h6" fontWeight={600}>
            {combat.speed} ft
          </Typography>
        </Box>

        {/* Initiative */}
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 10 }}>
            Init
          </Typography>
          <Typography variant="h6" fontWeight={600}>
            {init >= 0 ? `+${init}` : init}
          </Typography>
        </Box>

        {/* Death Saves (compact) */}
        {combat.currentHp === 0 && (
          <>
            <Box sx={{ width: 1, height: 32, bgcolor: 'divider' }} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="caption" color="success.main">S: {combat.deathSaves.successes}/3</Typography>
              <Typography variant="caption" color="error.main">F: {combat.deathSaves.failures}/3</Typography>
            </Box>
          </>
        )}

        {/* Spell Slots (compact) */}
        {character.spells.spellSlots.length > 0 && (
          <>
            <Box sx={{ width: 1, height: 32, bgcolor: 'divider' }} />
            <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
              {character.spells.spellSlots.map((slot) => (
                <Chip
                  key={slot.level}
                  label={`${slot.level}: ${slot.max - slot.used}/${slot.max}`}
                  size="small"
                  variant={slot.used >= slot.max ? 'outlined' : 'filled'}
                  color={slot.used >= slot.max ? 'default' : 'secondary'}
                  sx={{ fontSize: 10, height: 24 }}
                />
              ))}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
