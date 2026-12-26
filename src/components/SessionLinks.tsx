'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { useQueryClient } from '@tanstack/react-query';

const link = 'cursor-pointer py-2 font-medium hover:text-sign';

/** Reads the session in the browser so that the shared layout, and the pages in it, can stay static. */
export function SessionLinks() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  if (!session) {
    return (
      <>
        <Link href="/dashboard" className={link}>My bookings</Link>
        <Link href="/login" className={link}>Sign in</Link>
      </>
    );
  }

  const leave = () => {
    queryClient.clear();
    void signOut({ redirectTo: '/' });
  };

  return (
    <>
      {session.user.role === 'staff' ? (
        <Link href="/staff" className={link}>Manage bookings</Link>
      ) : (
        <Link href="/dashboard" className={link}>My bookings</Link>
      )}
      <button type="button" onClick={leave} className={link}>
        Sign out <span className="text-white/70">({session.user.name})</span>
      </button>
    </>
  );
}
