import {
  Box, Typography, List, ListItem, ListItemText, IconButton,
  Checkbox, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Select, MenuItem, FormControl, InputLabel, Grid,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';
import { getCarryingCapacity, getTotalWeight } from '../../utils/calculations';
import type { ItemType } from '../../types/character';
import { generateId } from '../../utils/defaults';
import { useConfirmDelete } from '../../hooks/useConfirmDelete';

export default function InventorySection() {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const addItem = useAppStore((s) => s.addItem);
  const removeItem = useAppStore((s) => s.removeItem);
  const toggleEquipped = useAppStore((s) => s.toggleEquipped);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', quantity: 1, weight: 0, type: 'gear' as ItemType, description: '' });

  const setCurrency = useAppStore((s) => s.setCurrency);
  const { requestDelete, ConfirmDialog } = useConfirmDelete(removeItem);

  if (!character) return null;
  const { inventory, abilityScores, currency } = character;
  const { gp = 0, sp = 0, cp = 0 } = currency || {};
  const totalWeight = getTotalWeight(inventory);
  const capacity = getCarryingCapacity(abilityScores.str);

  const handleAdd = () => {
    addItem({ id: generateId(), name: newItem.name, quantity: newItem.quantity, weight: newItem.weight, equipped: false, description: newItem.description, type: newItem.type });
    setNewItem({ name: '', quantity: 1, weight: 0, type: 'gear', description: '' });
    setAddDialogOpen(false);
  };

  return (
    <Box>
      {/* Currency row */}
      <Box sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
        {([['GP', 'gp', gp, '#d4a017'], ['SP', 'sp', sp, '#a0a0a0'], ['CP', 'cp', cp, '#b87333']] as const).map(([label, key, val, color]) => (
          <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: 'action.hover', borderRadius: 1, px: 1, py: 0.25 }}>
            <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 700, color, letterSpacing: 1 }}>{label}</Typography>
            <input
              type="number"
              value={val}
              onChange={(e) => setCurrency({ [key]: Math.max(0, Number(e.target.value) || 0) })}
              min={0}
              style={{ width: 44, border: 'none', background: 'transparent', color: 'inherit', fontFamily: 'inherit', fontSize: 14, fontWeight: 600, textAlign: 'center', outline: 'none' }}
            />
          </Box>
        ))}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">Weight: {totalWeight.toFixed(1)} / {capacity} lb</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>Add</Button>
      </Box>
      <List dense disablePadding>
        {inventory.map((item) => (
          <ListItem key={item.id} disableGutters secondaryAction={<IconButton size="small" onClick={() => requestDelete(item.id)}><DeleteIcon fontSize="small" /></IconButton>}>
            {['weapon', 'armor', 'shield'].includes(item.type) && (
              <Checkbox size="small" checked={item.equipped} onChange={() => toggleEquipped(item.id)} title="Equipped" sx={{ p: 0.25, mr: 1 }} />
            )}
            <ListItemText primary={`${item.name}${item.quantity > 1 ? ` (x${item.quantity})` : ''}`} secondary={`${item.weight} lb — ${item.type}`} />
          </ListItem>
        ))}
      </List>
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Item</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 8 }}><TextField label="Name" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} fullWidth size="small" /></Grid>
            <Grid size={{ xs: 4 }}>
              <FormControl size="small" fullWidth><InputLabel>Type</InputLabel>
                <Select value={newItem.type} label="Type" onChange={(e) => setNewItem({ ...newItem, type: e.target.value as ItemType })}>
                  {(['weapon', 'armor', 'shield', 'gear', 'consumable', 'other'] as ItemType[]).map((t) => (<MenuItem key={t} value={t}>{t}</MenuItem>))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6 }}><TextField label="Quantity" type="number" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })} fullWidth size="small" slotProps={{ htmlInput: { min: 1 } }} /></Grid>
            <Grid size={{ xs: 6 }}><TextField label="Weight (lb)" type="number" value={newItem.weight} onChange={(e) => setNewItem({ ...newItem, weight: Number(e.target.value) })} fullWidth size="small" slotProps={{ htmlInput: { min: 0, step: 0.1 } }} /></Grid>
            <Grid size={{ xs: 12 }}><TextField label="Description" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} fullWidth size="small" multiline rows={2} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained" disabled={!newItem.name}>Add</Button>
        </DialogActions>
      </Dialog>
      {ConfirmDialog}
    </Box>
  );
}
