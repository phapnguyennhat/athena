import { apiFetch } from '@/api/client';

// Mirrors AuthController in packages/api. Tokens never reach this code: the /api proxy keeps them in cookies.
export const AUTH_ENDPOINTS = {
  signUp: '/auth/sign-up',
  checkEmail: '/auth/check-email',
  signIn: '/auth/sign-in',
  verifyEmail: '/auth/verify-email',
  resendVerification: '/auth/resend-verification',
  signOut: '/auth/sign-out',
  me: '/auth/me',
  password: '/auth/me/password',
} as const;

export type SignUpBody = {
  email: string;
  password: string;
  fullName: string;
  dateOfBirth: string;
  timezone: string;
};

export type SignInBody = Pick<SignUpBody, 'email' | 'password'>;
export type ResendVerificationBody = Pick<SignUpBody, 'email'>;
export type VerifyEmailBody = ResendVerificationBody & { code: string };

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  dateOfBirth: string;
  timezone: string;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export function signUp(body: SignUpBody) {
  return apiFetch<void>(AUTH_ENDPOINTS.signUp, { method: 'POST', json: body });
}

export function checkEmail(email: string, signal?: AbortSignal) {
  return apiFetch<{ taken: boolean }>(AUTH_ENDPOINTS.checkEmail, { method: 'POST', json: { email }, signal });
}

export function signIn(body: SignInBody) {
  return apiFetch<void>(AUTH_ENDPOINTS.signIn, { method: 'POST', json: body });
}

export function verifyEmail(body: VerifyEmailBody) {
  return apiFetch<void>(AUTH_ENDPOINTS.verifyEmail, { method: 'POST', json: body });
}

export function resendVerification(body: ResendVerificationBody) {
  return apiFetch<void>(AUTH_ENDPOINTS.resendVerification, { method: 'POST', json: body });
}

export function signOut() {
  return apiFetch<void>(AUTH_ENDPOINTS.signOut, { method: 'POST' });
}

export function getMe() {
  return apiFetch<AuthUser>(AUTH_ENDPOINTS.me);
}

/** Signs out every other device; the proxy stores the new pair for this one. */
export function changePassword(body: { currentPassword: string; newPassword: string }) {
  return apiFetch<void>(AUTH_ENDPOINTS.password, { method: 'PUT', json: body });
}

/** Soft-deletes the account; every token stops working. */
export function deleteAccount(body: { password: string }) {
  return apiFetch<void>(AUTH_ENDPOINTS.me, { method: 'DELETE', json: body });
}
