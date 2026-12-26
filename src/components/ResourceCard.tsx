import Link from 'next/link';
import type { StudyRoom } from '@/lib/types';
import { Availability } from './Availability';

export function ResourceCard({ room }: { room: StudyRoom }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded border border-line bg-white focus-within:border-ink hover:border-ink">
      <h2 className="border-b-8 border-sign bg-ink px-5 pt-6 pb-3 font-sign text-5xl font-semibold text-white">
        <Link href={`/resources/${room.id}`} className="outline-offset-8 after:absolute after:inset-0">
          {room.name}
        </Link>
      </h2>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-muted">
          {room.building}, {room.floor.toLowerCase()}
        </p>
        <p>
          Seats {room.capacity}. {room.amenities.join(', ')}.
        </p>
        <div className="mt-auto pt-1">
          <Availability available={room.available} />
        </div>
      </div>
    </article>
  );
}
