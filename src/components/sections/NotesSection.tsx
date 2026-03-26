import { Box, Button, TextField, IconButton, Typography, Paper } from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useAppStore } from '../../store/store';

export default function NotesSection() {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const addNote = useAppStore((s) => s.addNote);
  const removeNote = useAppStore((s) => s.removeNote);
  const updateNote = useAppStore((s) => s.updateNote);

  if (!character) return null;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button size="small" startIcon={<AddIcon />} onClick={() => addNote()}>Add Note</Button>
      </Box>
      {character.notes.map((note) => (
        <Paper key={note.id} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <TextField value={note.title} onChange={(e) => updateNote(note.id, { title: e.target.value })} size="small" variant="standard" fullWidth placeholder="Note title" slotProps={{ htmlInput: { style: { fontWeight: 600 } } }} />
            <IconButton size="small" onClick={() => removeNote(note.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
          </Box>
          <TextField value={note.content} onChange={(e) => updateNote(note.id, { content: e.target.value })} size="small" fullWidth multiline minRows={2} placeholder="Write your notes here..." />
        </Paper>
      ))}
      {character.notes.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 2 }}>No notes yet</Typography>}
    </Box>
  );
}
