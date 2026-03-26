import { Paper, Box, Typography, IconButton } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { Rnd } from 'react-rnd';
import type { ReactNode } from 'react';
import { useAppStore } from '../../store/store';
import type { PanelState } from '../../types/character';

interface FloatingPanelProps {
  panel: PanelState;
  title: string;
  children: ReactNode;
}

export default function FloatingPanel({ panel, title, children }: FloatingPanelProps) {
  const closePanel = useAppStore((s) => s.closePanel);
  const updatePanelPosition = useAppStore((s) => s.updatePanelPosition);
  const updatePanelSize = useAppStore((s) => s.updatePanelSize);

  return (
    <Rnd
      position={{ x: panel.x, y: panel.y }}
      size={{ width: panel.width, height: panel.height }}
      onDragStop={(_, d) => updatePanelPosition(panel.sectionId, d.x, d.y)}
      onResizeStop={(_, __, ref, ___, pos) => {
        updatePanelSize(panel.sectionId, ref.offsetWidth, ref.offsetHeight);
        updatePanelPosition(panel.sectionId, pos.x, pos.y);
      }}
      minWidth={300}
      minHeight={200}
      dragHandleClassName="panel-drag-handle"
      style={{ zIndex: 1300 }}
    >
      <Paper elevation={8} sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Box
          className="panel-drag-handle"
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            px: 2, py: 1, bgcolor: 'primary.main', color: 'primary.contrastText',
            cursor: 'grab', userSelect: 'none',
          }}
          onDoubleClick={() => closePanel(panel.sectionId)}
        >
          <Typography variant="subtitle2">{title}</Typography>
          <IconButton size="small" onClick={() => closePanel(panel.sectionId)} sx={{ color: 'inherit' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>{children}</Box>
      </Paper>
    </Rnd>
  );
}
