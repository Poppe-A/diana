import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { saveDailyLog } from '../api';
import {
  draftFromLog,
  draftToSavePayload,
  draftToWizardSavePayload,
  type DailyLogDraft,
  type WizardSaveStep,
} from '../dailyLogPayload';
import {
  RESTING_HEART_RATE_MAX,
  RESTING_HEART_RATE_MIN,
  SENSATION_MAX,
  SENSATION_MIN,
  SLEEP_QUALITY_MAX,
  SLEEP_QUALITY_MIN,
  WEIGHT_KG_MAX,
  WEIGHT_KG_MIN,
} from '../types';
import { AnxietySlider } from './AnxietySlider';
import { PhysicalPainCard } from '../../physicalPain/components/PhysicalPainCard';
import { RestingHeartRateField } from './RestingHeartRateField';
import { SensationSlider } from './SensationSlider';
import { SleepSlider } from './SleepSlider';
import { WeightField } from './WeightField';
import { WizardPeriodStep } from './WizardPeriodStep';
import { MetricLevelSlider } from './MetricLevelSlider';
import { useAppSelector } from '../../../hooks';

const STEPS = [
  'sensation',
  'anxiety',
  'sleep',
  'heartRate',
  'weight',
  'customMetrics',
  'period',
  'pains',
  'comment',
] as const;
type Step = (typeof STEPS)[number];

const STEP_LABELS: Record<Step, string> = {
  sensation: 'Ressenti global',
  anxiety: 'Niveau d’anxiété',
  sleep: 'Sommeil',
  heartRate: 'Fréquence cardiaque au repos',
  weight: 'Poids',
  customMetrics: 'Données personnalisées',
  period: 'Règles',
  pains: 'Douleurs physiques',
  comment: 'Commentaire',
};

type DailyFormVisibility = {
  showPeriodStep?: boolean;
  showAnxietyStep?: boolean;
  showSleepStep?: boolean;
  showHeartRateStep?: boolean;
  showWeightStep?: boolean;
  showCustomMetricsStep?: boolean;
};

type Props = {
  date: string;
  onComplete: () => void;
} & DailyFormVisibility;

function stepIndexOf(step: Step): number {
  return STEPS.indexOf(step);
}

function isWizardSaveStep(step: Step): step is WizardSaveStep {
  return step !== 'pains';
}

function buildActiveSteps({
  showPeriodStep,
  showAnxietyStep,
  showSleepStep,
  showHeartRateStep,
  showWeightStep,
  showCustomMetricsStep,
}: Required<DailyFormVisibility>): Step[] {
  return STEPS.filter((step) => {
    if (step === 'period') return showPeriodStep;
    if (step === 'anxiety') return showAnxietyStep;
    if (step === 'sleep') return showSleepStep;
    if (step === 'heartRate') return showHeartRateStep;
    if (step === 'weight') return showWeightStep;
    if (step === 'customMetrics') return showCustomMetricsStep;
    return true;
  });
}

function isHeartRateValid(value: number | null): boolean {
  if (value === null) return true;
  return value >= RESTING_HEART_RATE_MIN && value <= RESTING_HEART_RATE_MAX;
}

function isWeightValid(value: number | null): boolean {
  if (value === null) return true;
  return value >= WEIGHT_KG_MIN && value <= WEIGHT_KG_MAX;
}

export function DailyLogWizard({
  date,
  onComplete,
  showPeriodStep = true,
  showAnxietyStep = true,
  showSleepStep = true,
  showHeartRateStep = true,
  showWeightStep = true,
  showCustomMetricsStep,
}: Props) {
  const metrics = useAppSelector((s) => s.auth.user?.metrics ?? []);
  const enabledMetrics = useMemo(
    () => metrics.filter((metric) => metric.enabled),
    [metrics],
  );
  const includeCustomMetrics = showCustomMetricsStep ?? enabledMetrics.length > 0;
  const activeSteps = useMemo(
    () =>
      buildActiveSteps({
        showPeriodStep,
        showAnxietyStep,
        showSleepStep,
        showHeartRateStep,
        showWeightStep,
        showCustomMetricsStep: includeCustomMetrics,
      }),
    [
      showPeriodStep,
      showAnxietyStep,
      showSleepStep,
      showHeartRateStep,
      showWeightStep,
      includeCustomMetrics,
    ],
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [maxSavedStepIndex, setMaxSavedStepIndex] = useState(-1);
  const [draft, setDraft] = useState<DailyLogDraft>({
    sensation: 5,
    anxietyLevel: 0,
    sleepQuality: 0,
    restingHeartRate: null,
    weightKg: null,
    comment: '',
    isPeriodDay: false,
    periodFlow: '',
    metricValues: {},
  });
  const [periodAnswered, setPeriodAnswered] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const step = activeSteps[stepIndex];
  const stepNumber = stepIndex + 1;
  const canGoPrevious = stepIndex > 0;
  const hasCompletedLaterSteps = stepIndex < maxSavedStepIndex;

  useEffect(() => {
    if (step === 'period' && maxSavedStepIndex >= STEPS.indexOf('period')) {
      setPeriodAnswered(true);
    }
  }, [step, maxSavedStepIndex]);

  const updateDraft = (update: Partial<DailyLogDraft>) => {
    setDraft((current) => ({ ...current, ...update }));
  };

  const persistStep = async (completedStep: WizardSaveStep, nextDraft: DailyLogDraft) => {
    const completedIndex = stepIndexOf(completedStep);
    const useFullPayload = maxSavedStepIndex > completedIndex;

    setSaving(true);
    setError(null);
    try {
      const saved = await saveDailyLog(
        date,
        useFullPayload
          ? draftToSavePayload(nextDraft, metrics)
          : draftToWizardSavePayload(completedStep, nextDraft, metrics),
      );
      setDraft(draftFromLog(saved));
      setMaxSavedStepIndex((prev) => Math.max(prev, completedIndex));
      return true;
    } catch {
      setError('Impossible d’enregistrer pour le moment. Réessaie plus tard.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const goToStep = (index: number) => {
    setError(null);
    setStepIndex(index);
  };

  const goPrevious = () => {
    if (!canGoPrevious) return;
    goToStep(stepIndex - 1);
  };

  const goNext = async () => {
    if (!isWizardSaveStep(step)) return;
    const ok = await persistStep(step, draft);
    if (!ok) return;
    goToStep(stepIndex + 1);
  };

  const finishCommentStep = async () => {
    const ok = await persistStep('comment', draft);
    if (!ok) return;
    onComplete();
  };

  const renderNavButtons = (nextLabel: string, onNext: () => void, nextDisabled = false) => (
    <Stack direction="row" spacing={1.5}>
      {canGoPrevious ? (
        <Button
          variant="outlined"
          size="large"
          disabled={saving}
          onClick={goPrevious}
          sx={{ flex: 1 }}
        >
          Précédent
        </Button>
      ) : null}
      <Button
        variant="contained"
        size="large"
        disabled={saving || nextDisabled}
        onClick={() => void onNext()}
        sx={{ flex: 1 }}
      >
        {nextLabel}
      </Button>
    </Stack>
  );

  const renderStepHeader = () => (
    <Stack spacing={0.5}>
      <Typography variant="caption" color="text.secondary" textAlign="center">
        Étape {stepNumber} sur {activeSteps.length}
      </Typography>
      <Typography variant="h6" id="daily-log-wizard-title" textAlign="center">
        {STEP_LABELS[step]}
      </Typography>
    </Stack>
  );

  if (step === 'pains') {
    return (
      <Stack spacing={2}>
        {renderStepHeader()}
        <PhysicalPainCard date={date} />
        <Stack spacing={2} sx={{ mt: 2 }}>
          {renderNavButtons(
            hasCompletedLaterSteps ? 'Étape suivante' : 'Suivant',
            () => goToStep(stepIndex + 1),
          )}
        </Stack>
      </Stack>
    );
  }

  if (step === 'comment') {
    return (
      <Card variant="outlined" component="section" aria-labelledby="daily-log-wizard-title">
        <CardContent>
          <Stack spacing={3}>
            {renderStepHeader()}
            <TextField
              label="Commentaire (optionnel)"
              multiline
              minRows={4}
              placeholder="Comment se sent ton corps aujourd’hui ?"
              value={draft.comment}
              onChange={(e) => updateDraft({ comment: e.target.value })}
              fullWidth
            />
            {error && <Alert severity="error">{error}</Alert>}
            {renderNavButtons('Terminer mon bilan', finishCommentStep)}
          </Stack>
        </CardContent>
      </Card>
    );
  }

  if (step === 'period') {
    return (
      <Card variant="outlined" component="section" aria-labelledby="daily-log-wizard-title">
        <CardContent>
          <Stack spacing={3}>
            {renderStepHeader()}
            <WizardPeriodStep
              draft={draft}
              periodAnswered={periodAnswered}
              visible={showPeriodStep}
              onChange={(update) => {
                setPeriodAnswered(true);
                updateDraft(update);
              }}
            />
            {error && <Alert severity="error">{error}</Alert>}
            <Stack spacing={2} sx={{ mt: 2 }}>
              {renderNavButtons(
                hasCompletedLaterSteps ? 'Étape suivante' : 'Suivant',
                goNext,
                !periodAnswered,
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  const nextDisabled =
    (step === 'heartRate' && !isHeartRateValid(draft.restingHeartRate)) ||
    (step === 'weight' && !isWeightValid(draft.weightKg));

  return (
    <Card variant="outlined" component="section" aria-labelledby="daily-log-wizard-title">
      <CardContent>
        <Stack spacing={3}>
          {renderStepHeader()}

          <Box>
            {step === 'sensation' && (
              <Stack spacing={2}>
                <Typography variant="body2" color="text.secondary">
                  Échelle de {SENSATION_MIN} (mal-être) à {SENSATION_MAX} (bien-être). 5 = neutre.
                </Typography>
                <SensationSlider
                  value={draft.sensation}
                  onChange={(sensation) => updateDraft({ sensation })}
                />
              </Stack>
            )}
            {step === 'anxiety' && (
              <AnxietySlider
                value={draft.anxietyLevel}
                onChange={(anxietyLevel) => updateDraft({ anxietyLevel })}
              />
            )}
            {step === 'sleep' && (
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  Échelle de {SLEEP_QUALITY_MIN} (très mauvais) à {SLEEP_QUALITY_MAX} (excellent).
                </Typography>
                <SleepSlider
                  value={draft.sleepQuality}
                  onChange={(sleepQuality) => updateDraft({ sleepQuality })}
                />
              </Stack>
            )}
            {step === 'heartRate' && (
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  Laisse vide si tu ne mesures pas aujourd’hui.
                </Typography>
                <RestingHeartRateField
                  value={draft.restingHeartRate}
                  onChange={(restingHeartRate) => updateDraft({ restingHeartRate })}
                />
              </Stack>
            )}
            {step === 'weight' && (
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  Laisse vide si tu ne mesures pas aujourd’hui.
                </Typography>
                <WeightField
                  value={draft.weightKg}
                  onChange={(weightKg) => updateDraft({ weightKg })}
                />
              </Stack>
            )}
            {step === 'customMetrics' && (
              <Stack spacing={3}>
                <Typography variant="body2" color="text.secondary">
                  Note chaque suivi de 0 (faible) à 10 (élevé).
                </Typography>
                {enabledMetrics.map((metric) => (
                  <Stack key={metric.id} spacing={1}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {metric.name}
                    </Typography>
                    <MetricLevelSlider
                      value={draft.metricValues[metric.id] ?? 0}
                      onChange={(level) =>
                        updateDraft({
                          metricValues: {
                            ...draft.metricValues,
                            [metric.id]: level,
                          },
                        })
                      }
                    />
                  </Stack>
                ))}
              </Stack>
            )}
          </Box>

          {error && <Alert severity="error">{error}</Alert>}

          {renderNavButtons(
            hasCompletedLaterSteps ? 'Étape suivante' : 'Suivant',
            goNext,
            nextDisabled,
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
