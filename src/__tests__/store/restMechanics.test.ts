import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';

describe('Rest Mechanics', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [], recentSections: [] });
    charId = useAppStore.getState().createCharacter();
    useAppStore.getState().updateIdentity({ level: 5 });
    useAppStore.getState().setMaxHp(40);
    useAppStore.getState().takeDamage(20);
    useAppStore.getState().setHitDice(5, 'd10');
    useAppStore.getState().setSpellSlots([
      { level: 1, max: 4, used: 3 },
      { level: 2, max: 3, used: 2 },
    ]);
    useAppStore.getState().addFeature({
      id: 'second-wind', name: 'Second Wind', source: 'class',
      description: '', usesMax: 1, usesRemaining: 0, rechargeOn: 'short',
    });
    useAppStore.getState().addFeature({
      id: 'action-surge', name: 'Action Surge', source: 'class',
      description: '', usesMax: 1, usesRemaining: 0, rechargeOn: 'short',
    });
    useAppStore.getState().addFeature({
      id: 'indomitable', name: 'Indomitable', source: 'class',
      description: '', usesMax: 1, usesRemaining: 0, rechargeOn: 'long',
    });
  });

  describe('Short Rest', () => {
    it('resets features with rechargeOn short', () => {
      useAppStore.getState().shortRest(0);
      const features = useAppStore.getState().characters[charId].features;
      expect(features.find((f) => f.id === 'second-wind')!.usesRemaining).toBe(1);
      expect(features.find((f) => f.id === 'action-surge')!.usesRemaining).toBe(1);
      expect(features.find((f) => f.id === 'indomitable')!.usesRemaining).toBe(0);
    });

    it('spends hit dice', () => {
      useAppStore.getState().shortRest(2);
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(2);
    });

    it('does not spend more hit dice than available', () => {
      useAppStore.getState().shortRest(10);
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(5);
    });
  });

  describe('Long Rest', () => {
    it('restores HP to max', () => {
      useAppStore.getState().longRest();
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(40);
    });

    it('recovers half hit dice rounded up', () => {
      useAppStore.getState().shortRest(3);
      useAppStore.getState().longRest();
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(0);
    });

    it('resets all spell slots', () => {
      useAppStore.getState().longRest();
      const slots = useAppStore.getState().characters[charId].spells.spellSlots;
      expect(slots[0].used).toBe(0);
      expect(slots[1].used).toBe(0);
    });

    it('resets features with rechargeOn short and long', () => {
      useAppStore.getState().longRest();
      const features = useAppStore.getState().characters[charId].features;
      expect(features.find((f) => f.id === 'second-wind')!.usesRemaining).toBe(1);
      expect(features.find((f) => f.id === 'indomitable')!.usesRemaining).toBe(1);
    });
  });
});
