import { Grid, TextField, Typography, Paper, Box } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getProficiencyBonus } from '../../utils/calculations';
import OverridableValue from '../shared/OverridableValue';
import type { AbilityName } from '../../types/character';

const ABILITY_LABELS: Record<AbilityName, string> = {
  str: 'Strength', dex: 'Dexterity', con: 'Constitution',
  int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma',
};

const ABILITIES: AbilityName[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

export default function AbilityScoresSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const setAbilityScore = useAppStore((s) => s.setAbilityScore);
  const setProficiencyBonusOverride = useAppStore((s) => s.setProficiencyBonusOverride);

  if (!character) return null;

  const { abilityScores, proficiencyBonusOverride, identity } = character;
  const profBonus = getProficiencyBonus(identity.level);

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <OverridableValue
          label="Proficiency Bonus"
          calculatedValue={profBonus}
          override={proficiencyBonusOverride}
          onOverrideChange={setProficiencyBonusOverride}
        />
      </Box>
      <Grid container spacing={2}>
        {ABILITIES.map((ability) => {
          const score = abilityScores[ability];
          const mod = getModifier(score);
          return (
            <Grid key={ability} size={{ xs: 6, sm: 4, md: 2 }}>
              <Paper sx={{ p: 2, textAlign: 'center' }} variant="outlined">
                <Typography variant="caption" color="text.secondary">{ABILITY_LABELS[ability]}</Typography>
                <TextField
                  type="number"
                  value={score}
                  onChange={(e) => setAbilityScore(ability, Number(e.target.value))}
                  size="small"
                  slotProps={{ htmlInput: { min: 1, max: 30, style: { textAlign: 'center', fontSize: 20, fontWeight: 700, padding: '4px' } } }}
                  sx={{ mt: 0.5, '& .MuiOutlinedInput-root': { width: 70 } }}
                />
                <Typography variant="h6" sx={{ mt: 0.5 }}>
                  {mod >= 0 ? `+${mod}` : mod}
                </Typography>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
