import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/auth';
import { CORRELATION_HEADER, resolveCorrelationId } from '@/lib/correlation';
import { logger } from '@/lib/logger';

const isUnder = (pathname: string, root: string) => pathname === root || pathname.startsWith(`${root}/`);

/** Where to send a visitor who may not open this page, or null if they may. */
async function deniedRedirect({ nextUrl }: NextRequest) {
  const { pathname, search } = nextUrl;
  const staffOnly = isUnder(pathname, '/staff');
  if (!staffOnly && !isUnder(pathname, '/dashboard')) return null;

  const session = await auth();
  if (!session) {
    const login = new URL('/login', nextUrl);
    login.searchParams.set('callbackUrl', pathname + search);
    return login;
  }
  return staffOnly && session.user.role !== 'staff' ? new URL('/forbidden', nextUrl) : null;
}

export default async function middleware(request: NextRequest) {
  const correlationId = resolveCorrelationId(request.headers.get(CORRELATION_HEADER));
  const log = logger.child({ correlationId });
  log.info({ method: request.method, path: request.nextUrl.pathname }, 'request received');

  const redirectTo = await deniedRedirect(request);
  if (redirectTo) log.warn({ path: request.nextUrl.pathname, redirectTo: redirectTo.pathname }, 'access denied');

  const forwarded = new Headers(request.headers);
  forwarded.set(CORRELATION_HEADER, correlationId);
  const response = redirectTo
    ? NextResponse.redirect(redirectTo)
    : NextResponse.next({ request: { headers: forwarded } });
  response.headers.set(CORRELATION_HEADER, correlationId);
  return response;
}

export const config = {
  runtime: 'nodejs', // pino needs Node.js APIs that the Edge runtime does not have
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg).*)'],
};
