import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box, Typography, TextField, Tabs, Tab, Chip, IconButton,
  CircularProgress, InputAdornment, Paper, Button, Divider,
} from '@mui/material';
import {
  Search as SearchIcon, Add as AddIcon, Check as CheckIcon,
  ArrowBack as BackIcon,
} from '@mui/icons-material';
import { useAppStore } from '../../store/store';
import {
  loadSpells, loadEquipment, loadFeats, loadSpeciesData, loadBackgrounds,
  loadClasses, loadSubclasses, loadFeatures, loadLevels, loadTraits,
  loadClassSpellLists, loadInvocations, loadManeuvers, loadMetamagic,
  type CompendiumSpell, type CompendiumEquipment, type CompendiumFeat,
  type CompendiumClass, type CompendiumSubclass, type CompendiumFeature,
  type CompendiumLevel, type CompendiumEntry, type SpeciesData, type CompendiumTrait,
  type CompendiumSpecies, type CompendiumInvocation, type CompendiumManeuver,
  type CompendiumMetamagic,
} from '../../data/compendium';
import type { Spell, ItemType } from '../../types/character';
import { generateId } from '../../utils/defaults';

type TabId = 'spells' | 'items' | 'feats' | 'classes' | 'species' | 'backgrounds';

const TABS: { id: TabId; label: string }[] = [
  { id: 'spells', label: 'Spells' },
  { id: 'items', label: 'Items' },
  { id: 'feats', label: 'Feats' },
  { id: 'classes', label: 'Classes' },
  { id: 'species', label: 'Species' },
  { id: 'backgrounds', label: 'Backgrounds' },
];

// ─── Mappers ───

function spellToCharSpell(e: CompendiumSpell): Spell {
  const p = e.properties;
  return {
    id: generateId(), name: e.name, level: p.Level ?? 0,
    school: p.School ?? '', castingTime: p['Casting Time'] ?? '',
    range: p['data-RangeAoe'] ?? '', duration: '', description: e.description, source: 'PHB 2024',
  };
}

function guessItemType(t: string): ItemType {
  const l = t.toLowerCase();
  if (l.includes('melee') || l.includes('ranged')) return 'weapon';
  if (l.includes('armor')) return 'armor';
  if (l.includes('shield')) return 'shield';
  return 'gear';
}

// ─── Main Component ───

export default function CompendiumSection() {
  const character = useAppStore((s) => { const id = s.activeCharacterId; return id ? s.characters[id] : null; });
  const addKnownSpell = useAppStore((s) => s.addKnownSpell);
  const addCantrip = useAppStore((s) => s.addCantrip);
  const addItem = useAppStore((s) => s.addItem);
  const addFeature = useAppStore((s) => s.addFeature);

  const [activeTab, setActiveTab] = useState<TabId>('spells');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [addedNames, setAddedNames] = useState<Set<string>>(new Set());

  // Data stores
  const [spells, setSpells] = useState<CompendiumSpell[]>([]);
  const [equipment, setEquipment] = useState<CompendiumEquipment[]>([]);
  const [feats, setFeats] = useState<CompendiumFeat[]>([]);
  const [speciesData, setSpeciesData] = useState<SpeciesData | null>(null);
  const [backgrounds, setBackgrounds] = useState<CompendiumEntry[]>([]);
  const [classes, setClasses] = useState<CompendiumClass[]>([]);
  const [subclasses, setSubclasses] = useState<CompendiumSubclass[]>([]);
  const [features, setFeatures] = useState<CompendiumFeature[]>([]);
  const [levels, setLevels] = useState<CompendiumLevel[]>([]);
  const [traits, setTraits] = useState<CompendiumTrait[]>([]);
  const [classSpellLists, setClassSpellLists] = useState<Record<string, string[]>>({});
  const [invocations, setInvocations] = useState<CompendiumInvocation[]>([]);
  const [maneuvers, setManeuvers] = useState<CompendiumManeuver[]>([]);
  const [metamagicOpts, setMetamagicOpts] = useState<CompendiumMetamagic[]>([]);

  // Filters
  const [spellLevelFilter, setSpellLevelFilter] = useState<number | null>(null);
  const [spellSchoolFilter, setSpellSchoolFilter] = useState<string | null>(null);
  const [spellClassFilter, setSpellClassFilter] = useState<string | null>(null);
  const [itemTypeFilter, setItemTypeFilter] = useState<string | null>(null);
  const [featTypeFilter, setFeatTypeFilter] = useState<string | null>(null);

  // Detail view
  const [detailView, setDetailView] = useState<{ type: string; data: unknown } | null>(null);

  // Load data for active tab
  useEffect(() => {
    const loadTab = async () => {
      setLoading(true);
      switch (activeTab) {
        case 'spells':
          if (!spells.length) setSpells(await loadSpells());
          if (!Object.keys(classSpellLists).length) setClassSpellLists(await loadClassSpellLists());
          break;
        case 'items': if (!equipment.length) setEquipment(await loadEquipment()); break;
        case 'feats': if (!feats.length) setFeats(await loadFeats()); break;
        case 'species':
          if (!speciesData) setSpeciesData(await loadSpeciesData());
          if (!traits.length) setTraits(await loadTraits());
          break;
        case 'classes':
          if (!classes.length) {
            const [c, sc, ft, lv, inv, man, meta] = await Promise.all([
              loadClasses(), loadSubclasses(), loadFeatures(), loadLevels(),
              loadInvocations(), loadManeuvers(), loadMetamagic(),
            ]);
            setClasses(c); setSubclasses(sc); setFeatures(ft); setLevels(lv);
            setInvocations(inv); setManeuvers(man); setMetamagicOpts(meta);
          }
          break;
        case 'backgrounds': if (!backgrounds.length) setBackgrounds(await loadBackgrounds()); break;
      }
      setLoading(false);
    };
    loadTab();
  }, [activeTab]);

  // Track already-added names
  useEffect(() => {
    if (!character) return;
    const names = new Set<string>();
    character.spells.knownSpells.forEach((s) => names.add(s.name));
    character.spells.cantrips.forEach((s) => names.add(s.name));
    character.inventory.forEach((i) => names.add(i.name));
    character.features.forEach((f) => names.add(f.name));
    setAddedNames(names);
  }, [character?.spells.knownSpells, character?.spells.cantrips, character?.inventory, character?.features]);

  const handleAddSpell = useCallback((e: CompendiumSpell) => {
    const s = spellToCharSpell(e);
    if (s.level === 0) addCantrip(s); else addKnownSpell(s);
    setAddedNames((p) => new Set(p).add(e.name));
  }, [addCantrip, addKnownSpell]);

  const handleAddItem = useCallback((e: CompendiumEquipment) => {
    addItem({
      id: generateId(), name: e.name, quantity: 1, weight: 0,
      equipped: false, description: e.description, type: guessItemType(e.properties['Item Type'] ?? ''),
    });
    setAddedNames((p) => new Set(p).add(e.name));
  }, [addItem]);

  const handleAddFeature = useCallback((name: string, desc: string, source: 'feat' | 'class' | 'species' | 'background' | 'other' = 'other') => {
    addFeature({
      id: generateId(), name, source, description: desc,
      usesMax: null, usesRemaining: null, rechargeOn: null,
    });
    setAddedNames((p) => new Set(p).add(name));
  }, [addFeature]);

  const clearFilters = () => {
    setSearch(''); setSpellLevelFilter(null); setSpellSchoolFilter(null);
    setSpellClassFilter(null); setItemTypeFilter(null); setFeatTypeFilter(null);
  };

  if (!character) return null;

  // ─── Filter values (hooks must always run) ───

  const spellSchools = useMemo(() => {
    const s = new Set<string>();
    spells.forEach((sp) => { if (sp.properties.School) s.add(sp.properties.School); });
    return Array.from(s).sort();
  }, [spells]);

  const itemTypes = useMemo(() => {
    const s = new Set<string>();
    equipment.forEach((e) => { if (e.properties['Item Type']) s.add(e.properties['Item Type']); });
    return Array.from(s).sort();
  }, [equipment]);

  // ─── Filtered lists ───

  const filteredSpells = useMemo(() => {
    let list = spells;
    if (search) { const q = search.toLowerCase(); list = list.filter((e) => e.name.toLowerCase().includes(q)); }
    if (spellLevelFilter !== null) list = list.filter((e) => e.properties.Level === spellLevelFilter);
    if (spellSchoolFilter) list = list.filter((e) => e.properties.School === spellSchoolFilter);
    if (spellClassFilter && classSpellLists[spellClassFilter]) {
      const allowed = new Set(classSpellLists[spellClassFilter]);
      list = list.filter((e) => allowed.has(e.name));
    }
    return list;
  }, [spells, search, spellLevelFilter, spellSchoolFilter, spellClassFilter, classSpellLists]);

  const filteredEquipment = useMemo(() => {
    let list = equipment;
    if (search) { const q = search.toLowerCase(); list = list.filter((e) => e.name.toLowerCase().includes(q)); }
    if (itemTypeFilter) list = list.filter((e) => e.properties['Item Type'] === itemTypeFilter);
    return list;
  }, [equipment, search, itemTypeFilter]);

  const filteredFeats = useMemo(() => {
    let list = feats;
    if (search) { const q = search.toLowerCase(); list = list.filter((e) => e.name.toLowerCase().includes(q)); }
    if (featTypeFilter) list = list.filter((e) => e.type === featTypeFilter);
    return list;
  }, [feats, search, featTypeFilter]);

  const filteredClasses = useMemo(() => {
    if (!search) return classes;
    const q = search.toLowerCase();
    return classes.filter((c) => c.name.toLowerCase().includes(q));
  }, [classes, search]);

  const filteredSpecies = useMemo(() => {
    if (!speciesData) return [];
    if (!search) return speciesData.species;
    const q = search.toLowerCase();
    return speciesData.species.filter((s) => s.name.toLowerCase().includes(q));
  }, [speciesData, search]);

  const filteredBackgrounds = useMemo(() => {
    if (!search) return backgrounds;
    const q = search.toLowerCase();
    return backgrounds.filter((b) => b.name.toLowerCase().includes(q));
  }, [backgrounds, search]);

  const getCount = () => {
    switch (activeTab) {
      case 'spells': return filteredSpells.length;
      case 'items': return filteredEquipment.length;
      case 'feats': return filteredFeats.length;
      case 'classes': return filteredClasses.length;
      case 'species': return filteredSpecies.length;
      case 'backgrounds': return filteredBackgrounds.length;
    }
  };

  // ─── Detail View (must be after all hooks) ───

  if (detailView) {
    return (
      <DetailView
        detail={detailView}
        addedNames={addedNames}
        features={features}
        levels={levels}
        subclasses={subclasses}
        traits={traits}
        speciesData={speciesData}
        invocations={invocations}
        maneuvers={maneuvers}
        metamagicOpts={metamagicOpts}
        onBack={() => setDetailView(null)}
        onAddSpell={handleAddSpell}
        onAddItem={handleAddItem}
        onAddFeature={handleAddFeature}
      />
    );
  }

  // ─── List View ───

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Tabs
        value={activeTab}
        onChange={(_, v) => { setActiveTab(v); clearFilters(); }}
        variant="scrollable" scrollButtons="auto"
        sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0.5, fontSize: 12, textTransform: 'none' } }}
      >
        {TABS.map((t) => <Tab key={t.id} value={t.id} label={t.label} />)}
      </Tabs>

      {/* Search + Filters */}
      <Box sx={{ pt: 1.5, pb: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <TextField
          size="small" fullWidth placeholder={`Search ${activeTab}...`}
          value={search} onChange={(e) => setSearch(e.target.value)}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18 }} /></InputAdornment> } }}
        />

        {activeTab === 'spells' && (
          <>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((lv) => (
                <Chip key={lv} label={lv === 0 ? 'Cantrip' : `Lv ${lv}`} size="small"
                  variant={spellLevelFilter === lv ? 'filled' : 'outlined'}
                  color={spellLevelFilter === lv ? 'primary' : 'default'}
                  onClick={() => setSpellLevelFilter(spellLevelFilter === lv ? null : lv)}
                  sx={{ height: 24, fontSize: 11 }} />
              ))}
            </Box>
            {Object.keys(classSpellLists).length > 0 && (
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {Object.keys(classSpellLists).map((cls) => (
                  <Chip key={cls} label={cls} size="small"
                    variant={spellClassFilter === cls ? 'filled' : 'outlined'}
                    color={spellClassFilter === cls ? 'info' : 'default'}
                    onClick={() => setSpellClassFilter(spellClassFilter === cls ? null : cls)}
                    sx={{ height: 22, fontSize: 10 }} />
                ))}
              </Box>
            )}
            {spellSchools.length > 0 && (
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {spellSchools.map((s) => (
                  <Chip key={s} label={s} size="small"
                    variant={spellSchoolFilter === s ? 'filled' : 'outlined'}
                    color={spellSchoolFilter === s ? 'secondary' : 'default'}
                    onClick={() => setSpellSchoolFilter(spellSchoolFilter === s ? null : s)}
                    sx={{ height: 22, fontSize: 10 }} />
                ))}
              </Box>
            )}
          </>
        )}

        {activeTab === 'items' && itemTypes.length > 0 && (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {itemTypes.map((t) => (
              <Chip key={t} label={t} size="small"
                variant={itemTypeFilter === t ? 'filled' : 'outlined'}
                color={itemTypeFilter === t ? 'primary' : 'default'}
                onClick={() => setItemTypeFilter(itemTypeFilter === t ? null : t)}
                sx={{ height: 22, fontSize: 10 }} />
            ))}
          </Box>
        )}

        {activeTab === 'feats' && (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {['origin', 'general', 'fighting-style', 'epic-boon'].map((t) => (
              <Chip key={t} label={t.replace('-', ' ')} size="small"
                variant={featTypeFilter === t ? 'filled' : 'outlined'}
                color={featTypeFilter === t ? 'primary' : 'default'}
                onClick={() => setFeatTypeFilter(featTypeFilter === t ? null : t)}
                sx={{ height: 24, fontSize: 11, textTransform: 'capitalize' }} />
            ))}
          </Box>
        )}
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11, mb: 0.5 }}>
        {loading ? 'Loading...' : `${getCount()} results`}
      </Typography>

      {/* Results */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress size={28} /></Box>
      ) : (
        <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 1, pb: 2 }}>
          {activeTab === 'spells' && filteredSpells.map((e) => (
            <SpellCard key={e.name} spell={e} added={addedNames.has(e.name)}
              onSelect={() => setDetailView({ type: 'spell', data: e })}
              onAdd={() => handleAddSpell(e)} />
          ))}
          {activeTab === 'items' && filteredEquipment.map((e) => (
            <EquipmentCard key={e.name} item={e} added={addedNames.has(e.name)}
              onSelect={() => setDetailView({ type: 'equipment', data: e })}
              onAdd={() => handleAddItem(e)} />
          ))}
          {activeTab === 'feats' && filteredFeats.map((e) => (
            <FeatCard key={e.name} feat={e} added={addedNames.has(e.name)}
              onSelect={() => setDetailView({ type: 'feat', data: e })}
              onAdd={() => handleAddFeature(e.name, e.description, 'feat')} />
          ))}
          {activeTab === 'classes' && filteredClasses.map((c) => (
            <ClassCard key={c.name} cls={c}
              onSelect={() => setDetailView({ type: 'class', data: c })} />
          ))}
          {activeTab === 'species' && filteredSpecies.map((s) => (
            <SpeciesCard key={s.name} species={s}
              onSelect={() => setDetailView({ type: 'species', data: s })} />
          ))}
          {activeTab === 'backgrounds' && filteredBackgrounds.map((b) => (
            <BackgroundCard key={b.name} bg={b}
              onSelect={() => setDetailView({ type: 'background', data: b })}
              onAdd={() => handleAddFeature(b.name, b.description, 'background')}
              added={addedNames.has(b.name)} />
          ))}
        </Box>
      )}
    </Box>
  );
}

// ─── Card Components ───

function SpellCard({ spell, added, onSelect, onAdd }: { spell: CompendiumSpell; added: boolean; onSelect: () => void; onAdd: () => void }) {
  const p = spell.properties;
  return (
    <Paper variant="outlined" sx={{ p: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' }, transition: '0.15s', display: 'flex', gap: 1.5 }} onClick={onSelect}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 14 }}>{spell.name}</Typography>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5, mb: 0.75 }}>
          <Chip label={p.Level === 0 ? 'Cantrip' : `Level ${p.Level}`} size="small" color="primary" sx={{ height: 20, fontSize: 10 }} />
          {p.School && <Chip label={p.School} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}
          {p['Casting Time'] && <Chip label={p['Casting Time']} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}
          {p['Damage Type'] && <Chip label={p['Damage Type']} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}
        </Box>
        <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {spell.description}
        </Typography>
      </Box>
      <AddBtn added={added} onClick={onAdd} />
    </Paper>
  );
}

function EquipmentCard({ item, added, onSelect, onAdd }: { item: CompendiumEquipment; added: boolean; onSelect: () => void; onAdd: () => void }) {
  const p = item.properties;
  return (
    <Paper variant="outlined" sx={{ p: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' }, transition: '0.15s', display: 'flex', gap: 1.5 }} onClick={onSelect}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 14 }}>{item.name}</Typography>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5, mb: 0.5 }}>
          <Chip label={p['Item Type']} size="small" color="primary" sx={{ height: 20, fontSize: 10 }} />
          {p.Cost && p.Cost !== '0' && <Chip label={p.Cost} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}
          {p.Weight && p.Weight !== '0' && <Chip label={p.Weight} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}
          {p.Properties && p.Properties !== 'None' && <Chip label={p.Properties} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}
        </Box>
        {item.description && (
          <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {item.description}
          </Typography>
        )}
      </Box>
      <AddBtn added={added} onClick={onAdd} />
    </Paper>
  );
}

function FeatCard({ feat, added, onSelect, onAdd }: { feat: CompendiumFeat; added: boolean; onSelect: () => void; onAdd: () => void }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' }, transition: '0.15s', display: 'flex', gap: 1.5 }} onClick={onSelect}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 14 }}>{feat.name}</Typography>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5, mb: 0.75 }}>
          <Chip label={feat.type.replace('-', ' ')} size="small" color="primary" sx={{ height: 20, fontSize: 10, textTransform: 'capitalize' }} />
          {feat.prerequisites !== 'None' && <Chip label={feat.prerequisites} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />}
        </Box>
        <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {feat.description}
        </Typography>
      </Box>
      <AddBtn added={added} onClick={onAdd} />
    </Paper>
  );
}

function ClassCard({ cls, onSelect }: { cls: CompendiumClass; onSelect: () => void }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' }, transition: '0.15s' }} onClick={onSelect}>
      <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 15 }}>{cls.name}</Typography>
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.75 }}>
        <Chip label={`Hit Die: d${cls.hitDie}`} size="small" color="primary" sx={{ height: 20, fontSize: 10 }} />
        <Chip label={`Saves: ${cls.savingThrows.join(', ')}`} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
        {cls.subclasses.map((sc) => (
          <Chip key={sc.index} label={sc.name} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
        ))}
      </Box>
      <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.75 }}>
        Proficiencies: {cls.proficiencies.join(', ')}
      </Typography>
    </Paper>
  );
}

function SpeciesCard({ species, onSelect }: { species: CompendiumSpecies; onSelect: () => void }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' }, transition: '0.15s' }} onClick={onSelect}>
      <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 15 }}>{species.name}</Typography>
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.75 }}>
        <Chip label={`Speed: ${species.speed} ft`} size="small" color="primary" sx={{ height: 20, fontSize: 10 }} />
        <Chip label={species.size} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
        <Chip label={species.type} size="small" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
      </Box>
      {species.traits.length > 0 && (
        <Typography color="text.secondary" sx={{ fontSize: 12, mt: 0.75 }}>
          Traits: {species.traits.join(', ')}
        </Typography>
      )}
      {species.subspecies.length > 0 && (
        <Typography color="text.secondary" sx={{ fontSize: 11, mt: 0.25 }}>
          {species.subspecies.length} subspecies
        </Typography>
      )}
    </Paper>
  );
}

function BackgroundCard({ bg, added, onSelect, onAdd }: { bg: CompendiumEntry; added: boolean; onSelect: () => void; onAdd: () => void }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' }, transition: '0.15s', display: 'flex', gap: 1.5 }} onClick={onSelect}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 14 }}>{bg.name}</Typography>
        <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.4, mt: 0.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {bg.description}
        </Typography>
      </Box>
      <AddBtn added={added} onClick={onAdd} label="Feature" />
    </Paper>
  );
}

function AddBtn({ added, onClick, label }: { added: boolean; onClick: () => void; label?: string }) {
  return (
    <IconButton
      size="small"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      disabled={added}
      color={added ? 'default' : 'primary'}
      sx={{ mt: 0.5, flexShrink: 0 }}
      title={added ? 'Already added' : label ? `Add as ${label}` : 'Add to character'}
    >
      {added ? <CheckIcon /> : <AddIcon />}
    </IconButton>
  );
}

// ─── Detail View ───

function DetailView({ detail, addedNames, features, levels, subclasses, traits, speciesData, invocations, maneuvers, metamagicOpts, onBack, onAddSpell, onAddItem, onAddFeature }: {
  detail: { type: string; data: unknown };
  addedNames: Set<string>;
  features: CompendiumFeature[];
  levels: CompendiumLevel[];
  subclasses: CompendiumSubclass[];
  traits: CompendiumTrait[];
  speciesData: SpeciesData | null;
  invocations: CompendiumInvocation[];
  maneuvers: CompendiumManeuver[];
  metamagicOpts: CompendiumMetamagic[];
  onBack: () => void;
  onAddSpell: (s: CompendiumSpell) => void;
  onAddItem: (e: CompendiumEquipment) => void;
  onAddFeature: (name: string, desc: string, source?: 'feat' | 'class' | 'species' | 'background' | 'other') => void;
}) {
  switch (detail.type) {
    case 'spell': return <SpellDetail spell={detail.data as CompendiumSpell} added={addedNames.has((detail.data as CompendiumSpell).name)} onBack={onBack} onAdd={() => onAddSpell(detail.data as CompendiumSpell)} />;
    case 'equipment': return <EquipmentDetail item={detail.data as CompendiumEquipment} added={addedNames.has((detail.data as CompendiumEquipment).name)} onBack={onBack} onAdd={() => onAddItem(detail.data as CompendiumEquipment)} />;
    case 'feat': return <FeatDetail feat={detail.data as CompendiumFeat} added={addedNames.has((detail.data as CompendiumFeat).name)} onBack={onBack} onAdd={() => onAddFeature((detail.data as CompendiumFeat).name, (detail.data as CompendiumFeat).description, 'feat')} />;
    case 'class': return <ClassDetail cls={detail.data as CompendiumClass} subclasses={subclasses} features={features} levels={levels} invocations={invocations} maneuvers={maneuvers} metamagicOpts={metamagicOpts} onBack={onBack} onAddFeature={onAddFeature} addedNames={addedNames} />;
    case 'species': return <SpeciesDetail species={detail.data as CompendiumSpecies} speciesData={speciesData} traits={traits} onBack={onBack} onAddFeature={onAddFeature} addedNames={addedNames} />;
    case 'background': return <BackgroundDetail bg={detail.data as CompendiumEntry} onBack={onBack} onAdd={() => onAddFeature((detail.data as CompendiumEntry).name, (detail.data as CompendiumEntry).description, 'background')} added={addedNames.has((detail.data as CompendiumEntry).name)} />;
    default: return null;
  }
}

function DetailHeader({ title, onBack, addBtn }: { title: string; onBack: () => void; addBtn?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <IconButton size="small" onClick={onBack}><BackIcon /></IconButton>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, flex: 1 }} color="text.primary">{title}</Typography>
      {addBtn}
    </Box>
  );
}

function DescriptionBlock({ text }: { text: string }) {
  return <Typography color="text.primary" sx={{ fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{String(text ?? '')}</Typography>;
}

function SpellDetail({ spell, added, onBack, onAdd }: { spell: CompendiumSpell; added: boolean; onBack: () => void; onAdd: () => void }) {
  const p = spell.properties;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <DetailHeader title={spell.name} onBack={onBack} addBtn={
        added ? <Chip icon={<CheckIcon />} label="Added" size="small" variant="outlined" />
          : <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={onAdd}>Add Spell</Button>
      } />
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 2 }}>
        <Chip label={p.Level === 0 ? 'Cantrip' : `Level ${p.Level}`} size="small" color="primary" />
        {p.School && <Chip label={p.School} size="small" variant="outlined" />}
        {p['Casting Time'] && <Chip label={p['Casting Time']} size="small" variant="outlined" />}
        {p['data-RangeAoe'] && <Chip label={p['data-RangeAoe']} size="small" variant="outlined" />}
        {p.Components && <Chip label={`Components: ${p.Components}`} size="small" variant="outlined" />}
        {p.Save && <Chip label={`Save: ${p.Save}`} size="small" variant="outlined" />}
        {p['Damage Type'] && <Chip label={p['Damage Type']} size="small" variant="outlined" />}
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto' }}><DescriptionBlock text={spell.description} /></Box>
    </Box>
  );
}

function EquipmentDetail({ item, added, onBack, onAdd }: { item: CompendiumEquipment; added: boolean; onBack: () => void; onAdd: () => void }) {
  const p = item.properties;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <DetailHeader title={item.name} onBack={onBack} addBtn={
        added ? <Chip icon={<CheckIcon />} label="Added" size="small" variant="outlined" />
          : <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={onAdd}>Add Item</Button>
      } />
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 2 }}>
        <Chip label={p['Item Type']} size="small" color="primary" />
        {p.Cost && p.Cost !== '0' && <Chip label={p.Cost} size="small" variant="outlined" />}
        {p.Weight && p.Weight !== '0' && <Chip label={p.Weight} size="small" variant="outlined" />}
        {p.Properties && p.Properties !== 'None' && <Chip label={p.Properties} size="small" variant="outlined" />}
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto' }}><DescriptionBlock text={item.description || 'No additional description.'} /></Box>
    </Box>
  );
}

function FeatDetail({ feat, added, onBack, onAdd }: { feat: CompendiumFeat; added: boolean; onBack: () => void; onAdd: () => void }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <DetailHeader title={feat.name} onBack={onBack} addBtn={
        added ? <Chip icon={<CheckIcon />} label="Added" size="small" variant="outlined" />
          : <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={onAdd}>Add as Feature</Button>
      } />
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 2 }}>
        <Chip label={feat.type.replace('-', ' ')} size="small" color="primary" sx={{ textTransform: 'capitalize' }} />
        {feat.prerequisites !== 'None' && <Chip label={`Prereq: ${feat.prerequisites}`} size="small" variant="outlined" />}
        {feat.repeatable && <Chip label="Repeatable" size="small" variant="outlined" />}
      </Box>
      <Box sx={{ flex: 1, overflow: 'auto' }}><DescriptionBlock text={feat.description} /></Box>
    </Box>
  );
}

function BackgroundDetail({ bg, added, onBack, onAdd }: { bg: CompendiumEntry; added: boolean; onBack: () => void; onAdd: () => void }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <DetailHeader title={bg.name} onBack={onBack} addBtn={
        added ? <Chip icon={<CheckIcon />} label="Added" size="small" variant="outlined" />
          : <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={onAdd}>Add as Feature</Button>
      } />
      <Box sx={{ flex: 1, overflow: 'auto' }}><DescriptionBlock text={bg.description} /></Box>
    </Box>
  );
}

function ClassDetail({ cls, subclasses, features, levels, invocations, maneuvers, metamagicOpts, onBack, onAddFeature, addedNames }: {
  cls: CompendiumClass; subclasses: CompendiumSubclass[]; features: CompendiumFeature[];
  levels: CompendiumLevel[]; invocations: CompendiumInvocation[]; maneuvers: CompendiumManeuver[];
  metamagicOpts: CompendiumMetamagic[]; onBack: () => void;
  onAddFeature: (name: string, desc: string, source?: 'feat' | 'class' | 'species' | 'background' | 'other') => void;
  addedNames: Set<string>;
}) {
  const classLevels = levels.filter((l) => l.className === cls.name);
  const classFeatures = features.filter((f) => f.className === cls.name && !f.subclassName);
  const classSubs = subclasses.filter((sc) => sc.className === cls.name);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <DetailHeader title={cls.name} onBack={onBack} />
      <Box sx={{ flex: 1, overflow: 'auto', pb: 2 }}>
        {/* Core stats */}
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 2 }}>
          <Chip label={`Hit Die: d${cls.hitDie}`} size="small" color="primary" />
          <Chip label={`Saves: ${cls.savingThrows.join(', ')}`} size="small" variant="outlined" />
          <Chip label={`Skills: choose ${cls.skillChoices.choose}`} size="small" variant="outlined" />
        </Box>
        <Typography color="text.secondary" sx={{ fontSize: 12, mb: 1.5 }}>
          Proficiencies: {cls.proficiencies.join(', ')}
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: 12, mb: 2 }}>
          Skill options: {cls.skillChoices.from.join(', ')}
        </Typography>

        {/* Level progression */}
        <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Level Progression</Typography>
        {classLevels.map((lv) => (
          <Box key={lv.level} sx={{ mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Chip label={`Lv ${lv.level}`} size="small" color="primary" sx={{ height: 22, fontSize: 11, fontWeight: 700 }} />
              <Typography color="text.secondary" sx={{ fontSize: 11 }}>Prof +{lv.profBonus}</Typography>
            </Box>
            {lv.features.length > 0 && (
              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {lv.features.map((fname) => {
                  const feat = classFeatures.find((f) => f.name === fname);
                  const added = addedNames.has(fname);
                  return (
                    <Chip key={fname} label={fname} size="small" variant="outlined"
                      deleteIcon={added ? <CheckIcon /> : <AddIcon />}
                      onDelete={feat && !added ? () => onAddFeature(fname, feat.description, 'class') : undefined}
                      sx={{ height: 24, fontSize: 11 }} />
                  );
                })}
              </Box>
            )}
          </Box>
        ))}

        {/* Features detail */}
        {classFeatures.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Class Features</Typography>
            {classFeatures.map((f) => (
              <Box key={f.index} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <Typography color="text.primary" sx={{ fontWeight: 600, fontSize: 13 }}>{f.name}</Typography>
                  <Chip label={`Lv ${f.level}`} size="small" sx={{ height: 18, fontSize: 9 }} />
                  {!addedNames.has(f.name) && (
                    <IconButton size="small" color="primary" onClick={() => onAddFeature(f.name, f.description, 'class')} sx={{ p: 0.25 }}>
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Box>
                <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{f.description}</Typography>
              </Box>
            ))}
          </>
        )}

        {/* Subclasses */}
        {classSubs.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Subclasses</Typography>
            {classSubs.map((sc) => {
              // Prefer inline features from PHB 2024 extraction, fallback to 5e-database
              const inlineFeatures = (sc as any).features as { name: string; level: number; description: string }[] | undefined;
              const scFeatures = inlineFeatures && inlineFeatures.length > 0
                ? inlineFeatures
                : features.filter((f) => f.subclassName === sc.name);
              return (
                <Box key={sc.index} sx={{ mb: 2, border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5 }}>
                  <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 14, mb: 0.5 }}>{sc.name}</Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 11, mb: 1, fontStyle: 'italic' }}>{sc.subclassFlavor}</Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.5, mb: 1, whiteSpace: 'pre-wrap' }}>{sc.description}</Typography>
                  {scFeatures.map((f, fi) => (
                    <Box key={f.name + fi} sx={{ mt: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                        <Typography color="text.primary" sx={{ fontWeight: 600, fontSize: 12 }}>{f.name}</Typography>
                        <Chip label={`Lv ${f.level}`} size="small" sx={{ height: 16, fontSize: 9 }} />
                        {!addedNames.has(f.name) && (
                          <IconButton size="small" color="primary" onClick={() => onAddFeature(f.name, f.description, 'class')} sx={{ p: 0.25 }}>
                            <AddIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        )}
                      </Box>
                      <Typography color="text.secondary" sx={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{f.description}</Typography>
                    </Box>
                  ))}
                </Box>
              );
            })}
          </>
        )}

        {/* Class-specific options */}
        {cls.name === 'Warlock' && invocations.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Eldritch Invocations ({invocations.length})</Typography>
            {invocations.map((inv) => (
              <Box key={inv.name} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                  <Typography color="text.primary" sx={{ fontWeight: 600, fontSize: 13 }}>{inv.name}</Typography>
                  {inv.prerequisites !== 'None' && <Chip label={inv.prerequisites} size="small" variant="outlined" sx={{ height: 18, fontSize: 9 }} />}
                  {!addedNames.has(inv.name) && (
                    <IconButton size="small" color="primary" onClick={() => onAddFeature(inv.name, inv.description, 'class')} sx={{ p: 0.25 }}>
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Box>
                <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{inv.description.slice(0, 300)}{inv.description.length > 300 ? '...' : ''}</Typography>
              </Box>
            ))}
          </>
        )}

        {cls.name === 'Fighter' && maneuvers.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Battle Master Maneuvers ({maneuvers.length})</Typography>
            {maneuvers.map((m) => (
              <Box key={m.name} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                  <Typography color="text.primary" sx={{ fontWeight: 600, fontSize: 13 }}>{m.name}</Typography>
                  {!addedNames.has(m.name) && (
                    <IconButton size="small" color="primary" onClick={() => onAddFeature(m.name, m.description, 'class')} sx={{ p: 0.25 }}>
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Box>
                <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{m.description}</Typography>
              </Box>
            ))}
          </>
        )}

        {cls.name === 'Sorcerer' && metamagicOpts.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Metamagic Options ({metamagicOpts.length})</Typography>
            {metamagicOpts.map((m) => (
              <Box key={m.name} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                  <Typography color="text.primary" sx={{ fontWeight: 600, fontSize: 13 }}>{m.name}</Typography>
                  {!addedNames.has(m.name) && (
                    <IconButton size="small" color="primary" onClick={() => onAddFeature(m.name, m.description, 'class')} sx={{ p: 0.25 }}>
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Box>
                <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{m.description}</Typography>
              </Box>
            ))}
          </>
        )}
      </Box>
    </Box>
  );
}

function SpeciesDetail({ species, speciesData, traits: allTraits, onBack, onAddFeature, addedNames }: {
  species: CompendiumSpecies; speciesData: SpeciesData | null; traits: CompendiumTrait[];
  onBack: () => void;
  onAddFeature: (name: string, desc: string, source?: 'feat' | 'class' | 'species' | 'background' | 'other') => void;
  addedNames: Set<string>;
}) {
  const subspeciesList = speciesData?.subspecies.filter((ss) => ss.parentSpecies === species.name) || [];
  const speciesTraits = allTraits.filter((t) => t.speciesRestrictions.includes(species.name));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <DetailHeader title={species.name} onBack={onBack} />
      <Box sx={{ flex: 1, overflow: 'auto', pb: 2 }}>
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 2 }}>
          <Chip label={`Speed: ${species.speed} ft`} size="small" color="primary" />
          <Chip label={species.size} size="small" variant="outlined" />
          <Chip label={species.type} size="small" variant="outlined" />
        </Box>

        {species.description && (
          <Typography color="text.secondary" sx={{ fontSize: 13, lineHeight: 1.6, mb: 2, whiteSpace: 'pre-wrap' }}>{species.description}</Typography>
        )}

        {/* Traits with descriptions */}
        {speciesTraits.length > 0 && (
          <>
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Traits</Typography>
            {speciesTraits.map((t) => (
              <Box key={t.index} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                  <Typography color="text.primary" sx={{ fontWeight: 600, fontSize: 13 }}>{t.name}</Typography>
                  {!addedNames.has(t.name) && (
                    <IconButton size="small" color="primary" onClick={() => onAddFeature(t.name, t.description, 'species')} sx={{ p: 0.25 }}>
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  )}
                </Box>
                <Typography color="text.secondary" sx={{ fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{t.description}</Typography>
              </Box>
            ))}
          </>
        )}
        {speciesTraits.length === 0 && species.traits.length > 0 && (
          <>
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Traits</Typography>
            {species.traits.map((t) => (
              <Chip key={t} label={t} size="small" variant="outlined" sx={{ mr: 0.5, mb: 0.5 }} />
            ))}
          </>
        )}

        {/* Subspecies */}
        {subspeciesList.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 13, mb: 1 }}>Subspecies</Typography>
            {subspeciesList.map((ss) => {
              const ssTraits = allTraits.filter((t) => t.speciesRestrictions.includes(ss.name));
              return (
                <Box key={ss.name} sx={{ mb: 2, border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5 }}>
                  <Typography color="text.primary" sx={{ fontWeight: 700, fontSize: 14, mb: 0.5 }}>{ss.name}</Typography>
                  {ss.traits.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 0.75 }}>
                      {ss.traits.map((t) => <Chip key={t} label={t} size="small" variant="outlined" sx={{ height: 22, fontSize: 10 }} />)}
                    </Box>
                  )}
                  {ssTraits.map((t) => (
                    <Box key={t.index} sx={{ mt: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                        <Typography color="text.primary" sx={{ fontWeight: 600, fontSize: 12 }}>{t.name}</Typography>
                        {!addedNames.has(t.name) && (
                          <IconButton size="small" color="primary" onClick={() => onAddFeature(t.name, t.description, 'species')} sx={{ p: 0.25 }}>
                            <AddIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        )}
                      </Box>
                      <Typography color="text.secondary" sx={{ fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{t.description}</Typography>
                    </Box>
                  ))}
                </Box>
              );
            })}
          </>
        )}
      </Box>
    </Box>
  );
}
