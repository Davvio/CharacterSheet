import { describe, it, expect, beforeEach } from 'vitest';
import { useAppStore } from '../../store/store';

describe('Combat Slice', () => {
  let charId: string;

  beforeEach(() => {
    useAppStore.setState({ characters: {}, activeCharacterId: null, openPanels: [], expandedCards: [], recentSections: [] });
    charId = useAppStore.getState().createCharacter();
  });

  describe('HP management', () => {
    it('takes damage reducing currentHp', () => {
      useAppStore.getState().takeDamage(3);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(7);
    });

    it('applies damage to tempHp first', () => {
      useAppStore.getState().setTempHp(5);
      useAppStore.getState().takeDamage(7);
      const combat = useAppStore.getState().characters[charId].combat;
      expect(combat.tempHp).toBe(0);
      expect(combat.currentHp).toBe(8);
    });

    it('does not reduce currentHp below 0', () => {
      useAppStore.getState().takeDamage(999);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(0);
    });

    it('heals hp', () => {
      useAppStore.getState().takeDamage(5);
      useAppStore.getState().healHp(3);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(8);
    });

    it('does not heal above maxHp', () => {
      useAppStore.getState().healHp(999);
      expect(useAppStore.getState().characters[charId].combat.currentHp).toBe(10);
    });
  });

  describe('Death Saves', () => {
    it('adds a success', () => {
      useAppStore.getState().addDeathSaveSuccess();
      expect(useAppStore.getState().characters[charId].combat.deathSaves.successes).toBe(1);
    });

    it('caps successes at 3', () => {
      for (let i = 0; i < 4; i++) useAppStore.getState().addDeathSaveSuccess();
      expect(useAppStore.getState().characters[charId].combat.deathSaves.successes).toBe(3);
    });

    it('resets death saves when healed from 0', () => {
      useAppStore.getState().takeDamage(10);
      useAppStore.getState().addDeathSaveFailure();
      useAppStore.getState().healHp(1);
      const ds = useAppStore.getState().characters[charId].combat.deathSaves;
      expect(ds.successes).toBe(0);
      expect(ds.failures).toBe(0);
    });
  });

  describe('Hit Dice', () => {
    it('uses a hit die', () => {
      useAppStore.getState().useHitDie();
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(1);
    });

    it('does not use more hit dice than total', () => {
      useAppStore.getState().useHitDie();
      useAppStore.getState().useHitDie();
      expect(useAppStore.getState().characters[charId].combat.hitDice.used).toBe(1);
    });
  });
});
