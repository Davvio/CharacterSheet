import { Box, Typography, IconButton, TextField } from '@mui/material';
import { Lock as LockIcon, LockOpen as LockOpenIcon } from '@mui/icons-material';
import type { Override } from '../../types/character';

interface OverridableValueProps {
  label: string;
  calculatedValue: number;
  override: Override;
  onOverrideChange: (override: Override) => void;
}

export default function OverridableValue({ label, calculatedValue, override, onOverrideChange }: OverridableValueProps) {
  const displayValue = override.isOverridden ? override.overrideValue : calculatedValue;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Typography variant="body2" sx={{ minWidth: 30, textAlign: 'right', fontWeight: 600 }}>
        {displayValue >= 0 ? `+${displayValue}` : displayValue}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
        {label}
      </Typography>
      <IconButton
        size="small"
        onClick={() => onOverrideChange(override.isOverridden
          ? { isOverridden: false, overrideValue: 0 }
          : { isOverridden: true, overrideValue: calculatedValue }
        )}
        title={override.isOverridden ? 'Using manual override' : 'Using calculated value'}
        sx={{ p: 0.25 }}
      >
        {override.isOverridden ? <LockIcon fontSize="small" color="warning" /> : <LockOpenIcon fontSize="small" />}
      </IconButton>
      {override.isOverridden && (
        <TextField
          type="number"
          value={override.overrideValue}
          onChange={(e) => onOverrideChange({ isOverridden: true, overrideValue: Number(e.target.value) })}
          size="small"
          sx={{ width: 60 }}
          slotProps={{ htmlInput: { style: { padding: '4px 8px' } } }}
        />
      )}
    </Box>
  );
}
