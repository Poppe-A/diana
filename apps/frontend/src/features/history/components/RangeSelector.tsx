import { FormControl, MenuItem, Select } from '@mui/material';
import type { RangeKey } from '../hooks/useHistoryLogs';

type Props = {
  value: RangeKey;
  onChange: (value: RangeKey) => void;
};

const OPTIONS: { value: RangeKey; label: string }[] = [
  { value: '30d', label: '30 jours' },
  { value: '3m', label: '3 mois' },
  { value: '1y', label: '1 an' },
  { value: '3y', label: '3 ans' },
];

export function RangeSelector({ value, onChange }: Props) {
  return (
    <FormControl size="small" sx={{ minWidth: 112, flexShrink: 0 }}>
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value as RangeKey)}
        displayEmpty
        inputProps={{ 'aria-label': 'Période de l’historique' }}
        sx={{
          height: 34,
          fontSize: '0.8125rem',
          borderRadius: 0.5,
          '& .MuiSelect-select': {
            py: 0.75,
            pl: 1.25,
            pr: 3.5,
          },
        }}
      >
        {OPTIONS.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
