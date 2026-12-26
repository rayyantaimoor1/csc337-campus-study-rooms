import { relayApi } from '@/lib/api';

/** Every room, for the booking form's room picker. */
export const GET = async () => relayApi('/resources?limit=100');
