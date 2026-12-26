'use client';

import { Notice } from '@/components/Notice';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Notice title="This page could not load">
      <p>The booking service is not responding. Wait a moment, then try again.</p>
      <button type="button" onClick={reset} className="btn">Try again</button>
    </Notice>
  );
}
