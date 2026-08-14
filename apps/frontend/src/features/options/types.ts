export const USER_SEX_VALUES = ['male', 'female', 'unspecified'] as const;

export type UserSex = (typeof USER_SEX_VALUES)[number];

export type UserProfile = {
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  sex: UserSex;
};

export type UserOptions = {
  trackPeriod: boolean;
  trackAnxiety: boolean;
  trackSleep: boolean;
  trackRestingHeartRate: boolean;
  trackWeight: boolean;
};

export type UserMetric = {
  id: number;
  name: string;
  enabled: boolean;
};

export const MAX_USER_METRICS = 10;
export const USER_METRIC_NAME_MAX_LENGTH = 40;

export type AuthUser = {
  id: number;
  email: string;
  profile: UserProfile;
  options: UserOptions;
  metrics: UserMetric[];
};

export type UpdateUserProfilePayload = {
  firstName?: string | null;
  lastName?: string | null;
  birthDate?: string | null;
  sex?: UserSex;
};

export type UpdateUserOptionsPayload = {
  trackPeriod?: boolean;
  trackAnxiety?: boolean;
  trackSleep?: boolean;
  trackRestingHeartRate?: boolean;
  trackWeight?: boolean;
};

export const SEX_LABELS: Record<UserSex, string> = {
  male: 'Homme',
  female: 'Femme',
  unspecified: 'Non renseigné',
};
