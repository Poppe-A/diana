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

export type AuthUser = {
  id: number;
  email: string;
  profile: UserProfile;
  options: UserOptions;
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
