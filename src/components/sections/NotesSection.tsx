import { useState } from 'react';
import { Box, Button, TextField, IconButton, Typography, Collapse } from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon, ExpandMore as ExpandIcon } from '@mui/icons-material';
import { useAppStore } from '../../store/store';
import { useConfirmDelete } from '../../hooks/useConfirmDelete';

export default function NotesSection() {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const addNote = useAppStore((s) => s.addNote);
  const removeNote = useAppStore((s) => s.removeNote);
  const updateNote = useAppStore((s) => s.updateNote);
  const { requestDelete, ConfirmDialog } = useConfirmDelete(removeNote);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  if (!character) return null;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Typography variant="caption" sx={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary', flex: 1 }}>
          Notes {character.notes.length > 0 ? `(${character.notes.length})` : ''}
        </Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={() => {
          const id = addNote();
          if (id) setExpandedIds((prev) => new Set(prev).add(id));
        }} sx={{ fontSize: 11 }}>Add Note</Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {character.notes.map((note) => {
          const isExpanded = expandedIds.has(note.id);
          return (
            <Box key={note.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.5, bgcolor: 'action.hover', cursor: 'pointer' }}
                onClick={() => toggleExpand(note.id)}
              >
                <IconButton size="small" sx={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', transition: '0.2s', p: 0.25 }}>
                  <ExpandIcon sx={{ fontSize: 16 }} />
                </IconButton>
                <Typography variant="body2" sx={{ flex: 1, fontWeight: 600, fontSize: 13 }}>
                  {note.title || 'Untitled Note'}
                </Typography>
                <IconButton size="small" onClick={(e) => requestDelete(note.id, e)} sx={{ p: 0.25 }}>
                  <DeleteIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
              <Collapse in={isExpanded}>
                <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <TextField
                    label="Title" size="small" fullWidth
                    value={note.title}
                    onChange={(e) => updateNote(note.id, { title: e.target.value })}
                  />
                  <TextField
                    label="Content" size="small" fullWidth multiline minRows={3} maxRows={12}
                    value={note.content}
                    onChange={(e) => updateNote(note.id, { content: e.target.value })}
                  />
                </Box>
              </Collapse>
            </Box>
          );
        })}
      </Box>

      {character.notes.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 2 }}>No notes yet</Typography>
      )}
      {ConfirmDialog}
    </Box>
  );
}
