import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Card, CardContent, Button, Alert, CircularProgress } from '@mui/material';
import { decompressCharacter } from '../utils/sharing';
import { useAppStore } from '../store/store';
import { generateId } from '../utils/defaults';
import type { Character } from '../types/character';

export default function ImportPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const importCharacter = useAppStore((s) => s.importCharacter);
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);

  const data = searchParams.get('data');

  useEffect(() => {
    if (!data) { setError('No character data in URL'); return; }
    const result = decompressCharacter(data);
    if (result) setCharacter(result); else setError('Failed to decode character data.');
  }, [data]);

  const handleImport = () => {
    if (!character) return;
    const newChar = { ...character, id: generateId() };
    importCharacter(newChar);
    navigate(`/character/${newChar.id}`);
  };

  if (error) return (
    <Box sx={{ textAlign: 'center', mt: 4 }}>
      <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
      <Button variant="contained" onClick={() => navigate('/')}>Go to Characters</Button>
    </Box>
  );

  if (!character) return <Box sx={{ textAlign: 'center', mt: 4 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Import Character</Typography>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6">{character.identity.name}</Typography>
          <Typography color="text.secondary">Level {character.identity.level} {character.identity.species} {character.identity.class}</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>HP: {character.combat.currentHp}/{character.combat.maxHp}</Typography>
        </CardContent>
      </Card>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button variant="contained" onClick={handleImport} fullWidth>Import</Button>
        <Button variant="outlined" onClick={() => navigate('/')} fullWidth>Cancel</Button>
      </Box>
    </Box>
  );
}
