import 'server-only';
import { headers } from 'next/headers';
import { getToken } from 'next-auth/jwt';
import { CORRELATION_HEADER, resolveCorrelationId } from './correlation';
import { logger } from './logger';
import type { PageMeta, StudyRoom } from './types';

const API_ROOT = `${(process.env.API_BASE_URL ?? 'http://localhost:4000').replace(/\/+$/, '')}/api/v1`;

/** Logger for the current request. Every line carries its correlation id. */
export async function requestLogger() {
  const correlationId = resolveCorrelationId((await headers()).get(CORRELATION_HEADER));
  return { correlationId, log: logger.child({ correlationId }) };
}

/** The API token stays in the encrypted session cookie and never reaches browser code. */
async function readAccessToken() {
  const requestHeaders = await headers();
  const token = await getToken({
    req: { headers: requestHeaders },
    secret: process.env.AUTH_SECRET,
    secureCookie: requestHeaders.get('cookie')?.includes('__Secure-authjs.session-token') ?? false,
  });
  return token?.accessToken;
}

type CallOptions = { method?: string; body?: unknown; authenticated?: boolean };

/** Uncached call made on behalf of the current request, with the same correlation id. */
export async function callApi(path: string, { method = 'GET', body, authenticated }: CallOptions = {}) {
  const { correlationId, log } = await requestLogger();
  const token = authenticated ? await readAccessToken() : undefined;
  const startedAt = Date.now();
  const call = { method, path: path.split('?')[0] };
  try {
    const response = await fetch(`${API_ROOT}${path}`, {
      method,
      cache: 'no-store',
      signal: AbortSignal.timeout(8_000),
      headers: {
        [CORRELATION_HEADER]: correlationId,
        ...(body !== undefined && { 'content-type': 'application/json' }),
        ...(token && { authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    log.info({ ...call, status: response.status, durationMs: Date.now() - startedAt }, 'booking api responded');
    return response;
  } catch (err) {
    log.error({ ...call, err, durationMs: Date.now() - startedAt }, 'booking api unreachable');
    throw err;
  }
}

/** Passes an API response, including its status and error body, through a Route Handler. */
export async function relayApi(path: string, options?: CallOptions) {
  try {
    const response = await callApi(path, options);
    return Response.json(await response.json(), { status: response.status });
  } catch {
    return Response.json(
      { error: { code: 'API_UNAVAILABLE', message: 'The booking service is not responding. Try again shortly.' } },
      { status: 502 },
    );
  }
}

export async function listRooms({ page, limit, q }: { page: number; limit: number; q: string }) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit), q });
  const response = await callApi(`/resources?${query}`);
  if (!response.ok) throw new Error(`Room list failed with ${response.status}`);
  return (await response.json()) as { data: StudyRoom[]; meta: PageMeta };
}

/** Cached for ISR. It must not read request headers, or the page would become dynamic. */
export async function getRoom(id: string): Promise<StudyRoom | null> {
  const response = await fetch(`${API_ROOT}/resources/${encodeURIComponent(id)}`, {
    next: { revalidate: 60 },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Room ${id} failed with ${response.status}`);
  return (await response.json()).data;
}

/** Ids to prerender. If the API is down during a build, rooms are generated on first visit instead. */
export async function listRoomIds(): Promise<string[]> {
  try {
    const response = await fetch(`${API_ROOT}/resources?limit=100`, { signal: AbortSignal.timeout(5_000) });
    if (!response.ok) return [];
    return (await response.json()).data.map((room: StudyRoom) => room.id);
  } catch {
    return [];
  }
}

export async function isApiUp() {
  try {
    return (await callApi('/resources?limit=1')).ok;
  } catch {
    return false;
  }
}
