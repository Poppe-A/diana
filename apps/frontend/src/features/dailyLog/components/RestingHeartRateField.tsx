import { InputAdornment, TextField } from '@mui/material';
import { RESTING_HEART_RATE_MAX, RESTING_HEART_RATE_MIN } from '../types';

type Props = {
  value: number | null;
  onChange: (value: number | null) => void;
  onBlur?: () => void;
  disabled?: boolean;
};

export function RestingHeartRateField({ value, onChange, onBlur, disabled }: Props) {
  return (
    <TextField
      label="FC au repos"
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
        onChange(Math.round(n));
      }}
      sx={{
        '& input[type=number]': {
          MozAppearance: 'textfield',
          '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
            WebkitAppearance: 'none',
            margin: 0,
          },
        },
      }}
      slotProps={{
        htmlInput: {
          min: RESTING_HEART_RATE_MIN,
          max: RESTING_HEART_RATE_MAX,
          step: 1,
          inputMode: 'numeric',
        },
        input: {
          endAdornment: <InputAdornment position="end">bpm</InputAdornment>,
        },
      }}
      helperText={`Entre ${RESTING_HEART_RATE_MIN} et ${RESTING_HEART_RATE_MAX} bpm`}
    />
  );
}
