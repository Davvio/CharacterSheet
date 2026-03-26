import { Box, Typography, IconButton, Backdrop, Slide } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import type { ReactNode } from 'react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export default function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  return (
    <>
      <Backdrop open={open} onClick={onClose} sx={{ zIndex: 1200 }} />
      <Slide direction="up" in={open} mountOnEnter unmountOnExit>
        <Box
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            maxHeight: '80vh',
            bgcolor: 'background.paper',
            borderRadius: '20px 20px 0 0',
            boxShadow: '0 -12px 40px rgba(0,0,0,0.3)',
            zIndex: 1300,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 1, pb: 0.5 }}>
            <Box sx={{ width: 36, height: 4, bgcolor: 'divider', borderRadius: 2 }} />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, pb: 1 }}>
            <Typography variant="subtitle1" fontWeight={600} color="primary.main" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 12 }}>
              {title}
            </Typography>
            <IconButton size="small" onClick={onClose}><CloseIcon fontSize="small" /></IconButton>
          </Box>
          <Box sx={{ flex: 1, overflow: 'auto', px: 2, pb: 2 }}>
            {children}
          </Box>
        </Box>
      </Slide>
    </>
  );
}
