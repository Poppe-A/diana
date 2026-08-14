import {
  Alert,
  Card,
  CardContent,
  FormControlLabel,
  Stack,
  Switch,
} from '@mui/material';
import { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { setUser } from '../../store/authSlice';
import { updateOptions } from './api';
import { CustomMetricsOptionsSection } from './CustomMetricsOptionsSection';
import type { UpdateUserOptionsPayload } from './types';

export function DailyFormOptionsPage() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  if (!user) return null;

  const options = user.options;
  const metrics = user.metrics ?? [];
  const savingBuiltIn = savingKey !== null;

  const toggle = async (key: keyof UpdateUserOptionsPayload, checked: boolean) => {
    setError(null);
    setSavingKey(key);
    try {
      const updated = await updateOptions({ [key]: checked });
      dispatch(setUser(updated));
    } catch {
      setError('Impossible d’enregistrer cette option pour le moment.');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <AppLayout
      title="Formulaire quotidien"
      subtitle="Ces réglages influencent le contenu de ton bilan du jour."
      backTo="/options"
      backLabel="Retour aux options"
    >
      <Stack spacing={2}>
        <Card variant="outlined">
          <CardContent>
            <Stack spacing={1}>
              <FormControlLabel
                control={
                  <Switch
                    checked={options.trackPeriod}
                    disabled={savingBuiltIn}
                    onChange={(_, checked) => void toggle('trackPeriod', checked)}
                  />
                }
                label="Cycle menstruel"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={options.trackAnxiety}
                    disabled={savingBuiltIn}
                    onChange={(_, checked) => void toggle('trackAnxiety', checked)}
                  />
                }
                label="Anxiété"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={options.trackSleep}
                    disabled={savingBuiltIn}
                    onChange={(_, checked) => void toggle('trackSleep', checked)}
                  />
                }
                label="Sommeil"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={options.trackRestingHeartRate}
                    disabled={savingBuiltIn}
                    onChange={(_, checked) => void toggle('trackRestingHeartRate', checked)}
                  />
                }
                label="Fréquence cardiaque au repos"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={options.trackWeight}
                    disabled={savingBuiltIn}
                    onChange={(_, checked) => void toggle('trackWeight', checked)}
                  />
                }
                label="Poids"
              />

              {error && <Alert severity="error">{error}</Alert>}
            </Stack>
          </CardContent>
        </Card>

        <CustomMetricsOptionsSection metrics={metrics} disabled={savingBuiltIn} />
      </Stack>
    </AppLayout>
  );
}
