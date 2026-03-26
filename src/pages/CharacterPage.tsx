import { useEffect, useState, useCallback, type ReactNode } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useAppStore } from '../store/store';
import CharacterTopBar from '../components/layout/CharacterTopBar';
import BookmarkBar, { SECTIONS } from '../components/layout/BookmarkBar';
import RightSidebar from '../components/layout/RightSidebar';
import Workspace, { type WorkspacePanel } from '../components/layout/Workspace';
import IdentitySection from '../components/sections/IdentitySection';
import AbilityScoresSection from '../components/sections/AbilityScoresSection';
import CombatSection from '../components/sections/CombatSection';
import SkillsSection from '../components/sections/SkillsSection';
import SpellsSection from '../components/sections/SpellsSection';
import InventorySection from '../components/sections/InventorySection';
import FeaturesSection from '../components/sections/FeaturesSection';
import NotesSection from '../components/sections/NotesSection';
import RestDialog from '../components/shared/RestDialog';
import ShareDialog from '../components/sharing/ShareDialog';

const sectionContentMap: Record<string, ReactNode> = {
  identity: <IdentitySection />,
  abilities: <AbilityScoresSection />,
  skills: <SkillsSection />,
  combat: <CombatSection />,
  spells: <SpellsSection />,
  inventory: <InventorySection />,
  features: <FeaturesSection />,
  notes: <NotesSection />,
};

function getSectionTitle(sectionId: string): string {
  return SECTIONS.find((s) => s.id === sectionId)?.label ?? sectionId;
}

export default function CharacterPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const characters = useAppStore((s) => s.characters);
  const setActiveCharacter = useAppStore((s) => s.setActiveCharacter);

  const [sidebarSection, setSidebarSection] = useState<string | null>(null);
  const [workspacePanels, setWorkspacePanels] = useState<WorkspacePanel[]>([]);
  const [restType, setRestType] = useState<'short' | 'long' | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (id && characters[id]) {
      setActiveCharacter(id);
    } else if (id && !characters[id]) {
      navigate('/');
    }
  }, [id, characters, setActiveCharacter, navigate]);

  const handleSectionClick = useCallback((sectionId: string) => {
    if (sidebarSection === sectionId) {
      setSidebarSection(null);
    } else {
      setSidebarSection(sectionId);
    }
  }, [sidebarSection]);

  const handleDetachToWorkspace = useCallback(() => {
    if (!sidebarSection) return;
    const existing = workspacePanels.find((p) => p.sectionId === sidebarSection);
    if (!existing) {
      const offset = workspacePanels.length * 30;
      setWorkspacePanels((prev) => [...prev, {
        sectionId: sidebarSection,
        title: getSectionTitle(sidebarSection),
        x: 20 + offset,
        y: 20 + offset,
        width: 400,
        height: 450,
      }]);
    }
    setSidebarSection(null);
  }, [sidebarSection, workspacePanels]);

  const handleDropToWorkspace = useCallback((sectionId: string, x: number, y: number) => {
    const existing = workspacePanels.find((p) => p.sectionId === sectionId);
    if (existing) {
      setWorkspacePanels((prev) => prev.map((p) => p.sectionId === sectionId ? { ...p, x, y } : p));
    } else {
      setWorkspacePanels((prev) => [...prev, {
        sectionId,
        title: getSectionTitle(sectionId),
        x, y,
        width: 400,
        height: 450,
      }]);
    }
    if (sidebarSection === sectionId) setSidebarSection(null);
  }, [workspacePanels, sidebarSection]);

  const handlePanelMove = useCallback((sectionId: string, x: number, y: number) => {
    setWorkspacePanels((prev) => prev.map((p) => p.sectionId === sectionId ? { ...p, x, y } : p));
  }, []);

  const handlePanelResize = useCallback((sectionId: string, width: number, height: number, x: number, y: number) => {
    setWorkspacePanels((prev) => prev.map((p) => p.sectionId === sectionId ? { ...p, width, height, x, y } : p));
  }, []);

  const handlePanelClose = useCallback((sectionId: string) => {
    setWorkspacePanels((prev) => prev.filter((p) => p.sectionId !== sectionId));
  }, []);

  const getSectionContent = useCallback((sectionId: string): ReactNode => {
    return sectionContentMap[sectionId] ?? null;
  }, []);

  if (!id || !characters[id]) return null;

  const sidebarTitle = sidebarSection ? getSectionTitle(sidebarSection) : '';

  // Mobile: full screen section view
  if (!isDesktop) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <CharacterTopBar />
        <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
            {sidebarSection ? (
              getSectionContent(sidebarSection)
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.2 }}>
                Tap a section to view
              </Box>
            )}
          </Box>
          <BookmarkBar
            activeSectionId={sidebarSection}
            onSectionClick={handleSectionClick}
          />
        </Box>
        <RestDialog type={restType ?? 'short'} open={restType !== null} onClose={() => setRestType(null)} />
      </Box>
    );
  }

  // Desktop: top bar + workspace + bookmark bar + optional right sidebar
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CharacterTopBar />
      <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        {/* Workspace area */}
        <Workspace
          panels={workspacePanels}
          sectionContent={getSectionContent}
          onPanelMove={handlePanelMove}
          onPanelResize={handlePanelResize}
          onPanelClose={handlePanelClose}
          onDrop={handleDropToWorkspace}
        />

        {/* Right sidebar (opened by bookmark click) */}
        <RightSidebar
          open={sidebarSection !== null}
          title={sidebarTitle}
          onClose={() => setSidebarSection(null)}
          onDetach={handleDetachToWorkspace}
        >
          {sidebarSection && getSectionContent(sidebarSection)}
        </RightSidebar>

        {/* Bookmark icons */}
        <BookmarkBar
          activeSectionId={sidebarSection}
          onSectionClick={handleSectionClick}
        />
      </Box>

      <RestDialog type={restType ?? 'short'} open={restType !== null} onClose={() => setRestType(null)} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
    </Box>
  );
}
