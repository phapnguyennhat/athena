import { apiFetch } from '@/api/client';

export type Me = {
  id: string;
  email: string;
  fullName: string;
  dateOfBirth: string;
  timezone: string;
  avatarUrl: string | null;
};

export const getMe = () => apiFetch<Me>('/auth/me');
/** `jpeg` is already resized; /api/avatar puts it on S3 and makes it the profile photo. */
export const uploadAvatar = (jpeg: Blob) =>
  apiFetch<Me>('/avatar', { method: 'POST', body: jpeg, headers: { 'Content-Type': 'image/jpeg' } });
export const updateProfile = (body: { fullName: string; dateOfBirth: string }) =>
  apiFetch<Me>('/auth/me', { method: 'PATCH', json: body });
export const updateTimezone = (timezone: string) => apiFetch<Me>('/auth/me', { method: 'PATCH', json: { timezone } });
