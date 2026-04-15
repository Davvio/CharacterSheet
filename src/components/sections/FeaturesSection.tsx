import {
  Box, Typography, IconButton, Checkbox, Chip, Collapse,
  Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, Select, MenuItem, FormControl, InputLabel, Grid,
} from '@mui/material';
import {
  Add as AddIcon, Edit as EditIcon, ExpandMore as ExpandIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useState } from 'react';
import { useAppStore } from '../../store/store';
import type { Feature, FeatureSource, RechargeOn } from '../../types/character';
import { generateId } from '../../utils/defaults';

export default function FeaturesSection() {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const addFeature = useAppStore((s) => s.addFeature);
  const removeFeature = useAppStore((s) => s.removeFeature);
  const updateFeature = useAppStore((s) => s.updateFeature);
  const useFeature = useAppStore((s) => s.useFeature);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [newFeature, setNewFeature] = useState({ name: '', source: 'class' as FeatureSource, description: '', usesMax: '', rechargeOn: '' as RechargeOn | '' });

  if (!character) return null;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleToggleUse = (f: Feature, idx: number) => {
    if (f.usesRemaining === null || f.usesMax === null) return;
    const usedCount = f.usesMax - f.usesRemaining;
    if (idx < usedCount) {
      // Un-use: restore one use
      updateFeature(f.id, { usesRemaining: f.usesRemaining + 1 });
    } else {
      // Use one
      useFeature(f.id);
    }
  };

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

  const handleDeleteConfirm = () => {
    if (deleteConfirmId) {
      removeFeature(deleteConfirmId);
      setDeleteConfirmId(null);
      setEditingId(null);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button size="small" startIcon={<AddIcon />} onClick={() => setAddDialogOpen(true)}>Add</Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {character.features.map((f) => {
          const isExpanded = expandedIds.has(f.id);
          const isEditing = editingId === f.id;

          return (
            <Box key={f.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
              {/* Header row — always visible */}
              <Box
                sx={{
                  display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.5,
                  cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' }, transition: '0.1s',
                }}
                onClick={() => toggleExpand(f.id)}
              >
                <IconButton size="small" sx={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', transition: '0.2s', p: 0.25 }}>
                  <ExpandIcon sx={{ fontSize: 16 }} />
                </IconButton>
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 13, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {f.name}
                </Typography>
                <Chip label={f.source} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
                {f.rechargeOn && <Chip label={f.rechargeOn} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}

                {/* Uses checkboxes inline */}
                {f.usesMax !== null && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0, ml: 0.5 }} onClick={(e) => e.stopPropagation()}>
                    {Array.from({ length: f.usesMax }).map((_, i) => {
                      const usedCount = f.usesMax! - (f.usesRemaining ?? 0);
                      return (
                        <Checkbox
                          key={i}
                          size="small"
                          checked={i < usedCount}
                          onChange={() => handleToggleUse(f, i)}
                          sx={{ p: 0.125, '& .MuiSvgIcon-root': { fontSize: 16 } }}
                          title={i < usedCount ? 'Restore use' : 'Use'}
                        />
                      );
                    })}
                  </Box>
                )}

                <IconButton size="small" onClick={(e) => { e.stopPropagation(); setEditingId(isEditing ? null : f.id); if (!isExpanded) toggleExpand(f.id); }} sx={{ p: 0.25 }}>
                  <EditIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>

              {/* Expanded content */}
              <Collapse in={isExpanded}>
                <Box sx={{ px: 1.5, pb: 1.5, pt: 0.5 }}>
                  {isEditing ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <TextField label="Name" size="small" fullWidth value={f.name} onChange={(e) => updateFeature(f.id, { name: e.target.value })} />
                      <Grid container spacing={1}>
                        <Grid size={{ xs: 6 }}>
                          <FormControl size="small" fullWidth><InputLabel>Source</InputLabel>
                            <Select value={f.source} label="Source" onChange={(e) => updateFeature(f.id, { source: e.target.value as FeatureSource })}>
                              {(['class', 'species', 'feat', 'background', 'other'] as FeatureSource[]).map((s) => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid size={{ xs: 3 }}>
                          <TextField label="Max Uses" size="small" fullWidth type="number"
                            value={f.usesMax ?? ''} onChange={(e) => {
                              const v = e.target.value ? Number(e.target.value) : null;
                              updateFeature(f.id, { usesMax: v, usesRemaining: v });
                            }} slotProps={{ htmlInput: { min: 0 } }} />
                        </Grid>
                        <Grid size={{ xs: 3 }}>
                          <FormControl size="small" fullWidth><InputLabel>Recharge</InputLabel>
                            <Select value={f.rechargeOn || ''} label="Recharge" onChange={(e) => updateFeature(f.id, { rechargeOn: (e.target.value || null) as RechargeOn })}>
                              <MenuItem value="">None</MenuItem><MenuItem value="short">Short</MenuItem><MenuItem value="long">Long</MenuItem><MenuItem value="dawn">Dawn</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                      </Grid>
                      <TextField label="Description" size="small" fullWidth multiline minRows={2} maxRows={6} value={f.description} onChange={(e) => updateFeature(f.id, { description: e.target.value })} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => setDeleteConfirmId(f.id)}>Delete</Button>
                        <Button size="small" variant="outlined" onClick={() => setEditingId(null)}>Done</Button>
                      </Box>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                      {f.description || 'No description'}
                    </Typography>
                  )}
                </Box>
              </Collapse>
            </Box>
          );
        })}
      </Box>

      {/* Add dialog */}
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

      {/* Delete confirmation */}
      <Dialog open={deleteConfirmId !== null} onClose={() => setDeleteConfirmId(null)}>
        <DialogTitle>Delete Feature</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this feature?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
