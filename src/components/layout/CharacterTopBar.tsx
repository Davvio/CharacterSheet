import { useState } from 'react';
import { Box, Typography, TextField, Checkbox, FormControlLabel, Chip, Divider, LinearProgress, Collapse, IconButton } from '@mui/material';
import { ExpandMore as ExpandIcon } from '@mui/icons-material';
import { useAppStore } from '../../store/store';
import { getModifier, getArmorClass } from '../../utils/calculations';
import NumericInput from '../shared/NumericInput';

export default function CharacterTopBar() {
  const [expanded, setExpanded] = useState(false);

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

  // Primary row: always visible — Name, HP, AC
  // Secondary row: collapsible on narrow — Speed, Init, Death Saves, Spell Slots
  return (
    <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
      {/* Primary row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1, md: 2 },
          px: { xs: 1.5, md: 3 },
          py: 1,
          flexWrap: 'nowrap',
        }}
      >
        {/* Name */}
        <TextField
          value={identity.name}
          onChange={(e) => updateIdentity({ name: e.target.value })}
          variant="standard"
          slotProps={{
            htmlInput: { style: { fontSize: 18, fontWeight: 700, padding: 0 } },
            input: { disableUnderline: true },
          }}
          sx={{ minWidth: 80, maxWidth: 180, flex: '0 1 auto' }}
        />

        <Chip label={`Lv${identity.level}`} size="small" color="primary" variant="outlined" sx={{ height: 22, fontSize: 11 }} />

        {identity.class && (
          <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontSize: 13, display: { xs: 'none', sm: 'block' } }}>
            {identity.class}
          </Typography>
        )}

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        {/* HP */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10, letterSpacing: 1 }}>HP</Typography>
          <NumericInput
            value={combat.currentHp}
            onChange={(val) => {
              const diff = val - combat.currentHp;
              if (diff > 0) healHp(diff);
              else if (diff < 0) takeDamage(-diff);
            }}
            min={0}
            size="medium"
          />
          <Typography variant="body2" color="text.secondary">/</Typography>
          <NumericInput value={combat.maxHp} onChange={(v) => setMaxHp(Math.max(1, v))} min={1} size="small" />
          <LinearProgress variant="determinate" value={hpPercent} color={hpColor} sx={{ width: 40, height: 4, borderRadius: 2 }} />
        </Box>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        {/* AC */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <NumericInput value={ac} onChange={() => {}} label="AC" size="medium" color="var(--mui-palette-primary-main)" />
          {shield && (
            <FormControlLabel
              control={<Checkbox checked={shieldEquipped} onChange={() => toggleEquipped(shield.id)} size="small" sx={{ p: 0 }} />}
              label={<Typography variant="caption" sx={{ fontSize: 9 }}>Sh</Typography>}
              sx={{ ml: 0, mr: 0, gap: 0 }}
            />
          )}
        </Box>

        {/* Speed + Init (hidden on xs, shown on sm+) */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <NumericInput value={combat.speed} onChange={() => {}} label="SPD" size="small" />
          <NumericInput value={init} onChange={() => {}} label="INIT" size="small" />
        </Box>

        {/* Spell slots (hidden on xs, shown on lg+) */}
        {character.spells.spellSlots.length > 0 && (
          <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.5 }}>
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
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
        )}

        {/* Expand button for hidden stats on small screens */}
        <IconButton
          size="small"
          onClick={() => setExpanded(!expanded)}
          sx={{
            ml: 'auto',
            display: { md: 'none' },
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: '0.2s',
          }}
        >
          <ExpandIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Expandable secondary row (xs/sm only) */}
      <Collapse in={expanded}>
        <Box
          sx={{
            display: { md: 'none' },
            px: { xs: 1.5, md: 3 },
            pb: 1,
            display2: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <NumericInput value={combat.speed} onChange={() => {}} label="SPD" size="small" />
            <NumericInput value={init} onChange={() => {}} label="INIT" size="small" />

            {combat.currentHp === 0 && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Typography variant="caption" color="success.main">S:{combat.deathSaves.successes}/3</Typography>
                <Typography variant="caption" color="error.main">F:{combat.deathSaves.failures}/3</Typography>
              </Box>
            )}

            {character.spells.spellSlots.length > 0 && (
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
            )}
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
}
