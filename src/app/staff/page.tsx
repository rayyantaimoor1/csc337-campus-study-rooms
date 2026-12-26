import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { StatusButton } from '@/components/StatusButton';
import { StatusLabel } from '@/components/StatusLabel';
import { callApi } from '@/lib/api';
import { formatDate } from '@/lib/booking-form';
import type { Booking } from '@/lib/types';

export const metadata: Metadata = { title: 'Manage bookings' };
export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  // Second check. The middleware runs first, but this page must be safe without it.
  const session = await auth();
  if (!session) redirect('/login?callbackUrl=/staff');
  if (session.user.role !== 'staff') redirect('/forbidden');

  const response = await callApi('/bookings', { authenticated: true });
  if (!response.ok) throw new Error(`Booking list failed with ${response.status}`);
  const bookings: Booking[] = (await response.json()).data;

  return (
    <div className="page">
      <h1 className="page-title">Manage bookings</h1>
      <p className="mt-2 text-muted">A booking moves from pending to confirmed to completed. It cannot move back.</p>
      {bookings.length === 0 ? (
        <p className="panel mt-8">No student has booked a room yet.</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded border border-line bg-white">
          <table className="w-full min-w-3xl text-left">
            <thead className="bg-ink text-white">
              <tr>
                {['Room', 'Slot', 'Student', 'Purpose', 'Status', 'Action'].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <th scope="row" className="px-4 py-3 font-sign text-xl font-semibold whitespace-nowrap">{booking.resourceName}</th>
                  <td className="px-4 py-3">{formatDate(booking.date)}, {booking.startTime} to {booking.endTime}</td>
                  <td className="px-4 py-3">{booking.userName}</td>
                  <td className="max-w-xs px-4 py-3 break-words">{booking.purpose}</td>
                  <td className="px-4 py-3"><StatusLabel status={booking.status} /></td>
                  <td className="px-4 py-3">
                    <StatusButton id={booking.id} status={booking.status} name={`${booking.resourceName} at ${booking.startTime}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
