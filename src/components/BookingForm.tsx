'use client';

import { useState } from 'react';
import { useCreateBooking } from '@/hooks/useBookings';
import { TIMES, campusToday, validateBookingInput, type FieldErrors } from '@/lib/booking-form';
import type { BookingInput, StudyRoom } from '@/lib/types';

const readForm = (form: HTMLFormElement): BookingInput => {
  const data = new FormData(form);
  const text = (name: keyof BookingInput) => String(data.get(name) ?? '').trim();
  return {
    resourceId: text('resourceId'),
    date: text('date'),
    startTime: text('startTime'),
    endTime: text('endTime'),
    purpose: text('purpose'),
  };
};

export function BookingForm({ rooms, defaultRoomId = '' }: { rooms: StudyRoom[]; defaultRoomId?: string }) {
  const createBooking = useCreateBooking(rooms);
  const [localErrors, setLocalErrors] = useState<FieldErrors>({});
  const apiError = createBooking.error;
  const errors: FieldErrors = { ...apiError?.details, ...localErrors };
  const openRooms = rooms.filter((room) => room.available);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = readForm(form);
    const problems = validateBookingInput(input);
    setLocalErrors(problems);
    createBooking.reset();
    if (Object.keys(problems).length > 0) return;
    createBooking.mutate(input, { onSuccess: () => form.reset() });
  }

  const describe = (name: keyof BookingInput) => ({
    id: name,
    name,
    className: 'field',
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const field = (name: keyof BookingInput, label: string, control: React.ReactNode) => (
    <div>
      <label htmlFor={name} className="mb-1 block font-semibold">{label}</label>
      {control}
      {errors[name] && <p id={`${name}-error`} className="mt-1 text-sm font-medium text-stop">{errors[name]}</p>}
    </div>
  );

  const times = TIMES.map((time) => <option key={time}>{time}</option>);

  return (
    <form onSubmit={submit} noValidate aria-label="Book a room" className="space-y-4">
      {field('resourceId', 'Room', (
        <select {...describe('resourceId')} defaultValue={openRooms.some((r) => r.id === defaultRoomId) ? defaultRoomId : ''}>
          <option value="">Choose a room</option>
          {openRooms.map((room) => (
            <option key={room.id} value={room.id}>{room.name} (seats {room.capacity})</option>
          ))}
        </select>
      ))}
      {field('date', 'Date', <input {...describe('date')} type="date" min={campusToday()} />)}
      <div className="grid grid-cols-2 gap-4">
        {field('startTime', 'Start time', (
          <select {...describe('startTime')} defaultValue=""><option value="">Start</option>{times.slice(0, -1)}</select>
        ))}
        {field('endTime', 'End time', (
          <select {...describe('endTime')} defaultValue=""><option value="">End</option>{times.slice(1)}</select>
        ))}
      </div>
      {field('purpose', 'Purpose', <input {...describe('purpose')} type="text" maxLength={100} autoComplete="off" />)}

      {apiError && (
        <div role="alert" className="border-l-8 border-stop bg-[#fbeae8] px-4 py-3">
          <p className="font-semibold text-stop">
            {apiError.status === 409 ? 'This slot is not free' : 'The booking was not made'}
          </p>
          <p>{apiError.message}</p>
        </div>
      )}
      <button className="btn w-full" disabled={createBooking.isPending}>
        {createBooking.isPending ? 'Booking…' : 'Book room'}
      </button>
    </form>
  );
}
