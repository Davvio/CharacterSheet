import {
  Box, Typography, List, ListItem, ListItemText, IconButton,
  Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Select, MenuItem, FormControl, InputLabel, Chip, Grid,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon, Remove as UseIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';
import type { Feature, FeatureSource, RechargeOn } from '../../types/character';
import { generateId } from '../../utils/defaults';

export default function FeaturesSection() {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const addFeature = useAppStore((s) => s.addFeature);
  const removeFeature = useAppStore((s) => s.removeFeature);
  const useFeature = useAppStore((s) => s.useFeature);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newFeature, setNewFeature] = useState({ name: '', source: 'class' as FeatureSource, description: '', usesMax: '', rechargeOn: '' as RechargeOn | '' });

  if (!character) return null;

  const handleAdd = () => {
    const feature: Feature = {
      id: generateId(), name: newFeature.name, source: newFeature.source, description: newFeature.description,
      usesMax: newFeature.usesMax ? Number(newFeature.usesMax) : null,
      usesRemaining: newFeature.usesMax ? Number(newFeature.usesMax) : null,
      rechargeOn: (newFeature.rechargeOn || null) as RechargeOn,
    };
    addFeature(feature);
    setNewFeature({ name: '', source: 'class', description: '', usesMax: '', rechargeOn: '' });
    setAddDialogOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>Add</Button>
      </Box>
      <List dense disablePadding>
        {character.features.map((f) => (
          <ListItem key={f.id} disableGutters secondaryAction={
            <Box>
              {f.usesMax !== null && <IconButton size="small" onClick={() => useFeature(f.id)} disabled={f.usesRemaining === 0} title="Use"><UseIcon fontSize="small" /></IconButton>}
              <IconButton size="small" onClick={() => removeFeature(f.id)}><DeleteIcon fontSize="small" /></IconButton>
            </Box>
          }>
            <ListItemText
              primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                {f.name}
                <Chip label={f.source} size="small" variant="outlined" />
                {f.usesMax !== null && <Chip label={`${f.usesRemaining}/${f.usesMax}`} size="small" color={f.usesRemaining === 0 ? 'default' : 'primary'} />}
                {f.rechargeOn && <Chip label={f.rechargeOn} size="small" variant="outlined" />}
              </Box>}
              secondary={f.description}
            />
          </ListItem>
        ))}
      </List>
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Feature</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 8 }}><TextField label="Name" value={newFeature.name} onChange={(e) => setNewFeature({ ...newFeature, name: e.target.value })} fullWidth size="small" /></Grid>
            <Grid size={{ xs: 4 }}>
              <FormControl size="small" fullWidth><InputLabel>Source</InputLabel>
                <Select value={newFeature.source} label="Source" onChange={(e) => setNewFeature({ ...newFeature, source: e.target.value as FeatureSource })}>
                  {(['class', 'species', 'feat', 'background', 'other'] as FeatureSource[]).map((s) => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6 }}><TextField label="Max Uses (empty=unlimited)" value={newFeature.usesMax} onChange={(e) => setNewFeature({ ...newFeature, usesMax: e.target.value })} fullWidth size="small" /></Grid>
            <Grid size={{ xs: 6 }}>
              <FormControl size="small" fullWidth><InputLabel>Recharge</InputLabel>
                <Select value={newFeature.rechargeOn} label="Recharge" onChange={(e) => setNewFeature({ ...newFeature, rechargeOn: e.target.value as RechargeOn })}>
                  <MenuItem value="">None</MenuItem><MenuItem value="short">Short Rest</MenuItem><MenuItem value="long">Long Rest</MenuItem><MenuItem value="dawn">Dawn</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}><TextField label="Description" value={newFeature.description} onChange={(e) => setNewFeature({ ...newFeature, description: e.target.value })} fullWidth size="small" multiline rows={2} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained" disabled={!newFeature.name}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
