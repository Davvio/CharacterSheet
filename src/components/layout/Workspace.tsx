import { Box, Typography, Paper, IconButton } from '@mui/material';
import { Close as CloseIcon, PushPin as PinIcon, PushPinOutlined as UnpinIcon } from '@mui/icons-material';
import { Rnd } from 'react-rnd';
import type { ReactNode } from 'react';

export interface WorkspacePanel {
  sectionId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pinned: boolean;
}

interface WorkspaceProps {
  panels: WorkspacePanel[];
  sectionContent: (sectionId: string) => ReactNode;
  onPanelMove: (sectionId: string, x: number, y: number) => void;
  onPanelResize: (sectionId: string, width: number, height: number, x: number, y: number) => void;
  onPanelClose: (sectionId: string) => void;
  onPanelTogglePin: (sectionId: string) => void;
  onDrop: (sectionId: string, x: number, y: number) => void;
}

export default function Workspace({ panels, sectionContent, onPanelMove, onPanelResize, onPanelClose, onPanelTogglePin, onDrop }: WorkspaceProps) {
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
      sx={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0 }}
    >
      {panels.length === 0 && (
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.12, pointerEvents: 'none' }}>
          <Typography variant="h6" sx={{ textAlign: 'center', maxWidth: 280 }}>
            Drag sections from bookmarks or click to open sidebar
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
          minHeight={150}
          dragHandleClassName="workspace-panel-handle"
          bounds="parent"
          disableDragging={panel.pinned}
          enableResizing={!panel.pinned}
          style={{ zIndex: panel.pinned ? 5 : 10 }}
        >
          <Paper
            elevation={panel.pinned ? 1 : 4}
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              border: 1,
              borderColor: panel.pinned ? 'primary.main' : 'divider',
              opacity: panel.pinned ? 1 : undefined,
            }}
          >
            <Box
              className="workspace-panel-handle"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 1.5,
                py: 0.25,
                bgcolor: panel.pinned ? 'primary.main' : 'action.hover',
                color: panel.pinned ? 'primary.contrastText' : 'text.primary',
                cursor: panel.pinned ? 'default' : 'grab',
                userSelect: 'none',
                minHeight: 28,
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Typography variant="caption" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 11 }}>
                {panel.title}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0 }}>
                <IconButton
                  size="small"
                  onClick={() => onPanelTogglePin(panel.sectionId)}
                  title={panel.pinned ? 'Unpin' : 'Pin in place'}
                  sx={{ color: 'inherit', p: 0.25 }}
                >
                  {panel.pinned ? <PinIcon sx={{ fontSize: 14 }} /> : <UnpinIcon sx={{ fontSize: 14 }} />}
                </IconButton>
                <IconButton size="small" onClick={() => onPanelClose(panel.sectionId)} sx={{ color: 'inherit', p: 0.25 }}>
                  <CloseIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Box>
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
