import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box, TextField, Alert } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { useAppStore } from '../../store/store';
import { compressCharacter, canFitInUrl, buildShareUrl } from '../../utils/sharing';
import { downloadCharacterFile } from '../../utils/fileIO';

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ShareDialog({ open, onClose }: ShareDialogProps) {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });

  if (!character) return null;

  const compressed = compressCharacter(character);
  const fitsInUrl = canFitInUrl(compressed);
  const shareUrl = fitsInUrl ? buildShareUrl(window.location.origin, compressed) : null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Share {character.identity.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Button variant="contained" onClick={() => downloadCharacterFile(character)} fullWidth>Download .dnd.json</Button>
        </Box>
        {fitsInUrl && shareUrl ? (
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Share Link</Typography>
            <TextField value={shareUrl} fullWidth size="small" slotProps={{ input: { readOnly: true } }} sx={{ mb: 1 }} />
            <Button variant="outlined" onClick={() => navigator.clipboard.writeText(shareUrl)} fullWidth sx={{ mb: 2 }}>Copy Link</Button>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}><QRCodeSVG value={shareUrl} size={200} /></Box>
          </Box>
        ) : (
          <Box>
            <Alert severity="info" sx={{ mb: 2 }}>Character data is too large for a URL link.</Alert>
            <Button variant="outlined" onClick={() => navigator.clipboard.writeText(JSON.stringify(character, null, 2))} fullWidth>Copy JSON to Clipboard</Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  );
}
