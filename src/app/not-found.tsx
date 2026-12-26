import Link from 'next/link';
import { Notice } from '@/components/Notice';

export default function NotFound() {
  return (
    <Notice code="404" title="This page does not exist">
      <p>Check the address, or start again from the home page.</p>
      <Link href="/" className="btn">Go to the home page</Link>
    </Notice>
  );
}
