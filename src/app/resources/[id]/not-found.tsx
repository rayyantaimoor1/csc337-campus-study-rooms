import Link from 'next/link';
import { Notice } from '@/components/Notice';

export default function RoomNotFound() {
  return (
    <Notice code="404" title="There is no room with this id">
      <p>It may have been renamed or removed from the booking list.</p>
      <Link href="/resources" className="btn">See all rooms</Link>
    </Notice>
  );
}
