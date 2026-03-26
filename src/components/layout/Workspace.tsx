import { Box, Typography, Paper, IconButton } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { Rnd } from 'react-rnd';
import type { ReactNode } from 'react';

export interface WorkspacePanel {
  sectionId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface WorkspaceProps {
  panels: WorkspacePanel[];
  sectionContent: (sectionId: string) => ReactNode;
  onPanelMove: (sectionId: string, x: number, y: number) => void;
  onPanelResize: (sectionId: string, width: number, height: number, x: number, y: number) => void;
  onPanelClose: (sectionId: string) => void;
  onDrop: (sectionId: string, x: number, y: number) => void;
}

export default function Workspace({ panels, sectionContent, onPanelMove, onPanelResize, onPanelClose, onDrop }: WorkspaceProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const sectionId = e.dataTransfer.getData('sectionId');
    if (!sectionId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - 200;
    const y = e.clientY - rect.top - 20;
    onDrop(sectionId, Math.max(0, x), Math.max(0, y));
  };

  return (
    <Box
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      sx={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        minHeight: 0,
      }}
    >
      {panels.length === 0 && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0.15,
            pointerEvents: 'none',
          }}
        >
          <Typography variant="h5" sx={{ textAlign: 'center', maxWidth: 300 }}>
            Drag a section here from the bookmarks or click to open in sidebar
          </Typography>
        </Box>
      )}

      {panels.map((panel) => (
        <Rnd
          key={panel.sectionId}
          position={{ x: panel.x, y: panel.y }}
          size={{ width: panel.width, height: panel.height }}
          onDragStop={(_, d) => onPanelMove(panel.sectionId, d.x, d.y)}
          onResizeStop={(_, __, ref, ___, pos) => {
            onPanelResize(panel.sectionId, ref.offsetWidth, ref.offsetHeight, pos.x, pos.y);
          }}
          minWidth={280}
          minHeight={180}
          dragHandleClassName="workspace-panel-handle"
          bounds="parent"
          style={{ zIndex: 10 }}
        >
          <Paper
            elevation={4}
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Box
              className="workspace-panel-handle"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 1.5,
                py: 0.5,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                cursor: 'grab',
                userSelect: 'none',
                minHeight: 32,
              }}
            >
              <Typography variant="caption" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                {panel.title}
              </Typography>
              <IconButton size="small" onClick={() => onPanelClose(panel.sectionId)} sx={{ color: 'inherit', p: 0.25 }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
            <Box sx={{ flex: 1, overflow: 'auto', p: 1.5 }}>
              {sectionContent(panel.sectionId)}
            </Box>
          </Paper>
        </Rnd>
      ))}
    </Box>
  );
}
