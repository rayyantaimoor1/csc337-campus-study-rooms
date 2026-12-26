import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BookingsPanel } from '@/components/BookingsPanel';

export const metadata: Metadata = { title: 'My bookings' };

export default function DashboardPage() {
  return (
    <div className="page">
      <h1 className="page-title">My bookings</h1>
      <Suspense>
        <BookingsPanel />
      </Suspense>
    </div>
  );
}
