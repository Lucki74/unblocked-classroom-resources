'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { Game } from '@/lib/types';
import { KEYS, listen, send } from '@/lib/bridge';
import { registerFrame, useCloaked } from '@/lib/cloak';
import { pushRecent, recordBest, setSettings, toggleFavorite, useStore } from '@/lib/storage';
import TouchControls from './TouchControls';
import Icon from './Icon';
import { flush, refreshRank, submitScore } from '@/lib/scores';
import s from './GameFrame.module.css';

const coarse = (cb: () => void) => {
  const mq = matchMedia('(pointer: coarse)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useCoarse = () => useSyncExternalStore(coarse, () => matchMedia('(pointer: coarse)').matches, () => false);

export default function GameFrame({ game }: { game: Game }) {
  const store = useStore();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const started = useRef(0);
  const [nonce, setNonce] = useState(0);
  const [help, setHelp] = useState(false);
  const [fallbackFull, setFallbackFull] = useState(false);
  const isCoarse = useCoarse();
  const cloaked = useCloaked();
  const { touch, muted } = store.settings;
  const showTouch = game.controls !== 'direct-touch' && (touch === 'on' || (touch === 'auto' && isCoarse));
  const best = store.best[game.id];
  const fav = store.favorites.includes(game.id);
  const rank = store.ranks[game.id];

  useEffect(() => {
    pushRecent(game.id);
    if (game.score) flush().then(() => refreshRank(game.id));
  }, [game.id, game.score]);

  useEffect(() => {
    started.current = Date.now();
    return listen(() => frame.current, (m) => {
      if (m.type === 'ready') {
        started.current = Date.now();
        send(frame.current, { type: 'mute', value: muted });
      } else if (m.type === 'score' && game.score) {
        const runMs = Date.now() - started.current;
        if (runMs < game.score.minRunMs) return;
        recordBest(game.id, m.value, game.score.higherIsBetter);
        if (Number.isSafeInteger(m.value)) submitScore(game.id, m.value, runMs);
        started.current = Date.now();
      }
    });
    // muted read at mount only; changes go through the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, nonce]);

  useEffect(() => { send(frame.current, { type: 'mute', value: muted }); }, [muted]);

  useEffect(() => {
    const onVis = () => send(frame.current, { type: document.hidden ? 'pause' : 'resume' });
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Next keeps left routes mounted but hidden (Activity), so effects clean up while the DOM stays.
  // Blank the frame then, so canvas, WebGL, audio and memory go with it; reload it when shown again.
  // `cloaked` is here too: the cloak unmounts the iframe, so blank it and unregister
  // it before it goes away, and reload it when the cloak comes down.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    if (el.getAttribute('src') !== game.entry) el.src = game.entry;
    return () => { el.src = 'about:blank'; registerFrame(null); };
  }, [game.entry, nonce, cloaked]);

  const press = useCallback((k: keyof typeof KEYS, down: boolean) => {
    send(frame.current, { type: 'key', ...KEYS[k], down });
  }, []);

  const restart = () => {
    setNonce((n) => n + 1);
  };

  // Fullscreen the stage alone — game only, no toolbar or page chrome around it.
  type FsEl = HTMLDivElement & { webkitRequestFullscreen?: () => void };
  const fullscreen = async () => {
    const el = stage.current as FsEl | null;
    if (!el) return;
    if (matchMedia('(display-mode: standalone)').matches) return setFallbackFull((v) => !v);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else setFallbackFull((v) => !v);
    } catch {
      setFallbackFull((v) => !v);
    }
  };
  const exitFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setFallbackFull(false);
  };

  return (
    <div ref={wrap} className={`${s.wrap} ${fallbackFull ? s.full : ''}`}>
      <div className={s.toolbar} role="toolbar" aria-label="Game controls">
        <Link href="/" className={s.back}><Icon name="back" />Back</Link>
        <h1 className={s.title}>{game.title}</h1>
        {game.score && (
          <span className={s.stat}>
            {best != null ? <>Personal best <b>{best.toLocaleString('en-US')}</b> {game.score.unit}</> : 'No best yet'}
          </span>
        )}
        {game.score && (rank ? (
          <span className={s.stat}>Global rank <b>#{rank.toLocaleString('en-US')}</b></span>
        ) : !store.nickname ? (
          <Link href="/settings#nick" className={s.stat}>Join the leaderboard</Link>
        ) : null)}
        <div className={s.btns}>
          <button type="button" className="round" aria-label="Restart" title="Restart" onClick={restart}><Icon name="restart" /></button>
          <button type="button" className="round" aria-label="Mute" title={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} onClick={() => setSettings({ muted: !muted })}>
            <Icon name={muted ? 'mute' : 'volume'} />
          </button>
          <button type="button" className={`round ${s.fav}`} aria-label="Favorite" title="Favorite" aria-pressed={fav} onClick={() => toggleFavorite(game.id)}>
            <Icon name="heart" filled={fav} />
          </button>
          <button type="button" className="round" aria-label="Fullscreen" title="Fullscreen" onClick={fullscreen}><Icon name="fullscreen" /></button>
          {game.controls !== 'direct-touch' && (
            <div className={s.seg} role="group" aria-label="Touch controls">
              {(['auto', 'on', 'off'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={touch === v} onClick={() => setSettings({ touch: v })}>
                  {v === 'auto' ? 'Auto' : v === 'on' ? 'On' : 'Off'}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="round" aria-label="Help" title="Help" aria-expanded={help} onClick={() => setHelp((h) => !h)}><Icon name="help" /></button>
        </div>
      </div>
      {help && (
        <div className={s.help}>
          <p><strong>Keys:</strong> {game.keys}</p>
          <p className="small muted">Restart reloads the game. Your best score is saved on this device.</p>
        </div>
      )}
      <div ref={stage} className={s.stage}>
        {!cloaked && (
          <iframe
            key={nonce}
            ref={frame}
            src={game.entry}
            title={game.title}
            className={s.frame}
            allow="fullscreen; autoplay; gamepad"
            onLoad={() => { frame.current?.focus(); registerFrame(frame.current); }}
          />
        )}
        <button type="button" className={`round ${s.fsExit}`} aria-label="Exit fullscreen" title="Exit fullscreen" onClick={exitFull}>✕</button>
      </div>
      {showTouch && <TouchControls profile={game.controls} press={press} />}
      <p className={s.legend}>{game.keys}</p>
    </div>
  );
}
