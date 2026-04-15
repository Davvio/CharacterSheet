import { useState } from 'react';
import {
  Grid, TextField, Box, Typography, Collapse, IconButton, Button, Divider,
} from '@mui/material';
import {
  ExpandMore as ExpandIcon, Add as AddIcon, Delete as DeleteIcon,
} from '@mui/icons-material';
import { useAppStore } from '../../store/store';
import { generateId } from '../../utils/defaults';
import { useConfirmDelete } from '../../hooks/useConfirmDelete';

export default function IdentitySection() {
  const character = useAppStore((s) => {
    const id = s.activeCharacterId;
    return id ? s.characters[id] : null;
  });
  const updateIdentity = useAppStore((s) => s.updateIdentity);
  const updatePersonality = useAppStore((s) => s.updatePersonality);
  const addBackstorySection = useAppStore((s) => s.addBackstorySection);
  const removeBackstorySection = useAppStore((s) => s.removeBackstorySection);
  const updateBackstorySection = useAppStore((s) => s.updateBackstorySection);

  const { requestDelete, ConfirmDialog } = useConfirmDelete(removeBackstorySection);
  const [bioOpen, setBioOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  if (!character) return null;
  const { identity } = character;
  const personality = identity.personality || { traits: '', ideal: '', bond: '', flaw: '' };
  const backstory = identity.backstory || [];
  const hasPersonality = personality.traits || personality.ideal || personality.bond || personality.flaw;
  const hasBio = identity.appearance || hasPersonality || backstory.length > 0;

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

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
      </Grid>

      {/* Bio section: Appearance + Personality + Backstory — all collapsible */}
      <Divider sx={{ my: 2 }} />
      <Box
        sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: 0.5 }}
        onClick={() => setBioOpen(!bioOpen)}
      >
        <IconButton size="small" sx={{ transform: bioOpen ? 'rotate(180deg)' : 'rotate(0)', transition: '0.2s', p: 0.25 }}>
          <ExpandIcon fontSize="small" />
        </IconButton>
        <Typography variant="subtitle2" sx={{ fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary' }}>
          Character Bio {hasBio ? '' : '(empty)'}
        </Typography>
      </Box>
      <Collapse in={bioOpen}>
        <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Appearance */}
          <TextField
            label="Appearance"
            value={identity.appearance}
            onChange={(e) => updateIdentity({ appearance: e.target.value })}
            fullWidth size="small" multiline minRows={2} maxRows={5}
          />

          {/* Personality */}
          <Box>
            <Typography variant="caption" sx={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', mb: 0.5, display: 'block' }}>
              Personality
            </Typography>
            <Grid container spacing={1.5}>
              {(['traits', 'ideal', 'bond', 'flaw'] as const).map((field) => (
                <Grid key={field} size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label={field.charAt(0).toUpperCase() + field.slice(1)}
                    value={personality[field]}
                    onChange={(e) => updatePersonality({ [field]: e.target.value })}
                    fullWidth size="small" multiline minRows={2} maxRows={5}
                  />
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Backstory */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', flex: 1 }}>
                Backstory {backstory.length > 0 ? `(${backstory.length})` : ''}
              </Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={() => {
                addBackstorySection({ id: generateId(), title: '', content: '' });
              }} sx={{ fontSize: 11 }}>Add Section</Button>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {backstory.map((section) => {
                const isExpanded = expandedSections.has(section.id);
                return (
                  <Box key={section.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.5, bgcolor: 'action.hover', cursor: 'pointer' }}
                      onClick={() => toggleSection(section.id)}
                    >
                      <IconButton size="small" sx={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', transition: '0.2s', p: 0.25 }}>
                        <ExpandIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                      <Typography variant="body2" sx={{ flex: 1, fontWeight: 600, fontSize: 13 }}>
                        {section.title || 'Untitled Section'}
                      </Typography>
                      <IconButton size="small" onClick={(e) => requestDelete(section.id, e)} sx={{ p: 0.25 }}>
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Box>
                    <Collapse in={isExpanded}>
                      <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <TextField
                          label="Title" size="small" fullWidth
                          value={section.title}
                          onChange={(e) => updateBackstorySection(section.id, { title: e.target.value })}
                        />
                        <TextField
                          label="Content" size="small" fullWidth multiline minRows={3} maxRows={12}
                          value={section.content}
                          onChange={(e) => updateBackstorySection(section.id, { content: e.target.value })}
                        />
                      </Box>
                    </Collapse>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Box>
      </Collapse>
      {ConfirmDialog}
    </Box>
  );
}
