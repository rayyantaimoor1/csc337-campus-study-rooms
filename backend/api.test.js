import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import app from './app.js';
import { bookings } from './data.js';
import { validateBooking } from './rules.js';

let server, base, student, staff;

const call = async (path, { token, body, method = body ? 'POST' : 'GET' } = {}) => {
  const res = await fetch(`${base}/api/v1${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};
const login = async (username) =>
  (await call('/auth/login', { body: { username, password: 'pass1234' } })).body.accessToken;
const slot = (startTime, endTime, extra = {}) =>
  ({ resourceId: 'lib-101', date: '2099-01-10', startTime, endTime, purpose: 'Group study', ...extra });

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
  [student, staff] = await Promise.all([login('student1'), login('staff1')]);
});
beforeEach(() => { bookings.length = 0; });
after(() => server.close());

test('login returns a role and rejects a wrong password', async () => {
  const ok = await call('/auth/login', { body: { username: 'student1', password: 'pass1234' } });
  assert.equal(ok.body.user.role, 'student');
  assert.equal((await call('/auth/login', { body: { username: 'student1', password: 'nope' } })).status, 401);
});

test('resources are paginated and searchable, and an unknown id is 404', async () => {
  const page = await call('/resources?page=2&limit=6');
  assert.deepEqual(page.body.meta, { page: 2, limit: 6, total: 14, totalPages: 3 });
  assert.equal(page.body.data.length, 6);
  assert.equal((await call('/resources?q=electrical')).body.meta.total, 2);
  assert.equal((await call('/resources/nope')).status, 404);
});

test('overlapping slots return 409 and back-to-back slots are allowed', async () => {
  assert.equal((await call('/bookings', { token: student, body: slot('10:00', '11:00') })).status, 201);
  for (const [from, to] of [['10:00', '11:00'], ['09:30', '10:30'], ['10:15', '10:45'], ['09:00', '12:00']]) {
    const clash = await call('/bookings', { token: student, body: slot(from, to) });
    assert.equal(clash.status, 409, `${from}-${to}`);
    assert.match(clash.body.error.message, /already booked from 10:00 to 11:00/);
  }
  assert.equal((await call('/bookings', { token: student, body: slot('11:00', '12:00') })).status, 201);
  assert.equal((await call('/bookings', { token: student, body: slot('10:00', '11:00', { resourceId: 'lib-102' }) })).status, 201);
  assert.equal((await call('/bookings/mine', { token: student })).body.data.length, 3);
});

test('invalid bookings return 422 with a message per field', async () => {
  const bad = await call('/bookings', { token: student, body: slot('11:00', '10:00', { date: '2099-02-31', purpose: '' }) });
  assert.equal(bad.status, 422);
  assert.deepEqual(Object.keys(bad.body.error.details).sort(), ['date', 'endTime', 'purpose']);
  assert.equal((await call('/bookings', { token: student, body: slot('07:00', '21:00') })).status, 422);
  assert.equal((await call('/bookings', { token: student, body: slot('10:00', '11:00', { resourceId: 'nope' }) })).status, 422);
});

test('a slot earlier today is rejected', () => {
  const room = { openFrom: '08:00', openTo: '20:00' };
  const now = { date: '2099-01-10', time: '10:30' };
  assert.ok(validateBooking(slot('10:00', '12:00'), room, now).startTime);
  assert.deepEqual(validateBooking(slot('11:00', '12:00'), room, now), {});
});

test('roles are enforced', async () => {
  assert.equal((await call('/bookings/mine')).status, 401);
  assert.equal((await call('/bookings/mine', { token: staff })).status, 403);
  assert.equal((await call('/bookings', { token: student })).status, 403);
});

test('status only moves forward', async () => {
  const { id } = (await call('/bookings', { token: student, body: slot('10:00', '11:00') })).body.data;
  const move = (status, token = staff) => call(`/bookings/${id}/status`, { token, method: 'PATCH', body: { status } });
  assert.equal((await move('confirmed', student)).status, 403);
  assert.equal((await move('confirmed')).status, 200);
  assert.equal((await move('pending')).status, 409);
  assert.equal((await move('completed')).status, 200);
  assert.equal((await move('lost')).status, 422);
});
