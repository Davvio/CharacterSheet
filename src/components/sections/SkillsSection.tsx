import { Box, List, ListItem, ListItemText, Checkbox, Typography, Divider } from '@mui/material';
import { useAppStore } from '../../store/store';
import { getSkillBonus, getSavingThrowBonus } from '../../utils/calculations';

export default function SkillsSection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const toggleSkillProficiency = useAppStore((s) => s.toggleSkillProficiency);
  const toggleSkillExpertise = useAppStore((s) => s.toggleSkillExpertise);
  const toggleSavingThrowProficiency = useAppStore((s) => s.toggleSavingThrowProficiency);

  if (!character) return null;
  const { skills, savingThrows, abilityScores, identity } = character;

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>Saving Throws</Typography>
      <List dense disablePadding>
        {savingThrows.map((st) => {
          const bonus = getSavingThrowBonus(st, abilityScores[st.ability], identity.level);
          return (
            <ListItem key={st.ability} disableGutters sx={{ py: 0 }}>
              <Checkbox size="small" checked={st.isProficient} onChange={() => toggleSavingThrowProficiency(st.ability)} sx={{ p: 0.25, mr: 1 }} />
              <ListItemText primary={
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{st.ability.toUpperCase()}</span>
                  <Typography component="span" fontWeight={600}>{bonus >= 0 ? `+${bonus}` : bonus}</Typography>
                </Box>
              } />
            </ListItem>
          );
        })}
      </List>
      <Divider sx={{ my: 1 }} />
      <Typography variant="subtitle2" sx={{ mb: 1 }}>Skills</Typography>
      <List dense disablePadding>
        {skills.map((skill) => {
          const bonus = getSkillBonus(skill, abilityScores[skill.ability], identity.level);
          return (
            <ListItem key={skill.name} disableGutters sx={{ py: 0 }}>
              <Checkbox size="small" checked={skill.isProficient} onChange={() => toggleSkillProficiency(skill.name)} sx={{ p: 0.25, mr: 0.5 }} />
              <Checkbox size="small" checked={skill.isExpertise} onChange={() => toggleSkillExpertise(skill.name)} disabled={!skill.isProficient} sx={{ p: 0.25, mr: 1 }} title="Expertise" />
              <ListItemText primary={
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    {skill.name} <Typography component="span" variant="caption" color="text.secondary">({skill.ability.toUpperCase()})</Typography>
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>{bonus >= 0 ? `+${bonus}` : bonus}</Typography>
                </Box>
              } />
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
}
