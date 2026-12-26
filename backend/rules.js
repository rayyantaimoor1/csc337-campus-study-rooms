export const STATUSES = ['pending', 'confirmed', 'completed'];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Date and time on campus, whatever time zone the server runs in. */
export function campusNow(now = new Date()) {
  const [date, time] = now.toLocaleString('sv-SE', { timeZone: 'Asia/Karachi' }).split(' ');
  return { date, time: time.slice(0, 5) };
}

const isRealDate = (value) => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
};

/** Returns { field: message }. An empty object means the input is valid. */
export function validateBooking(body, room, now = campusNow()) {
  const errors = {};
  const { date, startTime, endTime, purpose } = body;

  if (typeof date !== 'string' || !DATE.test(date) || !isRealDate(date)) errors.date = 'Enter a date as YYYY-MM-DD.';
  else if (date < now.date) errors.date = 'Choose today or a later date.';

  if (typeof startTime !== 'string' || !TIME.test(startTime)) errors.startTime = 'Enter a start time as HH:MM.';
  else if (startTime < room.openFrom) errors.startTime = `The room opens at ${room.openFrom}.`;
  else if (date === now.date && startTime <= now.time) errors.startTime = 'That start time has already passed.';

  if (typeof endTime !== 'string' || !TIME.test(endTime)) errors.endTime = 'Enter an end time as HH:MM.';
  else if (endTime > room.openTo) errors.endTime = `The room closes at ${room.openTo}.`;
  else if (!errors.startTime && endTime <= startTime) errors.endTime = 'The end time must be after the start time.';

  const text = typeof purpose === 'string' ? purpose.trim() : '';
  if (text.length < 3 || text.length > 100) errors.purpose = 'Describe the purpose in 3 to 100 characters.';

  return errors;
}

/** Variant 2 rule. Back-to-back slots (10:00-11:00, 11:00-12:00) do not overlap. */
export const findOverlap = (bookings, { resourceId, date, startTime, endTime }) =>
  bookings.find((b) =>
    b.resourceId === resourceId && b.date === date && startTime < b.endTime && b.startTime < endTime);

export const isForward = (from, to) => STATUSES.indexOf(to) > STATUSES.indexOf(from);
