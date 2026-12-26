import Link from 'next/link';
import { SessionLinks } from './SessionLinks';

export function NavBar() {
  return (
    <header className="bg-ink text-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3">
        <Link href="/" className="mr-auto border-l-8 border-sign pl-3 font-sign text-2xl font-semibold">
          Campus Study Rooms
        </Link>
        <Link href="/resources" className="py-2 font-medium hover:text-sign">
          Rooms
        </Link>
        <SessionLinks />
      </nav>
    </header>
  );
}
