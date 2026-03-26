import { Box, IconButton } from '@mui/material';
import {
  Shield as CombatIcon,
  BarChart as StatsIcon,
  AutoFixHigh as SpellsIcon,
  Backpack as GearIcon,
  Star as FeaturesIcon,
  Notes as NotesIcon,
  Person as IdentityIcon,
  Checklist as SkillsIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useAppStore } from '../../store/store';
import { keyframes } from '@mui/system';
import type { ReactElement } from 'react';

const slideIn = keyframes`
  from { transform: translateX(50px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const SECTION_ICONS: Record<string, ReactElement> = {
  identity: <IdentityIcon fontSize="small" />,
  abilities: <StatsIcon fontSize="small" />,
  skills: <SkillsIcon fontSize="small" />,
  combat: <CombatIcon fontSize="small" />,
  spells: <SpellsIcon fontSize="small" />,
  inventory: <GearIcon fontSize="small" />,
  features: <FeaturesIcon fontSize="small" />,
  notes: <NotesIcon fontSize="small" />,
};

interface RecentSectionsProps {
  onOpen: (sectionId: string) => void;
}

export default function RecentSections({ onOpen }: RecentSectionsProps) {
  const recentSections = useAppStore((s) => s.recentSections);
  const removeRecentSection = useAppStore((s) => s.removeRecentSection);

  if (recentSections.length === 0) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        right: 8,
        top: '50%',
        transform: 'translateY(-50%)',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        zIndex: 1100,
      }}
    >
      {recentSections.map((sectionId, i) => (
        <Box
          key={sectionId}
          sx={{
            position: 'relative',
            animation: `${slideIn} 0.3s ease-out ${i * 0.05}s both`,
          }}
        >
          <IconButton
            onClick={() => onOpen(sectionId)}
            sx={{
              width: 40,
              height: 40,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'primary.main',
              borderRadius: 1.5,
              boxShadow: 3,
              color: 'primary.main',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            {SECTION_ICONS[sectionId] ?? <StatsIcon fontSize="small" />}
          </IconButton>
          <IconButton
            onClick={() => removeRecentSection(sectionId)}
            size="small"
            sx={{
              position: 'absolute',
              top: -6,
              right: -6,
              width: 16,
              height: 16,
              bgcolor: 'background.default',
              border: 1,
              borderColor: 'divider',
              '& .MuiSvgIcon-root': { fontSize: 10 },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      ))}
    </Box>
  );
}
