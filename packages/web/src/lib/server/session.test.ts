import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { forward } from './session.ts';

type Call = { url: string; auth: string | null; body: string | null };
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** A fake API: "old" access tokens are rejected, refresh rotates to "new" once per refresh token. */
function fakeApi() {
  const calls: Call[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    const auth = (init.headers as Record<string, string>).Authorization ?? null;
    calls.push({ url, auth, body: (init.body as string) ?? null });
    const pair = { accessToken: 'new', refreshToken: 'r-next', expiresIn: 900 };
    if (url.endsWith('/auth/refresh')) {
      const { refreshToken } = JSON.parse(init.body as string);
      return refreshToken === 'dead' ? new Response('{}', { status: 401 }) : Response.json(pair);
    }
    if (url.endsWith('/auth/sign-in')) return Response.json(pair);
    if (url.endsWith('/auth/sign-out')) return new Response(null, { status: 204 });
    return auth === 'Bearer new' ? Response.json({ ok: true }) : new Response('{}', { status: 401 });
  }) as typeof fetch;
  return calls;
}
const refreshCalls = (calls: Call[]) => calls.filter((c) => c.url.endsWith('/auth/refresh')).length;

test('concurrent expired requests share one refresh and both retry', async () => {
  const calls = fakeApi();
  const req = { method: 'GET', path: 'dashboard', access: 'old', refreshToken: 'r1' };
  const [a, b] = await Promise.all([forward(req), forward(req)]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(a.tokens?.refreshToken, 'r-next');
  assert.equal(refreshCalls(calls), 1);
  // A late request with the old cookie reuses the pair instead of replaying a spent token.
  await forward(req);
  assert.equal(refreshCalls(calls), 1);
});

test('a rejected refresh token ends the session', async () => {
  fakeApi();
  const r = await forward({ method: 'GET', path: 'dashboard', refreshToken: 'dead' });
  assert.equal(r.status, 401);
  assert.equal(r.tokens, null);
  assert.match(r.body!, /SESSION_EXPIRED/);
});

test('sign-in keeps the tokens out of the response', async () => {
  fakeApi();
  const r = await forward({ method: 'POST', path: 'auth/sign-in', body: '{}' });
  assert.deepEqual([r.status, r.body, r.tokens?.accessToken], [204, null, 'new']);
});

test('sign-out sends the current refresh token and drops the cookies', async () => {
  const calls = fakeApi();
  const r = await forward({ method: 'POST', path: 'auth/sign-out', access: 'new', refreshToken: 'r2' });
  assert.equal(r.tokens, null);
  assert.equal(calls.at(-1)!.body, '{"refreshToken":"r2"}');
});

test('the browser cannot call refresh itself', async () => {
  const calls = fakeApi();
  assert.equal((await forward({ method: 'POST', path: 'auth/refresh', body: '{}' })).status, 404);
  assert.equal(calls.length, 0);
});
