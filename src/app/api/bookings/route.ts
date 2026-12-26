import { relayApi } from '@/lib/api';

export const GET = async () => relayApi('/bookings/mine', { authenticated: true });

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return relayApi('/bookings', { method: 'POST', body, authenticated: true });
}
