import { useState, type ReactNode } from 'react';
import { Grid, useMediaQuery, useTheme, Typography, Button, Box } from '@mui/material';
import { Hotel as RestIcon, Share as ShareIcon } from '@mui/icons-material';
import CharacterHeader from './CharacterHeader';
import DashboardCard from './DashboardCard';
import { useAppStore } from '../../store/store';
import { getProficiencyBonus, getArmorClass } from '../../utils/calculations';
import IdentitySection from '../sections/IdentitySection';
import AbilityScoresSection from '../sections/AbilityScoresSection';
import CombatSection from '../sections/CombatSection';
import SkillsSection from '../sections/SkillsSection';
import SpellsSection from '../sections/SpellsSection';
import InventorySection from '../sections/InventorySection';
import FeaturesSection from '../sections/FeaturesSection';
import NotesSection from '../sections/NotesSection';
import RestDialog from '../shared/RestDialog';
import FloatingPanel from '../layout/FloatingPanel';
import ShareDialog from '../sharing/ShareDialog';
import QuickStats from './QuickStats';
import BottomSheet from '../layout/BottomSheet';
import RecentSections from '../layout/RecentSections';

const sectionComponents: Record<string, { title: string; component: ReactNode }> = {
  identity: { title: 'Identity', component: <IdentitySection /> },
  abilities: { title: 'Ability Scores', component: <AbilityScoresSection /> },
  skills: { title: 'Skills & Saves', component: <SkillsSection /> },
  combat: { title: 'Combat', component: <CombatSection /> },
  spells: { title: 'Spells', component: <SpellsSection /> },
  inventory: { title: 'Inventory', component: <InventorySection /> },
  features: { title: 'Features & Traits', component: <FeaturesSection /> },
  notes: { title: 'Notes', component: <NotesSection /> },
};

export default function Dashboard() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [restType, setRestType] = useState<'short' | 'long' | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<string | null>(null);

  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const openPanel = useAppStore((s) => s.openPanel);
  const openPanels = useAppStore((s) => s.openPanels);
  const addRecentSection = useAppStore((s) => s.addRecentSection);

  if (!character) return <Typography>No character selected</Typography>;

  const { abilityScores, combat, spells, inventory, features, notes } = character;
  const profBonus = getProficiencyBonus(character.identity.level);
  const ac = getArmorClass(abilityScores.dex, inventory, combat.acOverride);

  const handleDetach = (sectionId: string) => openPanel(sectionId);

  const handleOpenSection = (sectionId: string) => {
    addRecentSection(sectionId);
    if (isDesktop) {
      openPanel(sectionId);
    } else {
      setMobileSheet(sectionId);
    }
  };

  const mobileSheetSection = mobileSheet ? sectionComponents[mobileSheet] : null;

  return (
    <div>
      <CharacterHeader />
      {!isDesktop && <QuickStats />}
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <Button variant="outlined" size="small" startIcon={<RestIcon />} onClick={() => setRestType('short')}>Short Rest</Button>
        <Button variant="outlined" size="small" startIcon={<RestIcon />} onClick={() => setRestType('long')}>Long Rest</Button>
        <Button variant="outlined" size="small" startIcon={<ShareIcon />} onClick={() => setShareOpen(true)}>Share</Button>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <DashboardCard title="Identity" sectionId="identity" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">{character.identity.name} — Level {character.identity.level} {character.identity.species} {character.identity.class}</Typography>}
            detail={<IdentitySection />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard title="Ability Scores" sectionId="abilities" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">STR {abilityScores.str} / DEX {abilityScores.dex} / CON {abilityScores.con} / INT {abilityScores.int} / WIS {abilityScores.wis} / CHA {abilityScores.cha}</Typography>}
            detail={<AbilityScoresSection />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard title="Skills & Saves" sectionId="skills" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">{character.skills.filter((s) => s.isProficient).length} proficient skills</Typography>}
            detail={<SkillsSection />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard title="Combat" sectionId="combat" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">AC {ac} / HP {combat.currentHp}/{combat.maxHp} / Prof +{profBonus}</Typography>}
            detail={<CombatSection />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard title="Spells" sectionId="spells" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">{spells.knownSpells.length} known / {spells.preparedSpellIds.length} prepared / {spells.cantrips.length} cantrips</Typography>}
            detail={<SpellsSection />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard title="Inventory" sectionId="inventory" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">{inventory.length} items</Typography>}
            detail={<InventorySection />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard title="Features & Traits" sectionId="features" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">{features.length} features</Typography>}
            detail={<FeaturesSection />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <DashboardCard title="Notes" sectionId="notes" isDesktop={isDesktop} onDetach={handleDetach}
            summary={<Typography variant="body2" color="text.secondary">{notes.length} notes</Typography>}
            detail={<NotesSection />} />
        </Grid>
      </Grid>

      <RestDialog type={restType ?? 'short'} open={restType !== null} onClose={() => setRestType(null)} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />

      {openPanels.map((panel) => {
        const section = sectionComponents[panel.sectionId];
        if (!section) return null;
        return (
          <FloatingPanel key={panel.sectionId} panel={panel} title={section.title}>
            {section.component}
          </FloatingPanel>
        );
      })}

      <RecentSections onOpen={handleOpenSection} />

      {mobileSheetSection && (
        <BottomSheet
          open={mobileSheet !== null}
          onClose={() => setMobileSheet(null)}
          title={mobileSheetSection.title}
        >
          {mobileSheetSection.component}
        </BottomSheet>
      )}
    </div>
  );
}
