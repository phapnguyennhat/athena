export type ApiErrorBody = {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  code?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly body: ApiErrorBody;

  constructor(status: number, body: ApiErrorBody) {
    const message = Array.isArray(body.message) ? body.message.join('\n') : (body.message ?? `HTTP ${status}`);
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.body = body;
  }
}

/** Calls the same-origin proxy (`/api/*`), which carries the session cookie to the API. */
export async function apiFetch<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`/api${path}`, {
    ...rest,
    headers: {
      Accept: 'application/json',
      ...(json !== undefined ? { 'Content-Type': 'application/json' } : null),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  let body: ApiErrorBody = {};
  try {
    if (text) body = JSON.parse(text);
  } catch {
    // An HTML error page from a gateway: keep the status, drop the body.
  }

  // The proxy already dropped the cookies: a full load clears every bit of the old session.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if (body.code === 'SESSION_EXPIRED') window.location.assign('/sign-in?expired=1');
  if (!res.ok) throw new ApiError(res.status, body);
  return body as T;
}
