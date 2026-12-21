import { PublicUserMetric } from '../user-metric/user-metric.types';
import { UserSex } from './user-sex.enum';

export type PublicUserProfile = {
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  sex: UserSex;
};

export type PublicUserOptions = {
  trackPeriod: boolean;
  trackAnxiety: boolean;
  trackSleep: boolean;
  trackRestingHeartRate: boolean;
  trackWeight: boolean;
};

export type PublicUser = {
  id: number;
  email: string;
  profile: PublicUserProfile;
  options: PublicUserOptions;
  metrics: PublicUserMetric[];
};
