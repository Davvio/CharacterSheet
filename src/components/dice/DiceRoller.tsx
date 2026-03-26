import { useState, useCallback } from 'react';
import { Box, Typography, TextField, IconButton, Grid, Chip, List, ListItem, ListItemText } from '@mui/material';
import { Casino as RollIcon } from '@mui/icons-material';
import DiceAnimation from './DiceAnimation';
import { parseDiceExpression, rollDice, type DiceResult } from '../../utils/dice';

const QUICK_DICE = [
  { label: 'd4', sides: 4 },
  { label: 'd6', sides: 6 },
  { label: 'd8', sides: 8 },
  { label: 'd10', sides: 10 },
  { label: 'd12', sides: 12 },
  { label: 'd20', sides: 20 },
  { label: 'd100', sides: 100 },
];

export default function DiceRoller() {
  const [lastResult, setLastResult] = useState<DiceResult | null>(null);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<DiceResult[]>([]);
  const [customExpr, setCustomExpr] = useState('');

  const doRoll = useCallback((count: number, sides: number, modifier: number) => {
    setRolling(true);
    const result = rollDice({ count, sides, modifier });
    setTimeout(() => {
      setLastResult(result);
      setRolling(false);
      setHistory((prev) => [result, ...prev].slice(0, 10));
    }, 100);
  }, []);

  const handleQuickRoll = (sides: number) => doRoll(1, sides, 0);

  const handleCustomRoll = () => {
    const parsed = parseDiceExpression(customExpr);
    if (parsed) {
      doRoll(parsed.count, parsed.sides, parsed.modifier);
      setCustomExpr('');
    }
  };

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto' }}>
      <DiceAnimation result={lastResult?.total ?? null} rolling={rolling} />

      {lastResult && (
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography
            variant="h3"
            fontWeight={700}
            color={lastResult.isNat20 ? 'success.main' : lastResult.isNat1 ? 'error.main' : 'primary.main'}
          >
            {lastResult.total}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {lastResult.expression}
            {lastResult.rolls.length > 1 && ` (${lastResult.rolls.join('+')}${lastResult.modifier ? (lastResult.modifier > 0 ? '+' : '') + lastResult.modifier : ''})`}
          </Typography>
          {lastResult.isNat20 && <Chip label="NAT 20!" color="success" size="small" sx={{ mt: 0.5 }} />}
          {lastResult.isNat1 && <Chip label="NAT 1" color="error" size="small" sx={{ mt: 0.5 }} />}
        </Box>
      )}

      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: 1.5, fontSize: 11 }}>
        Quick Roll
      </Typography>
      <Grid container spacing={1} sx={{ mb: 2 }}>
        {QUICK_DICE.map((d) => (
          <Grid key={d.label} size={{ xs: 3 }}>
            <Box
              onClick={() => handleQuickRoll(d.sides)}
              sx={{
                textAlign: 'center',
                p: 1.5,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                cursor: 'pointer',
                '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                transition: '0.15s',
              }}
            >
              <Typography variant="body2" fontWeight={600}>{d.label}</Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: 1.5, fontSize: 11 }}>
        Custom Roll
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <TextField
          value={customExpr}
          onChange={(e) => setCustomExpr(e.target.value)}
          placeholder="2d6+4"
          size="small"
          fullWidth
          onKeyDown={(e) => { if (e.key === 'Enter') handleCustomRoll(); }}
        />
        <IconButton onClick={handleCustomRoll} color="primary" disabled={!parseDiceExpression(customExpr)}>
          <RollIcon />
        </IconButton>
      </Box>

      {history.length > 0 && (
        <>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase', letterSpacing: 1.5, fontSize: 11 }}>
            History
          </Typography>
          <List dense disablePadding>
            {history.map((r, i) => (
              <ListItem key={i} disableGutters>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">{r.expression}</Typography>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color={r.isNat20 ? 'success.main' : r.isNat1 ? 'error.main' : 'text.primary'}
                      >
                        {r.isNat20 ? 'NAT 20!' : r.isNat1 ? 'NAT 1' : r.total}
                      </Typography>
                    </Box>
                  }
                  secondary={r.rolls.length > 1 ? `(${r.rolls.join(', ')})${r.modifier ? ` ${r.modifier > 0 ? '+' : ''}${r.modifier}` : ''}` : undefined}
                />
              </ListItem>
            ))}
          </List>
        </>
      )}
    </Box>
  );
}
