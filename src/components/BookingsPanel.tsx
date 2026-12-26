'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useMyBookings, useRooms } from '@/hooks/useBookings';
import { BookingForm } from './BookingForm';
import { BookingList } from './BookingList';

function Loading({ label, rows }: { label: string; rows: number }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 rounded bg-line motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="panel space-y-4">
      <p>{message}</p>
      <button type="button" onClick={retry} className="btn btn-quiet">Try again</button>
    </div>
  );
}

function StudentBookings() {
  const roomId = useSearchParams().get('room') ?? undefined;
  const bookings = useMyBookings();
  const rooms = useRooms();

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
      <section className="panel">
        <h2 className="mb-4 font-sign text-2xl font-semibold">Book a room</h2>
        {rooms.isPending && <Loading label="Loading rooms" rows={4} />}
        {rooms.isError && <LoadError message={rooms.error.message} retry={rooms.refetch} />}
        {rooms.data && <BookingForm rooms={rooms.data} defaultRoomId={roomId} />}
      </section>
      <section>
        <h2 className="mb-4 font-sign text-2xl font-semibold">Upcoming and past</h2>
        {bookings.isPending && <Loading label="Loading your bookings" rows={3} />}
        {bookings.isError && !bookings.data && <LoadError message={bookings.error.message} retry={bookings.refetch} />}
        {bookings.data && <BookingList bookings={bookings.data} />}
      </section>
    </div>
  );
}

export function BookingsPanel() {
  const { data: session, status } = useSession();
  if (status === 'loading') return <div className="mt-8"><Loading label="Loading your bookings" rows={3} /></div>;
  if (session?.user.role === 'staff') {
    return (
      <p className="panel mt-8">
        Staff accounts do not hold bookings. <Link href="/staff" className="text-link">Manage student bookings</Link>
      </p>
    );
  }
  return <StudentBookings />;
}
