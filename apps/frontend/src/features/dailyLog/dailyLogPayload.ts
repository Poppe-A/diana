import type { SaveDailyLogPayload } from './api';
import type { DailyLogView, PeriodFlowLevel } from './types';

export type DailyLogDraft = {
  sensation: number;
  anxietyLevel: number;
  sleepQuality: number;
  restingHeartRate: number | null;
  weightKg: number | null;
  comment: string;
  isPeriodDay: boolean;
  periodFlow: '' | PeriodFlowLevel;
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
};

export function draftFromLog(log: DailyLogView | null | undefined): DailyLogDraft {
  if (!log) return { ...EMPTY_DAILY_LOG_DRAFT };
  return {
    sensation: log.sensation,
    anxietyLevel: log.anxietyLevel ?? 0,
    sleepQuality: log.sleepQuality ?? 0,
    restingHeartRate: log.restingHeartRate ?? null,
    weightKg: log.weightKg ?? null,
    comment: log.comment ?? '',
    isPeriodDay: log.isPeriodDay,
    periodFlow: log.periodFlow ?? '',
  };
}

export function draftToSavePayload(draft: DailyLogDraft): SaveDailyLogPayload {
  return {
    sensation: draft.sensation,
    anxietyLevel: draft.anxietyLevel,
    sleepQuality: draft.sleepQuality,
    restingHeartRate: draft.restingHeartRate,
    weightKg: draft.weightKg,
    comment: draft.comment || undefined,
    isPeriodDay: draft.isPeriodDay,
    ...(draft.isPeriodDay && draft.periodFlow ? { periodFlow: draft.periodFlow } : {}),
  };
}

const WIZARD_SAVE_STEPS = [
  'sensation',
  'anxiety',
  'sleep',
  'heartRate',
  'weight',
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

  return payload;
}
