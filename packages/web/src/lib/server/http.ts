import { NextResponse, type NextRequest } from 'next/server';

import { ACCESS_COOKIE, REFRESH_COOKIE, REFRESH_MAX_AGE, type Forwarded } from './session';

/** SameSite=Lax already blocks other sites; this also blocks sibling subdomains. */
export function crossOrigin(req: NextRequest) {
  if (req.method === 'GET') return false;
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  return !origin || new URL(origin).host !== host;
}

export function cookieTokens(req: NextRequest) {
  return { access: req.cookies.get(ACCESS_COOKIE)?.value, refreshToken: req.cookies.get(REFRESH_COOKIE)?.value };
}

export function respond({ status, body, tokens }: Forwarded) {
  const res = new NextResponse(status === 204 ? null : body, {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
  if (tokens === null) {
    res.cookies.delete(ACCESS_COOKIE);
    res.cookies.delete(REFRESH_COOKIE);
  } else if (tokens) {
    const base = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' } as const;
    res.cookies.set(ACCESS_COOKIE, tokens.accessToken, { ...base, maxAge: tokens.expiresIn });
    res.cookies.set(REFRESH_COOKIE, tokens.refreshToken, { ...base, maxAge: REFRESH_MAX_AGE });
  }
  return res;
}
