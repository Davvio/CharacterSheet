import { useEffect, useState, useCallback, useRef, type ReactNode } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { useAppStore } from '../store/store';
import type { SavedPanel } from '../types/character';
import CharacterTopBar from '../components/layout/CharacterTopBar';
import BookmarkBar, { SECTIONS } from '../components/layout/BookmarkBar';
import RightSidebar from '../components/layout/RightSidebar';
import Workspace, { type WorkspacePanel } from '../components/layout/Workspace';
import IdentitySection from '../components/sections/IdentitySection';
import AbilitySkillsSection from '../components/sections/AbilitySkillsSection';
import CombatSection from '../components/sections/CombatSection';
import SpellsSection from '../components/sections/SpellsSection';
import InventorySection from '../components/sections/InventorySection';
import FeaturesSection from '../components/sections/FeaturesSection';
import NotesSection from '../components/sections/NotesSection';
import CompendiumSection from '../components/sections/CompendiumSection';
import RestDialog from '../components/shared/RestDialog';
import ShareDialog from '../components/sharing/ShareDialog';

const sectionContentMap: Record<string, ReactNode> = {
  identity: <IdentitySection />,
  abilities: <AbilitySkillsSection />,
  skills: <AbilitySkillsSection />,
  combat: <CombatSection />,
  spells: <SpellsSection />,
  inventory: <InventorySection />,
  features: <FeaturesSection />,
  notes: <NotesSection />,
  compendium: <CompendiumSection />,
  stats: <CharacterTopBar />,
};

function getSectionTitle(sectionId: string): string {
  if (sectionId === 'stats') return 'Character Stats';
  return SECTIONS.find((s) => s.id === sectionId)?.label ?? sectionId;
}

export default function CharacterPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const characters = useAppStore((s) => s.characters);
  const setActiveCharacter = useAppStore((s) => s.setActiveCharacter);
  const saveLayout = useAppStore((s) => s.saveLayout);

  const [sidebarSection, setSidebarSection] = useState<string | null>(null);
  const [workspacePanels, setWorkspacePanels] = useState<WorkspacePanel[]>(() => {
    const saved = id ? characters[id]?.savedLayout : undefined;
    if (saved && saved.length > 0) {
      return saved.map((p) => ({
        ...p,
        title: getSectionTitle(p.sectionId),
        pinned: true,
      }));
    }
    return [{
      sectionId: 'stats',
      title: 'Character Stats',
      x: 0, y: 0, width: 700, height: 80,
      pinned: false,
    }];
  });
  const [restType, setRestType] = useState<'short' | 'long' | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  // Auto-save pinned panels to character data
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      const pinned: SavedPanel[] = workspacePanels
        .filter((p) => p.pinned)
        .map(({ sectionId, x, y, width, height }) => ({ sectionId, x, y, width, height }));
      saveLayout(pinned);
    }, 500);
    return () => clearTimeout(saveTimeoutRef.current);
  }, [workspacePanels, saveLayout]);

  useEffect(() => {
    if (id && characters[id]) {
      setActiveCharacter(id);
    } else if (id && !characters[id]) {
      navigate('/');
    }
  }, [id, characters, setActiveCharacter, navigate]);

  const handleSectionClick = useCallback((sectionId: string) => {
    // "abilities" and "skills" both open the same combined section
    const resolvedId = sectionId === 'skills' ? 'abilities' : sectionId;
    if (sidebarSection === resolvedId) {
      setSidebarSection(null);
    } else {
      setSidebarSection(resolvedId);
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
        y: 80 + offset,
        width: 420,
        height: 450,
        pinned: false,
      }]);
    }
    setSidebarSection(null);
  }, [sidebarSection, workspacePanels]);

  const handleDropToWorkspace = useCallback((sectionId: string, x: number, y: number) => {
    const resolvedId = sectionId === 'skills' ? 'abilities' : sectionId;
    const existing = workspacePanels.find((p) => p.sectionId === resolvedId);
    if (existing) {
      setWorkspacePanels((prev) => prev.map((p) => p.sectionId === resolvedId ? { ...p, x, y } : p));
    } else {
      setWorkspacePanels((prev) => [...prev, {
        sectionId: resolvedId,
        title: getSectionTitle(resolvedId),
        x, y,
        width: 420,
        height: 450,
        pinned: false,
      }]);
    }
    if (sidebarSection === resolvedId) setSidebarSection(null);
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

  const handlePanelTogglePin = useCallback((sectionId: string) => {
    setWorkspacePanels((prev) => prev.map((p) => p.sectionId === sectionId ? { ...p, pinned: !p.pinned } : p));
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

  // Desktop: workspace with draggable panels + bookmark bar + optional sidebar
  return (
    <Box sx={{ display: 'flex', height: '100%' }}>
      {/* Workspace area (full space) */}
      <Workspace
        panels={workspacePanels}
        sectionContent={getSectionContent}
        onPanelMove={handlePanelMove}
        onPanelResize={handlePanelResize}
        onPanelClose={handlePanelClose}
        onPanelTogglePin={handlePanelTogglePin}
        onDrop={handleDropToWorkspace}
      />

      {/* Right sidebar */}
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

      <RestDialog type={restType ?? 'short'} open={restType !== null} onClose={() => setRestType(null)} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
    </Box>
  );
}
