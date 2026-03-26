import { describe, it, expect } from 'vitest';
import { parseDiceExpression, rollDice } from '../../utils/dice';

describe('parseDiceExpression', () => {
  it('parses simple roll: 1d20', () => {
    expect(parseDiceExpression('1d20')).toEqual({ count: 1, sides: 20, modifier: 0 });
  });

  it('parses with modifier: 2d6+4', () => {
    expect(parseDiceExpression('2d6+4')).toEqual({ count: 2, sides: 6, modifier: 4 });
  });

  it('parses negative modifier: 1d20-2', () => {
    expect(parseDiceExpression('1d20-2')).toEqual({ count: 1, sides: 20, modifier: -2 });
  });

  it('parses shorthand: d20', () => {
    expect(parseDiceExpression('d20')).toEqual({ count: 1, sides: 20, modifier: 0 });
  });

  it('returns null for invalid input', () => {
    expect(parseDiceExpression('abc')).toBeNull();
  });
});

describe('rollDice', () => {
  it('returns correct number of individual rolls', () => {
    const result = rollDice({ count: 3, sides: 6, modifier: 0 });
    expect(result.rolls).toHaveLength(3);
    expect(result.rolls.every((r) => r >= 1 && r <= 6)).toBe(true);
  });

  it('applies modifier to total', () => {
    const result = rollDice({ count: 1, sides: 1, modifier: 5 });
    expect(result.total).toBe(6);
  });

  it('generates valid expression string', () => {
    const result = rollDice({ count: 2, sides: 6, modifier: 4 });
    expect(result.expression).toBe('2d6+4');
  });

  it('handles negative modifier in expression', () => {
    const result = rollDice({ count: 1, sides: 20, modifier: -2 });
    expect(result.expression).toBe('1d20-2');
  });

  it('handles no modifier in expression', () => {
    const result = rollDice({ count: 1, sides: 20, modifier: 0 });
    expect(result.expression).toBe('1d20');
  });
});
