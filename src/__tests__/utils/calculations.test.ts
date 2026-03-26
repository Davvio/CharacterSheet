import { describe, it, expect } from 'vitest';
import {
  getModifier,
  getProficiencyBonus,
  getSkillBonus,
  getSavingThrowBonus,
  getSpellSaveDC,
  getSpellAttackBonus,
  getCarryingCapacity,
  getTotalWeight,
  getArmorClass,
} from '../../utils/calculations';
import type { Skill, SavingThrow, Override, InventoryItem } from '../../types/character';

const noOverride: Override = { isOverridden: false, overrideValue: 0 };

describe('getModifier', () => {
  it('returns -1 for score 8', () => {
    expect(getModifier(8)).toBe(-1);
  });

  it('returns 0 for score 10', () => {
    expect(getModifier(10)).toBe(0);
  });

  it('returns 0 for score 11', () => {
    expect(getModifier(11)).toBe(0);
  });

  it('returns 3 for score 16', () => {
    expect(getModifier(16)).toBe(3);
  });

  it('returns 5 for score 20', () => {
    expect(getModifier(20)).toBe(5);
  });

  it('returns -5 for score 1', () => {
    expect(getModifier(1)).toBe(-5);
  });
});

describe('getProficiencyBonus', () => {
  it('returns 2 for level 1', () => {
    expect(getProficiencyBonus(1)).toBe(2);
  });

  it('returns 2 for level 4', () => {
    expect(getProficiencyBonus(4)).toBe(2);
  });

  it('returns 3 for level 5', () => {
    expect(getProficiencyBonus(5)).toBe(3);
  });

  it('returns 4 for level 9', () => {
    expect(getProficiencyBonus(9)).toBe(4);
  });

  it('returns 6 for level 17', () => {
    expect(getProficiencyBonus(17)).toBe(6);
  });

  it('returns 6 for level 20', () => {
    expect(getProficiencyBonus(20)).toBe(6);
  });
});

describe('getSkillBonus', () => {
  const baseSkill: Skill = {
    name: 'Athletics',
    ability: 'str',
    isProficient: false,
    isExpertise: false,
    overrideBonus: noOverride,
  };

  it('returns just ability modifier when not proficient', () => {
    expect(getSkillBonus(baseSkill, 16, 1)).toBe(3);
  });

  it('adds proficiency bonus when proficient', () => {
    expect(getSkillBonus({ ...baseSkill, isProficient: true }, 16, 1)).toBe(5);
  });

  it('adds double proficiency for expertise', () => {
    expect(getSkillBonus({ ...baseSkill, isProficient: true, isExpertise: true }, 16, 1)).toBe(7);
  });

  it('returns override value when overridden', () => {
    const skill = { ...baseSkill, overrideBonus: { isOverridden: true, overrideValue: 10 } };
    expect(getSkillBonus(skill, 16, 1)).toBe(10);
  });
});

describe('getSavingThrowBonus', () => {
  const baseSave: SavingThrow = {
    ability: 'str',
    isProficient: false,
    overrideBonus: noOverride,
  };

  it('returns ability modifier when not proficient', () => {
    expect(getSavingThrowBonus(baseSave, 14, 1)).toBe(2);
  });

  it('adds proficiency when proficient', () => {
    expect(getSavingThrowBonus({ ...baseSave, isProficient: true }, 14, 5)).toBe(5);
  });

  it('returns override when set', () => {
    const save = { ...baseSave, overrideBonus: { isOverridden: true, overrideValue: 8 } };
    expect(getSavingThrowBonus(save, 14, 1)).toBe(8);
  });
});

describe('getSpellSaveDC', () => {
  it('calculates 8 + proficiency + ability modifier', () => {
    expect(getSpellSaveDC(16, 5)).toBe(14);
  });

  it('works at level 1 with low ability', () => {
    expect(getSpellSaveDC(10, 1)).toBe(10);
  });
});

describe('getSpellAttackBonus', () => {
  it('calculates proficiency + ability modifier', () => {
    expect(getSpellAttackBonus(16, 5)).toBe(6);
  });
});

describe('getCarryingCapacity', () => {
  it('returns STR * 15', () => {
    expect(getCarryingCapacity(16)).toBe(240);
  });
});

describe('getTotalWeight', () => {
  it('sums quantity * weight for all items', () => {
    const items: Pick<InventoryItem, 'quantity' | 'weight'>[] = [
      { quantity: 1, weight: 3 },
      { quantity: 2, weight: 5 },
      { quantity: 10, weight: 0.1 },
    ];
    expect(getTotalWeight(items)).toBeCloseTo(14);
  });

  it('returns 0 for empty inventory', () => {
    expect(getTotalWeight([])).toBe(0);
  });
});

describe('getArmorClass', () => {
  it('returns 10 + DEX mod with no armor', () => {
    expect(getArmorClass(14, [], noOverride)).toBe(12);
  });

  it('uses armor AC + DEX mod when armor is equipped', () => {
    const items: InventoryItem[] = [
      { id: '1', name: 'Chain Mail', quantity: 1, weight: 55, equipped: true, description: '', type: 'armor', armorAC: 16 },
    ];
    expect(getArmorClass(14, items, noOverride)).toBe(18);
  });

  it('adds 2 for equipped shield', () => {
    const items: InventoryItem[] = [
      { id: '1', name: 'Shield', quantity: 1, weight: 6, equipped: true, description: '', type: 'shield' },
    ];
    expect(getArmorClass(14, items, noOverride)).toBe(14);
  });

  it('returns override value when overridden', () => {
    const override: Override = { isOverridden: true, overrideValue: 20 };
    expect(getArmorClass(14, [], override)).toBe(20);
  });
});
