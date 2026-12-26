import { auth } from '@/auth';
import { relayApi } from '@/lib/api';

const deny = (status: number, code: string, message: string) =>
  Response.json({ error: { code, message } }, { status });

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // The middleware guards pages, not this endpoint. The role is checked here on every call.
  const session = await auth();
  if (!session) return deny(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  if (session.user.role !== 'staff') return deny(403, 'FORBIDDEN', 'Only staff accounts can do this.');

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  return relayApi(`/bookings/${encodeURIComponent(id)}/status`, { method: 'PATCH', body, authenticated: true });
}
