import type { Metadata } from 'next';
import Settings from '@/components/Settings';

export const metadata: Metadata = { title: 'Settings', robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="frame" style={{ maxWidth: 820, marginBottom: 80 }}>
      <h1 style={{ fontSize: 'clamp(40px, 5vw, 64px)', margin: '24px 0 24px' }}>Settings</h1>
      <Settings />
    </main>
  );
}
