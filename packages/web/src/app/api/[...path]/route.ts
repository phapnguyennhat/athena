import type { NextRequest } from 'next/server';

import { cookieTokens, crossOrigin, readBody, respond } from '@/lib/server/http';
import { forward } from '@/lib/server/session';

/** Same-origin proxy to the Athena API: it adds the token from the httpOnly cookie. */
async function handle(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (crossOrigin(req)) return respond({ status: 403, body: '{"message":"Forbidden"}' });
  // Every API route is made of plain words and ids; anything else (dots, slashes) is refused.
  if (!path.every((s) => /^[\w-]+$/.test(s))) return respond({ status: 404, body: '{"message":"Not found"}' });
  const raw = req.method === 'GET' ? null : await readBody(req, 64 * 1024);
  if (req.method !== 'GET' && !raw) return respond({ status: 413, body: '{"message":"Body too large"}' });
  const body = raw?.byteLength ? new TextDecoder().decode(raw) : undefined;
  return respond(
    await forward({ method: req.method, path: path.join('/'), search: req.nextUrl.search, body, ...cookieTokens(req) }),
  );
}

export { handle as DELETE, handle as GET, handle as PATCH, handle as POST, handle as PUT };
