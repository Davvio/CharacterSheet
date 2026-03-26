import { Box, Typography, Paper, Checkbox, Grid } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getProficiencyBonus, getSkillBonus, getSavingThrowBonus } from '../../utils/calculations';
import NumericInput from '../shared/NumericInput';
import type { AbilityName } from '../../types/character';

const ABILITY_CONFIG: { key: AbilityName; label: string; short: string }[] = [
  { key: 'str', label: 'Strength', short: 'STR' },
  { key: 'dex', label: 'Dexterity', short: 'DEX' },
  { key: 'con', label: 'Constitution', short: 'CON' },
  { key: 'int', label: 'Intelligence', short: 'INT' },
  { key: 'wis', label: 'Wisdom', short: 'WIS' },
  { key: 'cha', label: 'Charisma', short: 'CHA' },
];

export default function AbilitySkillsSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const setAbilityScore = useAppStore((s) => s.setAbilityScore);
  const toggleSkillProficiency = useAppStore((s) => s.toggleSkillProficiency);
  const toggleSkillExpertise = useAppStore((s) => s.toggleSkillExpertise);
  const toggleSavingThrowProficiency = useAppStore((s) => s.toggleSavingThrowProficiency);

  if (!character) return null;

  const { abilityScores, skills, savingThrows, identity } = character;
  const level = identity.level;
  const profBonus = getProficiencyBonus(level);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
          Proficiency Bonus
        </Typography>
        <Typography variant="body1" fontWeight={700} color="primary.main">+{profBonus}</Typography>
      </Box>

      <Grid container spacing={1.5}>
        {ABILITY_CONFIG.map(({ key, label, short }) => {
          const score = abilityScores[key];
          const mod = getModifier(score);
          const save = savingThrows.find((st) => st.ability === key)!;
          const saveBonus = getSavingThrowBonus(save, score, level);
          const relatedSkills = skills.filter((s) => s.ability === key);

          return (
            <Grid key={key} size={{ xs: 12, sm: 6 }}>
              <Paper
                variant="outlined"
                sx={{ p: 1.5, height: '100%' }}
              >
                {/* Ability header row */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, pb: 1, borderBottom: 1, borderColor: 'divider' }}>
                  <NumericInput
                    value={score}
                    onChange={(v) => setAbilityScore(key, v)}
                    min={1}
                    max={30}
                    size="large"
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, lineHeight: 1 }}>
                      {label}
                    </Typography>
                    <Typography variant="h6" fontWeight={700} color="primary.main" sx={{ lineHeight: 1.1 }}>
                      {mod >= 0 ? `+${mod}` : mod}
                    </Typography>
                  </Box>
                </Box>

                {/* Saving Throw */}
                <Row
                  label="Saving Throw"
                  bonus={saveBonus}
                  proficient={save.isProficient}
                  onToggleProficiency={() => toggleSavingThrowProficiency(key)}
                  isSave
                />

                {/* Skills */}
                {relatedSkills.map((skill) => {
                  const bonus = getSkillBonus(skill, score, level);
                  return (
                    <Row
                      key={skill.name}
                      label={skill.name}
                      bonus={bonus}
                      proficient={skill.isProficient}
                      expertise={skill.isExpertise}
                      onToggleProficiency={() => toggleSkillProficiency(skill.name)}
                      onToggleExpertise={() => toggleSkillExpertise(skill.name)}
                    />
                  );
                })}

                {relatedSkills.length === 0 && (
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11, pl: 0.5, pt: 0.5, display: 'block' }}>
                    No skills
                  </Typography>
                )}
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}

function Row({
  label,
  bonus,
  proficient,
  expertise,
  onToggleProficiency,
  onToggleExpertise,
  isSave,
}: {
  label: string;
  bonus: number;
  proficient: boolean;
  expertise?: boolean;
  onToggleProficiency: () => void;
  onToggleExpertise?: () => void;
  isSave?: boolean;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.25,
        py: 0.25,
        px: 0.5,
        borderRadius: 0.5,
        bgcolor: isSave ? 'action.hover' : 'transparent',
        mb: isSave ? 0.5 : 0,
      }}
    >
      <Checkbox
        size="small"
        checked={proficient}
        onChange={onToggleProficiency}
        sx={{ p: 0, '& .MuiSvgIcon-root': { fontSize: 16 } }}
        title="Proficiency"
      />
      {onToggleExpertise !== undefined && (
        <Checkbox
          size="small"
          checked={expertise ?? false}
          onChange={onToggleExpertise}
          disabled={!proficient}
          sx={{ p: 0, '& .MuiSvgIcon-root': { fontSize: 14 } }}
          title="Expertise"
        />
      )}
      <Typography variant="body2" sx={{ flex: 1, fontSize: 12, ml: 0.5 }}>{label}</Typography>
      <Typography variant="body2" fontWeight={600} sx={{ fontSize: 13, minWidth: 24, textAlign: 'right' }}>
        {bonus >= 0 ? `+${bonus}` : bonus}
      </Typography>
    </Box>
  );
}
