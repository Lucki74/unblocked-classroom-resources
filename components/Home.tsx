'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Category, Game } from '@/lib/types';
import { categories, games, getGame, popular, recentlyAdded } from '@/lib/catalog';
import { search } from '@/lib/search';
import { useStore } from '@/lib/storage';
import GameCard from './GameCard';
import Icon from './Icon';
import s from './Home.module.css';

const PAGE = 24;

function Grid({ list, best }: { list: Game[]; best: Record<string, number> }) {
  const [shown, setShown] = useState(PAGE);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShown((n) => n + PAGE), {
      rootMargin: '600px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <div className={s.grid}>
        {list.slice(0, shown).map((g) => <GameCard key={g.id} game={g} best={best[g.id]} />)}
      </div>
      {shown < list.length && <div ref={sentinel} aria-hidden className={s.sentinel} />}
    </>
  );
}

function Shelf({ title, list, best }: { title: string; list: Game[]; best: Record<string, number> }) {
  if (!list.length) return null;
  return (
    <section className={s.shelf} aria-label={title}>
      <h2 className={s.h2}>{title}</h2>
      <div className={s.row}>
        {list.map((g) => <GameCard key={g.id} game={g} best={best[g.id]} />)}
      </div>
    </section>
  );
}

export default function Home() {
  const view = useSearchParams().get('view');
  const router = useRouter();
  const store = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === '/' && !typing) {
        e.preventDefault();
        input.current?.focus();
      } else if (e.key === 'Escape' && e.target === input.current) setQ('');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const base = useMemo(() => {
    if (view === 'favorites') return store.favorites.map(getGame).filter(Boolean) as Game[];
    if (view === 'recent') return store.recents.map((r) => getGame(r.id)).filter(Boolean) as Game[];
    return [...games].sort((a, b) => a.title.localeCompare(b.title));
  }, [view, store.favorites, store.recents]);

  const list = useMemo(
    () => search(cat === 'all' ? base : base.filter((g) => g.category === cat), q),
    [base, cat, q],
  );
  const usedCats = useMemo(() => categories.filter((c) => games.some((g) => g.category === c.id)), []);
  const browsing = !q && cat === 'all' && !view;
  const heading = view === 'favorites' ? 'Favorites' : view === 'recent' ? 'Recently played' : 'Pick something to play';

  const top = popular()[0];
  const random = () => router.push(`/play/${games[Math.floor(Math.random() * games.length)].id}`);
  const searchBox = (
    <label className={s.search}>
      <Icon name="search" />
      <span className="sr">Search games</span>
      <input
        ref={input}
        type="search"
        placeholder={`Search ${games.length} games (press /)`}
        autoComplete="off"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </label>
  );

  return (
    <main className="frame">
      {view ? (
        <div className={s.viewHead}>
          <h1 className={s.h1}>{heading}</h1>
          {searchBox}
        </div>
      ) : (
        <div className={s.bento}>
          <section className={s.hero} aria-labelledby="hero-h">
            <h1 id="hero-h">Pick a game. Play it right here.</h1>
            <p>Open-source puzzles and arcade games, self-hosted. Your best scores and favorites stay on this device.</p>
            <div className={s.heroRow}>
              {top && (
                <Link className="pill sun" href={`/play/${top.id}`}><Icon name="play" size={20} />Play {top.title}</Link>
              )}
              <a className="pill ghost" href="#everything">Browse all</a>
            </div>
          </section>
          <div className={s.side}>
            {searchBox}
            <div className={s.fact}><strong>{games.length}</strong><span>games to try, each with its own best score</span></div>
            <div className={s.lucky}>
              <p>Feeling lucky? Let the hub choose.</p>
              <button type="button" className={s.dice} aria-label="Random game" onClick={random}><Icon name="dice" /></button>
            </div>
          </div>
        </div>
      )}
      <div className={s.tabs} role="tablist" aria-label="Categories">
        {[{ id: 'all' as const, label: 'All' }, ...usedCats].map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      {browsing && (
        <>
          <Shelf title="Popular right now" list={popular()} best={store.best} />
          <Shelf title="Recently added" list={recentlyAdded()} best={store.best} />
          <h2 className={s.h2} id="everything">Everything</h2>
        </>
      )}

      {list.length ? (
        <Grid key={`${view}-${cat}-${q}`} list={list} best={store.best} />
      ) : (
        <p className={s.empty}>
          {q ? 'Nothing called that.' : view === 'favorites' ? 'No favorites yet.' : 'Nothing here yet.'}{' '}
          {q && <button className="textbtn" onClick={() => setQ('')}>Clear search</button>}
        </p>
      )}
    </main>
  );
}
