import type { BookingStatus } from '@/lib/types';

const styles: Record<BookingStatus, string> = {
  pending: 'bg-sign text-ink',
  confirmed: 'bg-go text-white',
  completed: 'bg-line text-ink',
};

export function StatusLabel({ status }: { status: BookingStatus }) {
  return <span className={`rounded-sm px-2 py-0.5 text-sm font-semibold capitalize ${styles[status]}`}>{status}</span>;
}
