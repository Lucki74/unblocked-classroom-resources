'use client';
import { Suspense, useRef, type MouseEvent as ReactMouseEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { games } from '@/lib/catalog';
import { branding } from '@/lib/branding';
import { toggle } from '@/lib/cloak';
import { useStore } from '@/lib/storage';
import Icon from './Icon';
import s from './TopBar.module.css';

export default function TopBar() {
  const router = useRouter();
  const { cloak } = useStore();
  const random = () => router.push(`/play/${games[Math.floor(Math.random() * games.length)].id}`);

  // Long-press the site name (600 ms) to toggle the cloak — the touch fallback for the panic key.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fired = useRef(false);
  const cancelPress = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  const press = {
    onPointerDown: () => {
      fired.current = false;
      cancelPress();
      if (!cloak.enabled) return;
      timer.current = setTimeout(() => { fired.current = true; timer.current = null; toggle(); }, 600);
    },
    onPointerUp: cancelPress,
    onPointerLeave: cancelPress,
    onPointerCancel: cancelPress,
    onContextMenu: (e: ReactMouseEvent) => { if (timer.current) e.preventDefault(); },
    onClick: (e: ReactMouseEvent) => {
      if (fired.current) { e.preventDefault(); fired.current = false; }
    },
  };

  return (
    <header className={`frame ${s.bar}`}>
      <Link href="/" className={s.logo} {...press}>
        <span className={s.dot}><Icon name="play" size={18} /></span>
        <span className={s.name}>{branding.name}</span>
      </Link>
      <nav className={s.nav} aria-label="Main">
        <Suspense fallback={<Links />}><CurrentLinks /></Suspense>
        <button type="button" className="pill dark" onClick={random}><Icon name="dice" size={20} />Random</button>
      </nav>
    </header>
  );
}

function CurrentLinks() {
  const path = usePathname();
  const view = useSearchParams().get('view');
  return <Links cur={(v) => (path === '/' && view === v ? 'page' : undefined)} />;
}

function Links({ cur = () => undefined }: { cur?: (v: string | null) => 'page' | undefined }) {
  return (
    <>
      <Link href="/" aria-current={cur(null)}>All</Link>
      <Link href="/?view=favorites" aria-current={cur('favorites')}><Icon name="heart" size={20} />Favorites</Link>
      <Link href="/?view=recent" aria-current={cur('recent')}><Icon name="clock" size={20} />Recent</Link>
    </>
  );
}
