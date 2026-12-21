import type { SaveDailyLogPayload } from './api';
import type { DailyLogView, PeriodFlowLevel, UserMetricValueView } from './types';
import type { UserMetric } from '../options/types';

export type DailyLogDraft = {
  sensation: number;
  anxietyLevel: number;
  sleepQuality: number;
  restingHeartRate: number | null;
  weightKg: number | null;
  comment: string;
  isPeriodDay: boolean;
  periodFlow: '' | PeriodFlowLevel;
  metricValues: Record<number, number>;
};

export const EMPTY_DAILY_LOG_DRAFT: DailyLogDraft = {
  sensation: 5,
  anxietyLevel: 0,
  sleepQuality: 0,
  restingHeartRate: null,
  weightKg: null,
  comment: '',
  isPeriodDay: false,
  periodFlow: '',
  metricValues: {},
};

function metricValuesFromLog(log: DailyLogView | null | undefined): Record<number, number> {
  const out: Record<number, number> = {};
  for (const value of log?.metricValues ?? []) {
    out[value.metricId] = value.level;
  }
  return out;
}

export function metricValuesToPayload(
  metricValues: Record<number, number>,
  metrics: UserMetric[] | undefined,
): UserMetricValueView[] | undefined {
  const enabled = (metrics ?? []).filter((metric) => metric.enabled);
  if (enabled.length === 0) return undefined;
  return enabled.map((metric) => ({
    metricId: metric.id,
    level: metricValues[metric.id] ?? 0,
  }));
}

export function draftFromLog(log: DailyLogView | null | undefined): DailyLogDraft {
  if (!log) return { ...EMPTY_DAILY_LOG_DRAFT, metricValues: {} };
  return {
    sensation: log.sensation,
    anxietyLevel: log.anxietyLevel ?? 0,
    sleepQuality: log.sleepQuality ?? 0,
    restingHeartRate: log.restingHeartRate ?? null,
    weightKg: log.weightKg ?? null,
    comment: log.comment ?? '',
    isPeriodDay: log.isPeriodDay,
    periodFlow: log.periodFlow ?? '',
    metricValues: metricValuesFromLog(log),
  };
}

export function draftToSavePayload(
  draft: DailyLogDraft,
  metrics?: UserMetric[],
): SaveDailyLogPayload {
  return {
    sensation: draft.sensation,
    anxietyLevel: draft.anxietyLevel,
    sleepQuality: draft.sleepQuality,
    restingHeartRate: draft.restingHeartRate,
    weightKg: draft.weightKg,
    comment: draft.comment || undefined,
    isPeriodDay: draft.isPeriodDay,
    ...(draft.isPeriodDay && draft.periodFlow ? { periodFlow: draft.periodFlow } : {}),
    metricValues: metricValuesToPayload(draft.metricValues, metrics),
  };
}

const WIZARD_SAVE_STEPS = [
  'sensation',
  'anxiety',
  'sleep',
  'heartRate',
  'weight',
  'customMetrics',
  'period',
  'comment',
] as const;
export type WizardSaveStep = (typeof WIZARD_SAVE_STEPS)[number];

function wizardStepReached(completedStep: WizardSaveStep, target: WizardSaveStep): boolean {
  return WIZARD_SAVE_STEPS.indexOf(completedStep) >= WIZARD_SAVE_STEPS.indexOf(target);
}

/** N’envoie les champs optionnels qu’à partir de leur étape (compatible API partielle). */
export function draftToWizardSavePayload(
  completedStep: WizardSaveStep,
  draft: DailyLogDraft,
  metrics?: UserMetric[],
): SaveDailyLogPayload {
  const payload: SaveDailyLogPayload = {
    sensation: draft.sensation,
    anxietyLevel: completedStep === 'sensation' ? 0 : draft.anxietyLevel,
    isPeriodDay:
      completedStep === 'period' || completedStep === 'comment' ? draft.isPeriodDay : false,
  };

  if (completedStep === 'period' || completedStep === 'comment') {
    if (draft.isPeriodDay && draft.periodFlow) payload.periodFlow = draft.periodFlow;
  }

  if (completedStep === 'comment' && draft.comment) {
    payload.comment = draft.comment;
  }

  if (wizardStepReached(completedStep, 'sleep')) {
    payload.sleepQuality = draft.sleepQuality;
  }
  if (wizardStepReached(completedStep, 'heartRate')) {
    payload.restingHeartRate = draft.restingHeartRate;
  }
  if (wizardStepReached(completedStep, 'weight')) {
    payload.weightKg = draft.weightKg;
  }
  if (wizardStepReached(completedStep, 'customMetrics')) {
    payload.metricValues = metricValuesToPayload(draft.metricValues, metrics);
  }

  return payload;
}
