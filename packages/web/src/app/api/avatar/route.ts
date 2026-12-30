import type { NextRequest } from 'next/server';

import { cookieTokens, crossOrigin, respond } from '@/lib/server/http';
import { forward, type Forwarded, type Tokens } from '@/lib/server/session';

const MAX_BYTES = 2 * 1024 * 1024;

/** Takes the JPEG from the browser and puts it on S3 from here, so the bucket needs no CORS rule. */
export async function POST(req: NextRequest) {
  if (crossOrigin(req)) return respond({ status: 403, body: '{"message":"Forbidden"}' });
  if (Number(req.headers.get('content-length')) > MAX_BYTES) {
    return respond({ status: 413, body: '{"message":"Avatar too large"}' });
  }
  const jpeg = await req.arrayBuffer();
  if (jpeg.byteLength > MAX_BYTES) return respond({ status: 413, body: '{"message":"Avatar too large"}' });

  let { access, refreshToken } = cookieTokens(req);
  let rotated: Tokens | undefined;
  const call = async (method: string, path: string, body?: string): Promise<Forwarded> => {
    const r = await forward({ method, path, body, access, refreshToken });
    if (r.tokens) {
      rotated = r.tokens;
      ({ accessToken: access, refreshToken } = r.tokens);
    }
    return r.tokens === undefined ? { ...r, tokens: rotated } : r;
  };

  const slot = await call('POST', 'auth/me/avatar/upload-url');
  if (slot.status !== 200) return respond(slot);
  const { key, uploadUrl } = JSON.parse(slot.body!) as { key: string; uploadUrl: string };
  const put = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: jpeg }).catch(
    () => null,
  );
  if (!put?.ok) return respond({ status: 502, body: '{"message":"Upload failed"}', tokens: rotated });
  return respond(await call('PUT', 'auth/me/avatar', JSON.stringify({ key })));
}
