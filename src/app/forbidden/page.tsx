import type { Metadata } from 'next';
import Link from 'next/link';
import { Notice } from '@/components/Notice';

export const metadata: Metadata = { title: 'Staff only' };

export default function ForbiddenPage() {
  return (
    <Notice title="That page is for staff only">
      <p>You are signed in with a student account. Sign in as staff to manage bookings.</p>
      <Link href="/dashboard" className="btn">Go to my bookings</Link>
    </Notice>
  );
}
