import { api } from '../../api/client';
import type {
  AuthUser,
  UpdateUserOptionsPayload,
  UpdateUserProfilePayload,
} from './types';

export async function updateProfile(payload: UpdateUserProfilePayload): Promise<AuthUser> {
  const { data } = await api.patch<AuthUser>('/users/me/profile', payload);
  return data;
}

export async function updateOptions(payload: UpdateUserOptionsPayload): Promise<AuthUser> {
  const { data } = await api.patch<AuthUser>('/users/me/options', payload);
  return data;
}
