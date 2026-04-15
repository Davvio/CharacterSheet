import {
  Box, Typography, Chip, List, ListItem, ListItemText,
  Checkbox, IconButton, TextField, Button, Select, MenuItem,
  FormControl, InputLabel, Dialog, DialogTitle, DialogContent, DialogActions, Grid,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useState, useCallback } from 'react';
import { useAppStore } from '../../store/store';
import { getSpellSaveDC, getSpellAttackBonus } from '../../utils/calculations';
import type { Spell, AbilityName } from '../../types/character';
import { generateId } from '../../utils/defaults';
import { useConfirmDelete } from '../../hooks/useConfirmDelete';

export default function SpellsSection() {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const useSpellSlot = useAppStore((s) => s.useSpellSlot);
  const togglePreparedSpell = useAppStore((s) => s.togglePreparedSpell);
  const addKnownSpell = useAppStore((s) => s.addKnownSpell);
  const removeKnownSpell = useAppStore((s) => s.removeKnownSpell);
  const addCantrip = useAppStore((s) => s.addCantrip);
  const removeCantrip = useAppStore((s) => s.removeCantrip);
  const setSpellcastingAbility = useAppStore((s) => s.setSpellcastingAbility);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newSpell, setNewSpell] = useState({ name: '', level: 0, school: '', description: '' });

  const handleDeleteSpell = useCallback((id: string) => {
    // Try cantrip first, then known spell
    removeCantrip(id);
    removeKnownSpell(id);
  }, [removeCantrip, removeKnownSpell]);
  const { requestDelete, ConfirmDialog } = useConfirmDelete(handleDeleteSpell);

  if (!character) return null;
  const { spells, abilityScores, identity } = character;
  const dc = getSpellSaveDC(abilityScores[spells.spellcastingAbility], identity.level);
  const attackBonus = getSpellAttackBonus(abilityScores[spells.spellcastingAbility], identity.level);

  const handleAddSpell = () => {
    const spell: Spell = { id: generateId(), name: newSpell.name, level: newSpell.level, school: newSpell.school, castingTime: '', range: '', duration: '', description: newSpell.description, source: '' };
    if (spell.level === 0) addCantrip(spell); else addKnownSpell(spell);
    setNewSpell({ name: '', level: 0, school: '', description: '' });
    setAddDialogOpen(false);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Casting Ability</InputLabel>
          <Select value={spells.spellcastingAbility} label="Casting Ability" onChange={(e) => setSpellcastingAbility(e.target.value as AbilityName)}>
            {(['int', 'wis', 'cha'] as AbilityName[]).map((ab) => (<MenuItem key={ab} value={ab}>{ab.toUpperCase()}</MenuItem>))}
          </Select>
        </FormControl>
        <Chip label={`Save DC: ${dc}`} />
        <Chip label={`Attack: +${attackBonus}`} />
      </Box>

      <Typography variant="subtitle2" sx={{ mb: 1 }}>Spell Slots</Typography>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        {spells.spellSlots.map((slot) => (
          <Chip key={slot.level} label={`Lv${slot.level}: ${slot.max - slot.used}/${slot.max}`} onClick={() => useSpellSlot(slot.level)} color={slot.used >= slot.max ? 'default' : 'primary'} variant={slot.used >= slot.max ? 'outlined' : 'filled'} />
        ))}
        {spells.spellSlots.length === 0 && <Typography variant="body2" color="text.secondary">No spell slots configured</Typography>}
      </Box>

      <Typography variant="subtitle2">Cantrips ({spells.cantrips.length})</Typography>
      <List dense disablePadding>
        {spells.cantrips.map((spell) => (
          <ListItem key={spell.id} disableGutters secondaryAction={<IconButton size="small" onClick={() => requestDelete(spell.id)}><DeleteIcon fontSize="small" /></IconButton>}>
            <ListItemText primary={spell.name} secondary={spell.school} />
          </ListItem>
        ))}
      </List>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, mt: 2 }}>
        <Typography variant="subtitle2">Known Spells ({spells.knownSpells.length})</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>Add</Button>
      </Box>
      <List dense disablePadding>
        {spells.knownSpells.map((spell) => (
          <ListItem key={spell.id} disableGutters secondaryAction={<IconButton size="small" onClick={() => requestDelete(spell.id)}><DeleteIcon fontSize="small" /></IconButton>}>
            <Checkbox size="small" checked={spells.preparedSpellIds.includes(spell.id)} onChange={() => togglePreparedSpell(spell.id)} title="Prepared" sx={{ p: 0.25, mr: 1 }} />
            <ListItemText primary={`${spell.name} (Lv${spell.level})`} secondary={spell.school} />
          </ListItem>
        ))}
      </List>

      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Spell</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 8 }}><TextField label="Name" value={newSpell.name} onChange={(e) => setNewSpell({ ...newSpell, name: e.target.value })} fullWidth size="small" /></Grid>
            <Grid size={{ xs: 4 }}><TextField label="Level" type="number" value={newSpell.level} onChange={(e) => setNewSpell({ ...newSpell, level: Number(e.target.value) })} fullWidth size="small" slotProps={{ htmlInput: { min: 0, max: 9 } }} /></Grid>
            <Grid size={{ xs: 12 }}><TextField label="School" value={newSpell.school} onChange={(e) => setNewSpell({ ...newSpell, school: e.target.value })} fullWidth size="small" /></Grid>
            <Grid size={{ xs: 12 }}><TextField label="Description" value={newSpell.description} onChange={(e) => setNewSpell({ ...newSpell, description: e.target.value })} fullWidth size="small" multiline rows={2} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddSpell} variant="contained" disabled={!newSpell.name}>Add</Button>
        </DialogActions>
      </Dialog>
      {ConfirmDialog}
    </Box>
  );
}
