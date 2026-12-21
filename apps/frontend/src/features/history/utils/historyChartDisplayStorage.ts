export type HistoryChartDisplayPrefs = {
  showSensationSeries: boolean;
  showEventBands: boolean;
  showUnfilledDayBands: boolean;
  showPeriodBands: boolean;
  showAnxietySeries: boolean;
  showSleepSeries: boolean;
  showRestingHeartRateSeries: boolean;
  showWeightSeries: boolean;
  showPainDetailsInTooltip: boolean;
  /** id métrique → visible. Absent = visible (défaut). */
  showCustomMetricSeries: Record<string, boolean>;
};

const STORAGE_KEY = 'diana:historyChart:display';

const DEFAULT_PREFS: HistoryChartDisplayPrefs = {
  showSensationSeries: true,
  showEventBands: true,
  showUnfilledDayBands: true,
  showPeriodBands: false,
  showAnxietySeries: false,
  showSleepSeries: false,
  showRestingHeartRateSeries: false,
  showWeightSeries: false,
  showPainDetailsInTooltip: false,
  showCustomMetricSeries: {},
};

export function readHistoryChartDisplayPrefs(): HistoryChartDisplayPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<HistoryChartDisplayPrefs>;
    return {
      showSensationSeries:
        parsed.showSensationSeries !== undefined
          ? Boolean(parsed.showSensationSeries)
          : DEFAULT_PREFS.showSensationSeries,
      showEventBands:
        parsed.showEventBands !== undefined
          ? Boolean(parsed.showEventBands)
          : DEFAULT_PREFS.showEventBands,
      showUnfilledDayBands:
        parsed.showUnfilledDayBands !== undefined
          ? Boolean(parsed.showUnfilledDayBands)
          : DEFAULT_PREFS.showUnfilledDayBands,
      showPeriodBands: Boolean(parsed.showPeriodBands),
      showAnxietySeries: Boolean(parsed.showAnxietySeries),
      showSleepSeries: Boolean(parsed.showSleepSeries),
      showRestingHeartRateSeries: Boolean(parsed.showRestingHeartRateSeries),
      showWeightSeries: Boolean(parsed.showWeightSeries),
      showPainDetailsInTooltip: Boolean(parsed.showPainDetailsInTooltip),
      showCustomMetricSeries: readCustomMetricSeriesPrefs(parsed.showCustomMetricSeries),
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function readCustomMetricSeriesPrefs(value: unknown): Record<string, boolean> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([id, shown]) => [id, Boolean(shown)]),
  );
}

export function writeHistoryChartDisplayPrefs(prefs: HistoryChartDisplayPrefs): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}
