import type { Skill, SavingThrow, Override, InventoryItem } from '../types/character';

export function getModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function getProficiencyBonus(level: number): number {
  return Math.floor((level - 1) / 4) + 2;
}

export function getSkillBonus(skill: Skill, abilityScore: number, level: number): number {
  if (skill.overrideBonus.isOverridden) return skill.overrideBonus.overrideValue;
  const mod = getModifier(abilityScore);
  const prof = getProficiencyBonus(level);
  let bonus = mod;
  if (skill.isProficient) bonus += prof;
  if (skill.isExpertise) bonus += prof;
  return bonus;
}

export function getSavingThrowBonus(save: SavingThrow, abilityScore: number, level: number): number {
  if (save.overrideBonus.isOverridden) return save.overrideBonus.overrideValue;
  const mod = getModifier(abilityScore);
  const prof = getProficiencyBonus(level);
  return save.isProficient ? mod + prof : mod;
}

export function getSpellSaveDC(spellcastingAbilityScore: number, level: number): number {
  return 8 + getProficiencyBonus(level) + getModifier(spellcastingAbilityScore);
}

export function getSpellAttackBonus(spellcastingAbilityScore: number, level: number): number {
  return getProficiencyBonus(level) + getModifier(spellcastingAbilityScore);
}

export function getCarryingCapacity(strScore: number): number {
  return strScore * 15;
}

export function getTotalWeight(items: Pick<InventoryItem, 'quantity' | 'weight'>[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.weight, 0);
}

export function getArmorClass(
  dexScore: number,
  items: InventoryItem[],
  acOverride: Override,
): number {
  if (acOverride.isOverridden) return acOverride.overrideValue;

  const dexMod = getModifier(dexScore);
  const equippedArmor = items.find((i) => i.type === 'armor' && i.equipped);
  const hasShield = items.some((i) => i.type === 'shield' && i.equipped);

  let ac = equippedArmor?.armorAC ? equippedArmor.armorAC + dexMod : 10 + dexMod;
  if (hasShield) ac += 2;
  return ac;
}
