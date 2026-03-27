import { useRef, useState } from 'react';
import {
  Box, Button, Card, CardContent, CardActions, Typography,
  Grid, IconButton, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions,
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, ContentCopy as CopyIcon,
  Upload as UploadIcon, Settings as SettingsIcon, Download as DownloadIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/store';
import { readCharacterFile, downloadCharacterFile } from '../utils/fileIO';
import { generateId } from '../utils/defaults';

export default function CharacterListPage() {
  const navigate = useNavigate();
  const characters = useAppStore((s) => s.characters);
  const createCharacter = useAppStore((s) => s.createCharacter);
  const deleteCharacter = useAppStore((s) => s.deleteCharacter);
  const duplicateCharacter = useAppStore((s) => s.duplicateCharacter);
  const setActiveCharacter = useAppStore((s) => s.setActiveCharacter);
  const importCharacter = useAppStore((s) => s.importCharacter);

  const [deleteDialogId, setDeleteDialogId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const characterList = Object.values(characters);

  const handleCreate = () => {
    const id = createCharacter();
    navigate(`/character/${id}`);
  };

  const handleOpen = (id: string) => {
    setActiveCharacter(id);
    navigate(`/character/${id}`);
  };

  const handleDelete = () => {
    if (deleteDialogId) {
      deleteCharacter(deleteDialogId);
      setDeleteDialogId(null);
    }
  };

  const handleDuplicate = (id: string) => {
    const newId = duplicateCharacter(id);
    navigate(`/character/${newId}`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await readCharacterFile(file);
    if (result.valid) {
      const char = { ...result.character, id: generateId() };
      importCharacter(char);
      navigate(`/character/${char.id}`);
    }
    e.target.value = '';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">My Characters</Typography>
        <IconButton onClick={() => navigate('/settings')} title="Settings">
          <SettingsIcon />
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
          New Character
        </Button>
        <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileInputRef.current?.click()}>
          Import File
        </Button>
        <input ref={fileInputRef} type="file" accept=".json,.dnd.json" hidden onChange={handleImportFile} />
      </Box>

      {characterList.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
          No characters yet. Create one to get started!
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {characterList.map((char) => (
            <Grid key={char.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }} onClick={() => handleOpen(char.id)}>
                <CardContent>
                  <Typography variant="h6">{char.identity.name}</Typography>
                  <Typography color="text.secondary">
                    Level {char.identity.level} {char.identity.species} {char.identity.class}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    HP: {char.combat.currentHp}/{char.combat.maxHp}
                  </Typography>
                </CardContent>
                <CardActions onClick={(e) => e.stopPropagation()}>
                  <IconButton size="small" onClick={() => downloadCharacterFile(char)} title="Export JSON">
                    <DownloadIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDuplicate(char.id)} title="Duplicate">
                    <CopyIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={() => setDeleteDialogId(char.id)} title="Delete" color="error">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={deleteDialogId !== null} onClose={() => setDeleteDialogId(null)}>
        <DialogTitle>Delete Character</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure? This cannot be undone.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogId(null)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
