import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Offline', robots: { index: false, follow: false } };

export default function Offline() {
  return (
    <main className="frame" style={{ maxWidth: 820, margin: '24px auto 80px' }}>
      <h1 style={{ fontSize: 'clamp(40px, 5vw, 64px)', marginBottom: 16 }}>You are offline</h1>
      <p>This page has not been saved on this device yet. Games you saved for offline play still work.</p>
      <p style={{ marginTop: 24 }}>
        <Link className="pill dark" href="/settings">See saved games</Link>
      </p>
    </main>
  );
}
