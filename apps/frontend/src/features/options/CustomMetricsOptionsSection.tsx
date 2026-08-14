import AddIcon from '@mui/icons-material/Add';
import {
  Alert,
  Button,
  Card,
  CardContent,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import { useAppDispatch } from '../../hooks';
import { setUser } from '../../store/authSlice';
import { createMetric, updateMetricEnabled } from './api';
import {
  MAX_USER_METRICS,
  USER_METRIC_NAME_MAX_LENGTH,
  type UserMetric,
} from './types';

function metricErrorMessage(err: unknown): string {
  if (isAxiosError(err)) {
    const status = err.response?.status;
    const raw = err.response?.data as { message?: string | string[] } | undefined;
    const message = Array.isArray(raw?.message) ? raw.message.join(' ') : raw?.message;
    if (status === 409 || message?.includes('already exists')) {
      return 'Une donnée avec ce nom existe déjà.';
    }
    if (message?.includes('Maximum number')) {
      return `Tu as atteint la limite de ${MAX_USER_METRICS} données personnalisées.`;
    }
  }
  return 'Impossible d’enregistrer cette donnée pour le moment.';
}

type Props = {
  metrics: UserMetric[];
  disabled: boolean;
};

export function CustomMetricsOptionsSection({ metrics, disabled }: Props) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | 'new' | null>(null);

  const atLimit = metrics.length >= MAX_USER_METRICS;
  const trimmedName = name.trim();
  const canSubmit = trimmedName.length > 0 && !atLimit && !disabled && savingId === null;

  const toggle = async (metric: UserMetric, enabled: boolean) => {
    setError(null);
    setSavingId(metric.id);
    try {
      const updated = await updateMetricEnabled(metric.id, enabled);
      dispatch(setUser(updated));
    } catch (err) {
      setError(metricErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  const add = async () => {
    if (!canSubmit) return;
    setError(null);
    setSavingId('new');
    try {
      const updated = await createMetric(trimmedName);
      dispatch(setUser(updated));
      setName('');
    } catch (err) {
      setError(metricErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack spacing={1.5}>
          <Stack spacing={0.5}>
            <Typography variant="subtitle1" fontWeight={600}>
              Données personnalisées
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ajoute un suivi personnel noté de 0 à 10, par exemple la digestion. Il
              apparaîtra dans le bilan du jour tant qu’il est activé.
            </Typography>
          </Stack>

          {metrics.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Aucune donnée personnalisée pour l’instant.
            </Typography>
          ) : (
            metrics.map((metric) => (
              <FormControlLabel
                key={metric.id}
                control={
                  <Switch
                    checked={metric.enabled}
                    disabled={disabled || savingId !== null}
                    onChange={(_, checked) => void toggle(metric, checked)}
                  />
                }
                label={metric.name}
              />
            ))
          )}

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            alignItems={{ sm: 'flex-start' }}
            sx={{ pt: 2 }}
          >
            <TextField
              label="Nom de la donnée"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={disabled || atLimit || savingId !== null}
              slotProps={{ htmlInput: { maxLength: USER_METRIC_NAME_MAX_LENGTH } }}
              helperText={
                atLimit
                  ? `Limite de ${MAX_USER_METRICS} données atteinte.`
                  : `${trimmedName.length}/${USER_METRIC_NAME_MAX_LENGTH}`
              }
              fullWidth
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void add();
                }
              }}
            />
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              disabled={!canSubmit}
              onClick={() => void add()}
              sx={{ flexShrink: 0, height: 56, px: 2 }}
            >
              Ajouter
            </Button>
          </Stack>

          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </CardContent>
    </Card>
  );
}
