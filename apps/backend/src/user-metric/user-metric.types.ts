export const MAX_USER_METRICS = 10;

export type PublicUserMetric = {
  id: number;
  name: string;
  enabled: boolean;
};

export type UserMetricValueView = {
  metricId: number;
  level: number;
};
