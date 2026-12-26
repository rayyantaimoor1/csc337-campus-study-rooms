import { randomUUID } from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import pino from 'pino';
import { bookings, passwordMatches, resources, users } from './data.js';
import { STATUSES, findOverlap, isForward, validateBooking } from './rules.js';

const JWT_SECRET = process.env.JWT_SECRET ?? (process.env.NODE_ENV === 'production' ? undefined : 'local-development-only');
if (!JWT_SECRET) throw new Error('JWT_SECRET must be set in production');

const logger = pino({ level: process.env.LOG_LEVEL ?? 'info', base: { service: 'booking-api' } });
const VALID_ID = /^[\w.-]{1,100}$/;

const fail = (res, status, code, message, details) =>
  res.status(status).json({ error: { code, message, ...(details && { details }) } });

const app = express();
app.disable('x-powered-by');

app.use((req, res, next) => {
  const incoming = req.get('x-correlation-id') ?? '';
  const correlationId = VALID_ID.test(incoming) ? incoming : randomUUID();
  const startedAt = Date.now();
  req.log = logger.child({ correlationId });
  res.set('x-correlation-id', correlationId);
  res.on('finish', () => req.log.info(
    { method: req.method, path: req.originalUrl.split('?')[0], status: res.statusCode, durationMs: Date.now() - startedAt },
    'api request completed'));
  next();
});
app.use(express.json({ limit: '10kb' }));

const requireRole = (role) => (req, res, next) => {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  try {
    if (scheme !== 'Bearer') throw new Error('missing token');
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return fail(res, 401, 'UNAUTHENTICATED', 'Sign in to continue.');
  }
  if (req.user.role !== role) return fail(res, 403, 'FORBIDDEN', `Only ${role} accounts can do this.`);
  next();
};

const withRoom = (booking) => ({
  ...booking,
  resourceName: resources.find((r) => r.id === booking.resourceId).name,
});

const bySlot = (a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`);

app.post('/api/v1/auth/login', (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return fail(res, 422, 'INVALID_INPUT', 'Username and password are required.');
  }
  const user = users.find((u) => u.username === username);
  if (!user || !passwordMatches(password, user.password)) {
    return fail(res, 401, 'INVALID_CREDENTIALS', 'Wrong username or password.');
  }
  const { id, name, role } = user;
  const accessToken = jwt.sign({ sub: id, name, role }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ accessToken, user: { id, username, name, role } });
});

app.get('/api/v1/resources', (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const matches = resources.filter((r) =>
    [r.name, r.building, ...r.amenities].some((text) => text.toLowerCase().includes(q)));
  res.json({
    data: matches.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: matches.length, totalPages: Math.max(1, Math.ceil(matches.length / limit)) },
  });
});

app.get('/api/v1/resources/:id', (req, res) => {
  const found = resources.find((r) => r.id === req.params.id);
  if (!found) return fail(res, 404, 'NOT_FOUND', 'No study room has this id.');
  res.json({ data: found });
});

app.post('/api/v1/bookings', requireRole('student'), (req, res) => {
  const body = req.body ?? {};
  const target = resources.find((r) => r.id === body.resourceId);
  if (!target) {
    return fail(res, 422, 'INVALID_INPUT', 'Check the booking details.', { resourceId: 'Choose a study room.' });
  }
  const details = validateBooking(body, target);
  if (Object.keys(details).length) return fail(res, 422, 'INVALID_INPUT', 'Check the booking details.', details);
  if (!target.available) {
    return fail(res, 409, 'ROOM_UNAVAILABLE', `${target.name} is closed for maintenance. Choose another room.`);
  }

  const slot = { resourceId: target.id, date: body.date, startTime: body.startTime, endTime: body.endTime };
  const clash = findOverlap(bookings, slot);
  if (clash) {
    return fail(res, 409, 'SLOT_OVERLAP',
      `${target.name} is already booked from ${clash.startTime} to ${clash.endTime} on ${clash.date}. Choose a different time or room.`);
  }

  const booking = {
    id: randomUUID(), userId: req.user.sub, userName: req.user.name, ...slot,
    purpose: body.purpose.trim(), status: STATUSES[0], createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  req.log.info({ bookingId: booking.id, resourceId: booking.resourceId }, 'booking created');
  res.status(201).json({ data: withRoom(booking) });
});

app.get('/api/v1/bookings/mine', requireRole('student'), (req, res) => {
  res.json({ data: bookings.filter((b) => b.userId === req.user.sub).sort(bySlot).map(withRoom) });
});

// Addition to the exam's table: staff need a list before they can change a status.
app.get('/api/v1/bookings', requireRole('staff'), (req, res) => {
  res.json({ data: [...bookings].sort(bySlot).map(withRoom) });
});

app.patch('/api/v1/bookings/:id/status', requireRole('staff'), (req, res) => {
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return fail(res, 404, 'NOT_FOUND', 'No booking has this id.');
  const status = req.body?.status;
  if (!STATUSES.includes(status)) return fail(res, 422, 'INVALID_INPUT', `Status must be one of: ${STATUSES.join(', ')}.`);
  if (!isForward(booking.status, status)) {
    return fail(res, 409, 'INVALID_TRANSITION', `A ${booking.status} booking cannot be changed to ${status}.`);
  }
  booking.status = status;
  req.log.info({ bookingId: booking.id, status }, 'booking status changed');
  res.json({ data: withRoom(booking) });
});

app.use((req, res) => fail(res, 404, 'NOT_FOUND', 'No such endpoint.'));

// Express recognises an error handler by its four parameters.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'INVALID_JSON', 'The request body is not valid JSON.');
  if (err.type === 'entity.too.large') return fail(res, 413, 'TOO_LARGE', 'The request body is too large.');
  req.log.error({ err }, 'unhandled error');
  fail(res, 500, 'INTERNAL_ERROR', 'Something went wrong. Try again.');
});

export default app;
