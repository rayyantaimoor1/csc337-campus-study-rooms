import type { BookingInput } from './types';

export type FieldErrors = Partial<Record<keyof BookingInput, string>>;

/** Half-hour steps across opening hours: 08:00, 08:30 … 20:00. */
export const TIMES = Array.from({ length: 25 }, (_, i) => {
  const minutes = 8 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});

export const campusToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Karachi' });

/** Quick checks before sending. The API repeats them and has the final say. */
export function validateBookingInput(input: BookingInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.resourceId) errors.resourceId = 'Choose a room.';
  if (!input.date) errors.date = 'Choose a date.';
  else if (input.date < campusToday()) errors.date = 'Choose today or a later date.';
  if (!input.startTime) errors.startTime = 'Choose a start time.';
  if (!input.endTime) errors.endTime = 'Choose an end time.';
  else if (input.startTime && input.endTime <= input.startTime) {
    errors.endTime = 'The end time must be after the start time.';
  }
  if (input.purpose.length < 3) errors.purpose = 'Say what the booking is for, in at least 3 characters.';
  return errors;
}

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });
