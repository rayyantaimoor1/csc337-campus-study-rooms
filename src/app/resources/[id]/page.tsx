import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Availability } from '@/components/Availability';
import { getRoom, listRoomIds } from '@/lib/api';

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await listRoomIds()).map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getRoom((await params).id);
  return { title: room?.name ?? 'Room not found' };
}

export default async function ResourcePage({ params }: Props) {
  const room = await getRoom((await params).id);
  if (!room) notFound();

  const facts = [
    ['Building', room.building],
    ['Floor', room.floor],
    ['Seats', room.capacity],
    ['Opening hours', `${room.openFrom} to ${room.openTo}`],
    ['Equipment', room.amenities.join(', ')],
  ];
  const generatedAt = new Date().toLocaleString('en-GB', {
    timeZone: 'Asia/Karachi', dateStyle: 'medium', timeStyle: 'medium',
  });

  return (
    <div className="page">
      <Link href="/resources" className="text-link">All rooms</Link>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <h1 className="flex min-h-64 items-end border-b-[16px] border-sign bg-ink px-7 pt-16 pb-5 font-sign text-8xl leading-none font-semibold text-white sm:text-9xl">
          {room.name}
        </h1>
        <div>
          <p className="text-lg">{room.description}</p>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {facts.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[9rem_1fr] py-2.5">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6"><Availability available={room.available} /></div>
          {room.available && (
            <Link href={`/dashboard?room=${room.id}`} className="btn mt-6">Book this room</Link>
          )}
        </div>
      </div>
      <p className="mt-10 text-sm text-muted">Room details last refreshed {generatedAt} (campus time).</p>
    </div>
  );
}
