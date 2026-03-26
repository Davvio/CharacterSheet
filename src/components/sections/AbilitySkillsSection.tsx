import { Box, Typography, TextField, Paper, Checkbox, Grid } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getModifier, getProficiencyBonus, getSkillBonus, getSavingThrowBonus } from '../../utils/calculations';
import type { AbilityName } from '../../types/character';

const ABILITY_CONFIG: { key: AbilityName; label: string }[] = [
  { key: 'str', label: 'Strength' },
  { key: 'dex', label: 'Dexterity' },
  { key: 'con', label: 'Constitution' },
  { key: 'int', label: 'Intelligence' },
  { key: 'wis', label: 'Wisdom' },
  { key: 'cha', label: 'Charisma' },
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

  return (
    <Grid container spacing={2}>
      {ABILITY_CONFIG.map(({ key, label }) => {
        const score = abilityScores[key];
        const mod = getModifier(score);
        const save = savingThrows.find((st) => st.ability === key)!;
        const saveBonus = getSavingThrowBonus(save, score, level);
        const relatedSkills = skills.filter((s) => s.ability === key);

        return (
          <Grid key={key} size={{ xs: 12, sm: 6, md: 4 }}>
            <Paper variant="outlined" sx={{ p: 1.5, height: '100%' }}>
              {/* Ability Score header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <TextField
                  type="number"
                  value={score}
                  onChange={(e) => setAbilityScore(key, Number(e.target.value))}
                  variant="standard"
                  slotProps={{
                    htmlInput: {
                      min: 1, max: 30,
                      style: { fontSize: 24, fontWeight: 700, width: 40, textAlign: 'center', padding: 0 },
                    },
                    input: { disableUnderline: true },
                  }}
                />
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, display: 'block', lineHeight: 1 }}>
                    {label}
                  </Typography>
                  <Typography variant="body1" fontWeight={600} color="primary.main" sx={{ lineHeight: 1 }}>
                    {mod >= 0 ? `+${mod}` : mod}
                  </Typography>
                </Box>
              </Box>

              {/* Saving Throw */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  py: 0.5,
                  px: 0.5,
                  borderBottom: 1,
                  borderColor: 'divider',
                  bgcolor: 'action.hover',
                  borderRadius: 0.5,
                  mb: 0.5,
                }}
              >
                <Checkbox
                  size="small"
                  checked={save.isProficient}
                  onChange={() => toggleSavingThrowProficiency(key)}
                  sx={{ p: 0 }}
                />
                <Typography variant="body2" sx={{ flex: 1, fontSize: 12 }}>Saving Throw</Typography>
                <Typography variant="body2" fontWeight={600} sx={{ fontSize: 12 }}>
                  {saveBonus >= 0 ? `+${saveBonus}` : saveBonus}
                </Typography>
              </Box>

              {/* Related Skills */}
              {relatedSkills.length > 0 ? (
                relatedSkills.map((skill) => {
                  const bonus = getSkillBonus(skill, score, level);
                  return (
                    <Box
                      key={skill.name}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        py: 0.25,
                        px: 0.5,
                      }}
                    >
                      <Checkbox
                        size="small"
                        checked={skill.isProficient}
                        onChange={() => toggleSkillProficiency(skill.name)}
                        sx={{ p: 0 }}
                        title="Proficiency"
                      />
                      <Checkbox
                        size="small"
                        checked={skill.isExpertise}
                        onChange={() => toggleSkillExpertise(skill.name)}
                        disabled={!skill.isProficient}
                        sx={{ p: 0 }}
                        title="Expertise"
                      />
                      <Typography variant="body2" sx={{ flex: 1, fontSize: 12 }}>{skill.name}</Typography>
                      <Typography variant="body2" fontWeight={600} sx={{ fontSize: 12 }}>
                        {bonus >= 0 ? `+${bonus}` : bonus}
                      </Typography>
                    </Box>
                  );
                })
              ) : (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', px: 0.5, py: 0.5, fontSize: 11 }}>
                  No skills
                </Typography>
              )}
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
}
