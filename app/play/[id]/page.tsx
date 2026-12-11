import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { games, getGame, sameCategory } from '@/lib/catalog';
import GameFrame from '@/components/GameFrame';
import GameCard from '@/components/GameCard';

export const generateStaticParams = () => games.map((g) => ({ id: g.id }));

export async function generateMetadata({ params }: PageProps<'/play/[id]'>): Promise<Metadata> {
  const game = getGame((await params).id);
  return { title: game?.title };
}

export default function Page({ params }: PageProps<'/play/[id]'>) {
  return (
    <Suspense>
      <Play params={params} />
    </Suspense>
  );
}

async function Play({ params }: { params: Promise<{ id: string }> }) {
  const game = getGame((await params).id);
  if (!game) notFound();
  const more = sameCategory(game);
  return (
    <main className="frame">
      <GameFrame key={game.id} game={game} />
      {more.length > 0 && (
        <section style={{ margin: '44px 0 64px' }}>
          <h2 style={{ fontSize: 'clamp(30px, 3.6vw, 44px)', marginBottom: 16 }}>More like this</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
            {more.map((g) => <GameCard key={g.id} game={g} compact />)}
          </div>
        </section>
      )}
    </main>
  );
}
