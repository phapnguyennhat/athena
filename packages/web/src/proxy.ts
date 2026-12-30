import { NextResponse, type NextRequest } from 'next/server';

import { REFRESH_COOKIE } from '@/lib/server/session';

const SIGNED_OUT_PAGES = new Set(['/welcome', '/sign-in', '/sign-up']);

/** Page guard only; the API checks every request itself. */
export function proxy(req: NextRequest) {
  const signedIn = req.cookies.has(REFRESH_COOKIE);
  const open = SIGNED_OUT_PAGES.has(req.nextUrl.pathname);
  if (signedIn && open) return NextResponse.redirect(new URL('/', req.url));
  if (!signedIn && !open) return NextResponse.redirect(new URL('/welcome', req.url));
  return NextResponse.next();
}

// Skips the API routes and anything that looks like a file.
export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)'] };
