'use client';
import Link from 'next/link';
import type { Game } from '@/lib/types';
import { categoryLabel } from '@/lib/catalog';
import s from './GameCard.module.css';

export default function GameCard({ game, best, compact }: { game: Game; best?: number; compact?: boolean }) {
  return (
    <Link href={`/play/${game.id}`} className={s.card} prefetch={compact ? false : undefined}>
      <div className={`${s.field} ${s[game.tint ?? 'sky']}`}>
        {game.thumb ? (
          <img src={game.thumb} alt="" width={640} height={440} loading="lazy" decoding="async" />
        ) : (
          <span className={s.initial} aria-hidden>{game.title.slice(0, 1)}</span>
        )}
      </div>
      <div className={s.info}>
        <h3>{game.title}</h3>
        {!compact && <p className={s.summary}>{game.summary}</p>}
        <p className={s.meta}>
          {categoryLabel(game.category)}
          {best != null && ` · Best ${best.toLocaleString('en-US')}`}
        </p>
      </div>
    </Link>
  );
}
