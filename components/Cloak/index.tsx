'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { branding } from '@/lib/branding';
import { useStore } from '@/lib/storage';
import { activate, deactivate, getFrame, isCloaked, subscribeFrames, toggle, typing, useCloaked } from '@/lib/cloak';
import Overlay from './Overlay';

const CLOAK_ICON = '/icons/cloak-favicon.svg';

export default function Cloak() {
  const { cloak } = useStore();
  const { enabled, panicKey, tabCloak, fakeScreen } = cloak;
  const cloaked = useCloaked();
  const router = useRouter();
  const path = usePathname();
  const lastQ = useRef(0);
  // The parent handler, so keys arriving inside the game iframe can be forwarded to it.
  const parentKey = useRef<(e: KeyboardEvent) => void>(() => {});

  // Cloak turned off in settings while the overlay is up: bring the site back.
  useEffect(() => {
    if (!enabled && isCloaked()) deactivate();
  }, [enabled]);

  // Panic key and ?? shortcut on the parent page.
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (isCloaked()) {
        if (e.key === 'Escape' || e.key === panicKey) {
          e.preventDefault();
          deactivate();
        }
        return;
      }
      if (e.key === panicKey && !typing(e)) {
        e.preventDefault();
        activate();
        return;
      }
      // Two question marks in quick succession open the hidden settings.
      if (e.key === '?' && !typing(e)) {
        const now = Date.now();
        if (now - lastQ.current < 800) {
          lastQ.current = 0;
          router.push('/settings');
        } else {
          lastQ.current = now;
        }
      }
    };
    parentKey.current = onKey;
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, panicKey, router]);

  // Panic key while the game iframe has focus (keydown inside it never reaches the parent).
  useEffect(() => {
    if (!enabled) return;
    const cleanups: (() => void)[] = [];
    const sync = () => {
      cleanups.forEach((c) => c());
      cleanups.length = 0;
      const doc = getFrame()?.contentDocument;
      if (!doc) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === panicKey) {
          e.preventDefault();
          toggle();
        } else if (!typing(e)) {
          parentKey.current(e);
        }
      };
      doc.addEventListener('keydown', onKey);
      cleanups.push(() => doc.removeEventListener('keydown', onKey));
    };
    sync();
    return subscribeFrames(sync);
  }, [enabled, panicKey]);

  // Tab cloak: keep the tab reading as the site while a game page is open.
  useEffect(() => {
    if (!enabled || !tabCloak || !path.startsWith('/play/')) return;
    const link = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
    const prevHref = link?.getAttribute('href') ?? null;
    const apply = () => {
      if (document.title !== branding.siteTitle) document.title = branding.siteTitle;
      if (link) link.href = CLOAK_ICON;
    };
    apply();
    document.addEventListener('visibilitychange', apply);
    return () => {
      document.removeEventListener('visibilitychange', apply);
      if (link && prevHref) link.href = prevHref;
    };
  }, [enabled, tabCloak, path, cloaked]);

  if (!cloaked) return null;
  return <Overlay screen={fakeScreen} />;
}