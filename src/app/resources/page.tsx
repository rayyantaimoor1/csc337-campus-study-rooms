import type { Metadata } from 'next';
import Link from 'next/link';
import { ResourceCard } from '@/components/ResourceCard';
import { listRooms } from '@/lib/api';

export const metadata: Metadata = { title: 'Rooms' };
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 6;

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? '';

export default async function ResourcesPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = first(params.q).trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(first(params.page), 10) || 1);
  const { data: rooms, meta } = await listRooms({ page, limit: PAGE_SIZE, q });

  const linkTo = (target: number) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(target) })}`;

  return (
    <div className="page">
      <h1 className="page-title">Study rooms</h1>
      <form action="/resources" role="search" className="mt-6 flex max-w-xl flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <label htmlFor="q" className="mb-1 block font-semibold">Search by room, building or equipment</label>
          <input key={q} id="q" name="q" type="search" defaultValue={q} maxLength={60} className="field" />
        </div>
        <button className="btn">Search</button>
      </form>

      <p className="mt-8 text-muted">
        {meta.total} {meta.total === 1 ? 'room' : 'rooms'}
        {q && <> matching “{q}”. <Link href="/resources" className="text-link text-ink">Clear search</Link></>}
      </p>

      {rooms.length > 0 ? (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.id} className="grid"><ResourceCard room={room} /></li>
          ))}
        </ul>
      ) : (
        <p className="panel mt-4">
          {meta.total === 0 ? (
            'No rooms match. Try a building name such as “Library”, or equipment such as “projector”.'
          ) : (
            <>This page is empty. <Link href={linkTo(1)} className="text-link">Go to the first page</Link></>
          )}
        </p>
      )}

      {meta.totalPages > 1 && rooms.length > 0 && (
        <nav aria-label="Pages" className="mt-8 flex items-center gap-4">
          {page > 1 && <Link href={linkTo(page - 1)} className="btn btn-quiet">Previous</Link>}
          <span>Page {page} of {meta.totalPages}</span>
          {page < meta.totalPages && <Link href={linkTo(page + 1)} className="btn btn-quiet">Next</Link>}
        </nav>
      )}
    </div>
  );
}
