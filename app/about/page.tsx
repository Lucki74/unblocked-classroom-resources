import type { Metadata } from 'next';
import Link from 'next/link';
import { games } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Credits' };

export default function About() {
  const list = [...games].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <main className="frame" style={{ maxWidth: 820, marginBottom: 80 }}>
      <h1 style={{ fontSize: 'clamp(40px, 5vw, 64px)', margin: '24px 0 16px' }}>
        Credits
      </h1>
      <p>Every game here was made by people, and each one is credited below with its license.</p>
      <ul style={{ padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
        {list.map((g) => (
          <li key={g.id} style={{ padding: '16px 20px', background: 'var(--card)', borderRadius: 'var(--r)' }}>
            <strong>{g.title}</strong> by {g.source.authors.join(', ')}
            <br />
            <span className="small muted">
              {g.source.license} · <a href={g.source.url}>{/GPL/.test(g.source.license) ? 'Source code' : 'Original'}</a>
            </span>
          </li>
        ))}
      </ul>
      <p className="small muted" style={{ marginTop: 32 }}><Link href="/settings">Settings</Link></p>
    </main>
  );
}
