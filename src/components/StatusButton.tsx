'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { ApiErrorBody, BookingStatus } from '@/lib/types';

const NEXT: Partial<Record<BookingStatus, { status: BookingStatus; label: string }>> = {
  pending: { status: 'confirmed', label: 'Confirm' },
  confirmed: { status: 'completed', label: 'Mark completed' },
};

export function StatusButton({ id, status, name }: { id: string; status: BookingStatus; name: string }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState('');
  const next = NEXT[status];
  if (!next) return <span className="text-muted">No further action</span>;

  const advance = () =>
    startTransition(async () => {
      setError('');
      const response = await fetch(`/api/staff/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: next.status }),
      }).catch(() => null);
      if (!response?.ok) {
        const body: ApiErrorBody | null = (await response?.json().catch(() => null)) ?? null;
        setError(body?.error.message ?? 'The status was not changed. Try again.');
      }
      startTransition(() => router.refresh());
    });

  return (
    <>
      <button type="button" onClick={advance} disabled={busy} aria-label={`${next.label}: ${name}`} className="btn btn-quiet">
        {next.label}
      </button>
      {error && <p role="alert" className="mt-1 text-sm text-stop">{error}</p>}
    </>
  );
}
