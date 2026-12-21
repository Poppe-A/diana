import { InputAdornment, TextField } from '@mui/material';
import { WEIGHT_KG_MAX, WEIGHT_KG_MIN } from '../types';

type Props = {
  value: number | null;
  onChange: (value: number | null) => void;
  onBlur?: () => void;
  disabled?: boolean;
};

export function WeightField({ value, onChange, onBlur, disabled }: Props) {
  return (
    <TextField
      label="Poids"
      type="number"
      fullWidth
      disabled={disabled}
      value={value ?? ''}
      onBlur={onBlur}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === '') {
          onChange(null);
          return;
        }
        const n = Number(raw);
        if (!Number.isFinite(n)) return;
        onChange(Math.round(n * 10) / 10);
      }}
      slotProps={{
        htmlInput: {
          min: WEIGHT_KG_MIN,
          max: WEIGHT_KG_MAX,
          step: 0.1,
          inputMode: 'decimal',
        },
        input: {
          endAdornment: <InputAdornment position="end">kg</InputAdornment>,
        },
      }}
      helperText={`Entre ${WEIGHT_KG_MIN} et ${WEIGHT_KG_MAX} kg`}
    />
  );
}
