export interface DiceExpression {
  count: number;
  sides: number;
  modifier: number;
}

export interface DiceResult {
  rolls: number[];
  total: number;
  modifier: number;
  expression: string;
  isNat20: boolean;
  isNat1: boolean;
}

export function parseDiceExpression(input: string): DiceExpression | null {
  const match = input.trim().match(/^(\d*)d(\d+)([+-]\d+)?$/i);
  if (!match) return null;
  return {
    count: match[1] ? parseInt(match[1]) : 1,
    sides: parseInt(match[2]),
    modifier: match[3] ? parseInt(match[3]) : 0,
  };
}

export function rollDice(expr: DiceExpression): DiceResult {
  const rolls: number[] = [];
  for (let i = 0; i < expr.count; i++) {
    rolls.push(Math.floor(Math.random() * expr.sides) + 1);
  }
  const sum = rolls.reduce((a, b) => a + b, 0);
  const total = sum + expr.modifier;
  const isSingleD20 = expr.count === 1 && expr.sides === 20;

  return {
    rolls,
    total,
    modifier: expr.modifier,
    expression: `${expr.count}d${expr.sides}${expr.modifier > 0 ? '+' + expr.modifier : expr.modifier < 0 ? String(expr.modifier) : ''}`,
    isNat20: isSingleD20 && rolls[0] === 20,
    isNat1: isSingleD20 && rolls[0] === 1,
  };
}
