// Server only: the browser never sees a token. Kept free of Next imports so `node --test` can run it.
export const ACCESS_COOKIE = 'athena_access';
export const REFRESH_COOKIE = 'athena_refresh';
/** Matches REFRESH_TOKEN_TTL in packages/api. */
export const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

export const apiUrl = () => (process.env.API_URL ?? 'http://localhost:8080').replace(/\/$/, '');

export type Tokens = { accessToken: string; refreshToken: string; expiresIn: number };

/** Sent without a token; their 401 means wrong credentials, not an expired session. */
const PUBLIC = new Set([
  'auth/sign-in',
  'auth/sign-up',
  'auth/verify-email',
  'auth/resend-verification',
  'auth/check-email',
]);

const GRACE_MS = 60_000;
const refreshes = new Map<string, Promise<Tokens | null>>();

/**
 * Refresh tokens are single use and reusing one revokes the sign-in, so concurrent requests carrying the same
 * cookie share one call, and late ones get the same pair for a minute. null: the API rejected the token.
 * shortcut: the map lives in one process; with several web instances, move it to Redis.
 */
export function refresh(refreshToken: string): Promise<Tokens | null> {
  let pending = refreshes.get(refreshToken);
  if (pending) return pending;
  pending = (async () => {
    const res = await fetch(`${apiUrl()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
    if (res.ok) return (await res.json()) as Tokens;
    if (res.status === 401 || res.status === 400) return null;
    // 429/5xx: the session is still good, fail this request only.
    throw new UpstreamError(res.status);
  })();
  refreshes.set(refreshToken, pending);
  pending.then(
    () => setTimeout(() => refreshes.delete(refreshToken), GRACE_MS).unref(),
    () => refreshes.delete(refreshToken),
  );
  return pending;
}

export class UpstreamError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`API answered ${status}`);
    this.status = status;
  }
}

export type Forwarded = {
  status: number;
  body: string | null;
  /** A new pair to store, null to drop the cookies, undefined to leave them alone. */
  tokens?: Tokens | null;
};

const json = (status: number, body: object, tokens?: Tokens | null): Forwarded => ({
  status,
  body: JSON.stringify(body),
  tokens,
});

/** Calls the API as the cookie's user and keeps every token on this side of the wire. */
export async function forward(req: {
  method: string;
  path: string;
  search?: string;
  body?: string;
  access?: string;
  refreshToken?: string;
}): Promise<Forwarded> {
  const { method, path, search = '', body } = req;
  if (path === 'auth/refresh') return json(404, { message: 'Not found' });
  const open = PUBLIC.has(path);
  const signingOut = path === 'auth/sign-out';
  const expired = () => json(401, { code: 'SESSION_EXPIRED', message: 'Session expired' }, null);

  let tokens: Tokens | undefined;
  let access = req.access;
  let refreshToken = req.refreshToken;
  const renew = async () => {
    const pair = refreshToken ? await refresh(refreshToken) : null;
    if (!pair) return false;
    tokens = pair;
    access = pair.accessToken;
    refreshToken = pair.refreshToken;
    return true;
  };
  const send = () => {
    // The API needs the refresh token to revoke it, and only this side has it.
    const payload = signingOut ? JSON.stringify({ refreshToken }) : body;
    return fetch(`${apiUrl()}/${path}${search}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(payload ? { 'Content-Type': 'application/json' } : null),
        ...(!open && access ? { Authorization: `Bearer ${access}` } : null),
      },
      body: payload,
      cache: 'no-store',
    });
  };

  try {
    if (!open && !access && !(await renew())) return expired();
    let res = await send();
    if (res.status === 401 && !open && !tokens) {
      if (!(await renew())) return expired();
      res = await send();
    }
    const text = res.status === 204 ? null : await res.text();
    if (signingOut || (method === 'DELETE' && path === 'auth/me' && res.ok)) {
      return { status: res.status, body: text, tokens: null };
    }
    if (res.ok && text?.includes('"refreshToken"')) {
      const pair = JSON.parse(text) as Tokens;
      if (pair.accessToken && pair.refreshToken) return { status: 204, body: null, tokens: pair };
    }
    return { status: res.status, body: text, tokens };
  } catch (e) {
    // Signing out must work even when the API is down.
    if (signingOut) return { status: 204, body: null, tokens: null };
    if (e instanceof UpstreamError) return json(e.status, { message: 'Upstream error' }, tokens);
    return json(502, { message: 'API unreachable' }, tokens);
  }
}
