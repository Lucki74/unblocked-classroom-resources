// Trophies are worked out from what the store already holds, so there is nothing extra to save or sync.
import type { Game } from './types';
import type { Store } from './storage';

export type Trophy = { id: string; name: string; how: string; got: boolean };

const MIN = 60_000;
const weekend = (day: string) => {
  const d = new Date(day + 'T12:00').getDay();
  return d === 0 || d === 6;
};

export function trophiesFor(g: Pick<Game, 'id' | 'score'>, s: Store): Trophy[] {
  const ms = s.playtime[g.id] ?? 0;
  const days = s.days[g.id] ?? [];
  const list: Trophy[] = [
    { id: 'settling', name: 'Settling in', how: 'Play for 10 minutes', got: ms >= 10 * MIN },
    { id: 'marathon', name: 'Marathon', how: 'Play for an hour in total', got: ms >= 60 * MIN },
    { id: 'weekender', name: 'Weekender', how: 'Play on a Saturday or Sunday', got: days.some(weekend) },
    { id: 'regular', name: 'Regular', how: 'Play on 5 different days', got: days.length >= 5 },
  ];
  if (g.score) {
    const rank = s.ranks[g.id];
    list.unshift(
      { id: 'scored', name: 'On the board', how: 'Finish a run with a score', got: s.best[g.id] != null },
      { id: 'top100', name: 'Top 100', how: 'Reach the top 100 on the leaderboard', got: !!rank && rank <= 100 },
      { id: 'top10', name: 'Top 10', how: 'Reach the top 10 on the leaderboard', got: !!rank && rank <= 10 },
    );
  }
  return list;
}
