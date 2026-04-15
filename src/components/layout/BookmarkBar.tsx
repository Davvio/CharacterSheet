import { Box, IconButton, Tooltip } from '@mui/material';
import {
  Person as IdentityIcon,
  Casino as AbilitiesIcon,
  Shield as CombatIcon,
  AutoFixHigh as SpellsIcon,
  Backpack as InventoryIcon,
  Star as FeaturesIcon,
  Notes as NotesIcon,
  MenuBook as CompendiumIcon,
} from '@mui/icons-material';
import type { ReactElement } from 'react';

export interface SectionDef {
  id: string;
  label: string;
  icon: ReactElement;
}

export const SECTIONS: SectionDef[] = [
  { id: 'identity', label: 'Identity', icon: <IdentityIcon /> },
  { id: 'abilities', label: 'Stats & Skills', icon: <AbilitiesIcon /> },
  { id: 'combat', label: 'Combat', icon: <CombatIcon /> },
  { id: 'spells', label: 'Spells', icon: <SpellsIcon /> },
  { id: 'inventory', label: 'Inventory', icon: <InventoryIcon /> },
  { id: 'features', label: 'Features', icon: <FeaturesIcon /> },
  { id: 'notes', label: 'Notes', icon: <NotesIcon /> },
  { id: 'compendium', label: 'Compendium', icon: <CompendiumIcon /> },
];

interface BookmarkBarProps {
  activeSectionId: string | null;
  onSectionClick: (sectionId: string) => void;
  onDragStart?: (sectionId: string) => void;
}

export default function BookmarkBar({ activeSectionId, onSectionClick, onDragStart }: BookmarkBarProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        py: 1,
        px: 0.5,
        bgcolor: 'background.paper',
        borderLeft: 1,
        borderColor: 'divider',
        alignItems: 'center',
        width: 48,
        flexShrink: 0,
      }}
    >
      {SECTIONS.map((section) => (
        <Tooltip key={section.id} title={section.label} placement="left" arrow>
          <IconButton
            onClick={() => onSectionClick(section.id)}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('sectionId', section.id);
              onDragStart?.(section.id);
            }}
            sx={{
              width: 38,
              height: 38,
              borderRadius: 1,
              color: activeSectionId === section.id ? 'primary.contrastText' : 'text.secondary',
              bgcolor: activeSectionId === section.id ? 'primary.main' : 'transparent',
              '&:hover': {
                bgcolor: activeSectionId === section.id ? 'primary.dark' : 'action.hover',
              },
              cursor: 'grab',
              transition: '0.15s',
            }}
          >
            {section.icon}
          </IconButton>
        </Tooltip>
      ))}
    </Box>
  );
}
