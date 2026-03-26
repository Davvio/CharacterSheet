import { Box, Typography, IconButton, Slide } from '@mui/material';
import { Close as CloseIcon, OpenInNew as DetachIcon } from '@mui/icons-material';
import type { ReactNode } from 'react';

interface RightSidebarProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onDetach?: () => void;
  children: ReactNode;
}

export default function RightSidebar({ open, title, onClose, onDetach, children }: RightSidebarProps) {
  return (
    <Slide direction="left" in={open} mountOnEnter unmountOnExit>
      <Box
        sx={{
          width: { xs: '100%', sm: '40vw' },
          minWidth: 360,
          maxWidth: 600,
          maxWidth: '100vw',
          height: '100%',
          bgcolor: 'background.paper',
          borderLeft: 1,
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1,
            borderBottom: 1,
            borderColor: 'divider',
            bgcolor: 'action.hover',
          }}
        >
          <Typography variant="subtitle1" fontWeight={600} color="primary.main" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 12 }}>
            {title}
          </Typography>
          <Box>
            {onDetach && (
              <IconButton size="small" onClick={onDetach} title="Detach to workspace">
                <DetachIcon fontSize="small" />
              </IconButton>
            )}
            <IconButton size="small" onClick={onClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {children}
        </Box>
      </Box>
    </Slide>
  );
}
