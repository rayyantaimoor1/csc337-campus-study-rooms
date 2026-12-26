/** @jest-environment node */
import { auth } from '@/auth';
import { relayApi } from '@/lib/api';
import { PATCH } from './route';

jest.mock('@/auth', () => ({ auth: jest.fn() }));
jest.mock('@/lib/api', () => ({ relayApi: jest.fn(async () => Response.json({ data: {} })) }));

const patchAs = (role: string | null) => {
  (auth as jest.Mock).mockResolvedValue(role && { user: { role } });
  const request = new Request('http://localhost', { method: 'PATCH', body: '{"status":"confirmed"}' });
  return PATCH(request, { params: Promise.resolve({ id: 'b1' }) });
};

test('the staff endpoint checks the role itself: 401, 403, then 200', async () => {
  expect((await patchAs(null)).status).toBe(401);
  expect((await patchAs('student')).status).toBe(403);
  expect(relayApi).not.toHaveBeenCalled();
  expect((await patchAs('staff')).status).toBe(200);
});
