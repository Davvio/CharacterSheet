import { Grid, TextField, Box } from '@mui/material';
import { useAppStore } from '../../store/store';

export default function IdentitySection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const updateIdentity = useAppStore((s) => s.updateIdentity);

  if (!character) return null;
  const { identity } = character;

  return (
    <Box>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField label="Name" value={identity.name} onChange={(e) => updateIdentity({ name: e.target.value })} fullWidth size="small" />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <TextField label="Level" type="number" value={identity.level} onChange={(e) => updateIdentity({ level: Math.max(1, Math.min(20, Number(e.target.value))) })} fullWidth size="small" slotProps={{ htmlInput: { min: 1, max: 20 } }} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <TextField label="Species" value={identity.species} onChange={(e) => updateIdentity({ species: e.target.value })} fullWidth size="small" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField label="Class" value={identity.class} onChange={(e) => updateIdentity({ class: e.target.value })} fullWidth size="small" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField label="Subclass" value={identity.subclass} onChange={(e) => updateIdentity({ subclass: e.target.value })} fullWidth size="small" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField label="Background" value={identity.background} onChange={(e) => updateIdentity({ background: e.target.value })} fullWidth size="small" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField label="Origin" value={identity.origin} onChange={(e) => updateIdentity({ origin: e.target.value })} fullWidth size="small" />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField label="Alignment" value={identity.alignment} onChange={(e) => updateIdentity({ alignment: e.target.value })} fullWidth size="small" />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField label="Appearance" value={identity.appearance} onChange={(e) => updateIdentity({ appearance: e.target.value })} fullWidth size="small" multiline rows={2} />
        </Grid>
      </Grid>
    </Box>
  );
}
