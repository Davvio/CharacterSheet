import { useRef } from 'react';
import { Box, Typography, Button, Card, CardContent, CardActionArea, Grid, Chip } from '@mui/material';
import { Download as DownloadIcon, Upload as UploadIcon, Check as CheckIcon } from '@mui/icons-material';
import { useAppStore } from '../store/store';
import { useThemeSwitch } from '../theme/ThemeContext';
import { THEME_LIST } from '../theme/themes';

export default function SettingsPage() {
  const characters = useAppStore((s) => s.characters);
  const importCharacter = useAppStore((s) => s.importCharacter);
  const { themeId, setThemeId } = useThemeSwitch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportAll = () => {
    const data = { version: '1.0', exportedAt: new Date().toISOString(), characters: Object.values(characters) };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `all-characters-${new Date().toISOString().slice(0, 10)}.dnd.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportAll = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      const chars = data.characters || (data.character ? [data.character] : []);
      for (const char of chars) importCharacter(char);
    } catch {}
    e.target.value = '';
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Settings</Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Theme</Typography>
          <Grid container spacing={1}>
            {THEME_LIST.map((t) => (
              <Grid key={t.id} size={{ xs: 6 }}>
                <Card variant="outlined" sx={{ border: themeId === t.id ? 2 : 1, borderColor: themeId === t.id ? 'primary.main' : 'divider' }}>
                  <CardActionArea onClick={() => setThemeId(t.id)} sx={{ p: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2">{t.name}</Typography>
                      {themeId === t.id && <CheckIcon fontSize="small" color="primary" />}
                    </Box>
                    <Typography variant="caption" color="text.secondary">{t.description}</Typography>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Data Management</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportAll}>Export All</Button>
            <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileInputRef.current?.click()}>Import</Button>
            <input ref={fileInputRef} type="file" accept=".json,.dnd.json" hidden onChange={handleImportAll} />
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {Object.keys(characters).length} character(s) stored locally
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
