import { Box, Typography } from '@mui/material';

interface NumericInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'small' | 'medium' | 'large';
  label?: string;
  color?: string;
}

const SIZES = {
  small: { fontSize: 14, width: 36, py: 0.25 },
  medium: { fontSize: 20, width: 48, py: 0.5 },
  large: { fontSize: 28, width: 56, py: 0.5 },
};

export default function NumericInput({ value, onChange, min, max, size = 'medium', label, color }: NumericInputProps) {
  const s = SIZES[size];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = parseInt(e.target.value) || 0;
    if (min !== undefined) v = Math.max(min, v);
    if (max !== undefined) v = Math.min(max, v);
    onChange(v);
  };

  return (
    <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      {label && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: 1, lineHeight: 1, mb: 0.25 }}
        >
          {label}
        </Typography>
      )}
      <Box
        component="input"
        type="number"
        value={value}
        onChange={handleChange}
        sx={{
          width: s.width,
          fontSize: s.fontSize,
          fontWeight: 700,
          fontFamily: 'inherit',
          textAlign: 'center',
          border: 'none',
          outline: 'none',
          background: 'transparent',
          color: color || 'inherit',
          py: s.py,
          px: 0.5,
          borderRadius: 0.5,
          /* Hide spinner arrows */
          'MozAppearance': 'textfield',
          '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
            WebkitAppearance: 'none',
            margin: 0,
          },
          '&:hover': {
            bgcolor: 'action.hover',
          },
          '&:focus': {
            bgcolor: 'action.selected',
          },
        }}
      />
    </Box>
  );
}
