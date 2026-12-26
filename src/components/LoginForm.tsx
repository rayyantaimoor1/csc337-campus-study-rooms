'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { getSession, signIn } from 'next-auth/react';

/** Only same-site paths are followed, so a crafted link cannot send users elsewhere after sign-in. */
const safePath = (value: string | null) => (value && /^\/(?![/\\])/.test(value) ? value : null);

export function LoginForm() {
  const callbackUrl = safePath(useSearchParams().get('callbackUrl'));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { username, password } = Object.fromEntries(new FormData(event.currentTarget));
    if (!username || !password) return setError('Enter your username and password.');

    setBusy(true);
    setError('');
    const result = await signIn('credentials', { username, password, redirect: false });
    if (result?.error) {
      setBusy(false);
      return setError(
        result.code === 'api_unavailable'
          ? 'The booking service is not responding. Try again shortly.'
          : 'Wrong username or password.',
      );
    }
    const role = (await getSession())?.user.role;
    // A full load, not router.push: the router may have cached the logged-out redirect for this page.
    window.location.assign(callbackUrl ?? (role === 'staff' ? '/staff' : '/dashboard'));
  }

  return (
    <form onSubmit={submit} noValidate className="panel mt-6 space-y-5">
      <div>
        <label htmlFor="username" className="mb-1 block font-semibold">Username</label>
        <input id="username" name="username" autoComplete="username" autoCapitalize="none" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block font-semibold">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" className="field" />
      </div>
      {error && <p role="alert" className="font-semibold text-stop">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
