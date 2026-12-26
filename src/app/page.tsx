import Link from 'next/link';

export const dynamic = 'force-static';

const facts = [
  { title: 'Open 08:00 to 20:00', text: 'Book any half-hour start time, today or on a later date.' },
  { title: 'One group per slot', text: 'If your time overlaps another booking, you see which slot is taken.' },
  { title: 'Confirmed by staff', text: 'New bookings start as pending. Staff confirm them from their own page.' },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:pt-24">
          <h1 className="max-w-3xl font-sign text-6xl leading-none font-semibold text-balance sm:text-8xl">
            Find a room. Book the hour.
          </h1>
          <p className="mt-6 max-w-xl text-xl text-white/85">
            Study rooms in the library, the department blocks and the student centre, booked by time slot.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/resources" className="btn btn-sign">Browse rooms</Link>
            <Link href="/dashboard" className="btn border border-white hover:bg-white hover:text-ink">My bookings</Link>
          </div>
        </div>
        <div className="h-3 bg-sign" />
      </section>
      <section aria-label="How booking works" className="page grid gap-8 md:grid-cols-3">
        {facts.map(({ title, text }) => (
          <div key={title}>
            <h2 className="font-sign text-2xl font-semibold">{title}</h2>
            <p className="mt-2 text-muted">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
