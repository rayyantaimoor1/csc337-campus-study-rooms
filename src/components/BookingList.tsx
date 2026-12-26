import type { ListedBooking } from '@/hooks/useBookings';
import { formatDate } from '@/lib/booking-form';
import { StatusLabel } from './StatusLabel';

export function BookingList({ bookings }: { bookings: ListedBooking[] }) {
  if (bookings.length === 0) {
    return <p className="panel">You have no bookings yet. Fill in the form to make your first one.</p>;
  }
  return (
    <ul aria-label="My bookings" className="space-y-3">
      {bookings.map((booking) => (
        <li
          key={booking.id}
          className={`flex flex-wrap items-center gap-x-5 gap-y-2 rounded border bg-white p-4 ${booking.saving ? 'border-dashed border-muted' : 'border-line'}`}
        >
          <span className="min-w-28 border-b-4 border-sign bg-ink px-3 py-1.5 font-sign text-2xl font-semibold text-white">
            {booking.resourceName}
          </span>
          <div className="min-w-48 flex-1">
            <p className="font-semibold">
              {formatDate(booking.date)}, {booking.startTime} to {booking.endTime}
            </p>
            <p className="break-words text-muted">{booking.purpose}</p>
          </div>
          {booking.saving ? <span className="text-muted">Saving…</span> : <StatusLabel status={booking.status} />}
        </li>
      ))}
    </ul>
  );
}
