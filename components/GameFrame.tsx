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

/** Navigate a frame without adding a joint-session-history entry. */
function goFrame(el: HTMLIFrameElement, url: string) {
  try { el.contentWindow!.location.replace(url); } catch { el.src = url; }
}

export default function GameFrame({ game }: { game: Game }) {
  const store = useStore();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const started = useRef(0);
  const [nonce, setNonce] = useState(0);
  const [help, setHelp] = useState(false);
  const [theater, setTheater] = useState(false);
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

  // Safari can leave the iframe unfocused after a tap (the game cancels the touch default), so
  // every key then lands on this page and the game never hears it. Keys that reach the page
  // body are re-focused and forwarded to the game; with the iframe focused none arrive here.
  useEffect(() => {
    const fwd = (down: boolean) => (e: KeyboardEvent) => {
      const f = frame.current;
      if (!f || e.metaKey || e.ctrlKey || e.altKey || e.key === 'Escape' || e.key === 'Tab') return;
      if (document.activeElement !== document.body) return;
      if (down) { f.focus(); f.contentWindow?.focus(); }
      send(f, { type: 'key', key: e.key, code: e.code, keyCode: e.keyCode, down });
      if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault();
    };
    const dn = fwd(true), up = fwd(false);
    window.addEventListener('keydown', dn);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []);

  useEffect(() => {
    const onVis = () => send(frame.current, { type: document.hidden ? 'pause' : 'resume' });
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Next keeps left routes mounted but hidden (Activity), so effects clean up while the DOM stays.
  // Blank the frame then, so canvas, WebGL, audio and memory go with it; reload it when shown again.
  // `cloaked` is here too: the cloak unmounts the iframe, so blank it and unregister
  // it before it goes away, and reload it when the cloak comes down.
  // Two things keep this off the back button: the frame is re-pointed with location.replace
  // (assigning `src` on a loaded iframe adds a session-history entry, so the first Back press
  // only stepped the iframe), and the first load waits a beat so the page paints and stays
  // clickable before the game starts hogging the shared main thread.
  const blanked = useRef(false);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const t = setTimeout(() => {
      if (!el.getAttribute('src')) el.src = game.entry;
      else if (blanked.current) goFrame(el, game.entry);
      blanked.current = false;
    }, 120);
    return () => {
      clearTimeout(t);
      if (el.getAttribute('src')) { blanked.current = true; goFrame(el, 'about:blank'); }
      registerFrame(null);
    };
  }, [game.entry, nonce, cloaked]);

  // Leaving the page (Next keeps it mounted but hidden) must not leave the tab-filling stage up.
  useEffect(() => () => setTheater(false), []);

  // iPad: a two-finger pinch used to zoom the page (Safari fires gesture* on the document, which
  // touch-action alone does not stop), so the game slid off-screen. Block the gesture outright
  // and swallow two-finger touchmove over the game surface.
  useEffect(() => {
    const stop = (e: Event) => e.preventDefault();
    const onTouchMove = (e: TouchEvent) => { if (e.touches.length > 1) e.preventDefault(); };
    document.addEventListener('gesturestart', stop);
    document.addEventListener('gesturechange', stop);
    document.addEventListener('gestureend', stop);
    const el = wrap.current;
    el?.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      document.removeEventListener('gesturestart', stop);
      document.removeEventListener('gesturechange', stop);
      document.removeEventListener('gestureend', stop);
      el?.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  // The stage already tracks the viewport, so the iframe (and the game inside it) resizes on its
  // own; this only re-sends focus so a rotated iPad keeps the keyboard/touch input on the game.
  useEffect(() => {
    const onResize = () => frame.current?.focus();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const press = useCallback((k: keyof typeof KEYS, down: boolean) => {
    send(frame.current, { type: 'key', ...KEYS[k], down });
  }, []);

  const restart = () => {
    setNonce((n) => n + 1);
  };

  // "Fullscreen" fills the tab instead of the OS fullscreen: the stage is fixed over the page,
  // so the game gets the whole viewport with no browser chrome change and no F11-style takeover.
  // Escape leaves it, and the exit button in the corner toggles the same state back.
  const toggleTheater = () => setTheater((v) => !v);

  useEffect(() => {
    if (!theater) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setTheater(false); };
    window.addEventListener('keydown', onKey);
    // Keys typed inside the focused game never reach this window, so Escape is also listened
    // for on the (same-origin) game document, re-attached whenever the frame reloads.
    const el = frame.current;
    let doc: Document | null | undefined;
    const hook = () => {
      doc?.removeEventListener('keydown', onKey);
      try { doc = el?.contentDocument; doc?.addEventListener('keydown', onKey); } catch { doc = null; }
    };
    hook();
    el?.addEventListener('load', hook);
    // The page must not scroll behind the fixed stage while it is up.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      el?.removeEventListener('load', hook);
      doc?.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [theater, nonce, cloaked]);

  return (
    <div ref={wrap} className={`${s.wrap} ${theater ? s.full : ''}`}>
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
          <button type="button" className="round" aria-label="Fill the tab" title="Fill the tab" aria-pressed={theater} onClick={toggleTheater}><Icon name="fullscreen" /></button>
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
            title={game.title}
            className={s.frame}
            allow="fullscreen; autoplay; gamepad"
            onLoad={() => { frame.current?.focus(); registerFrame(frame.current); }}
          />
        )}
        {theater && (
          <button type="button" className={`round ${s.fsExit}`} aria-label="Exit fill-the-tab" title="Exit" onClick={toggleTheater}><Icon name="close" /></button>
        )}
      </div>
      {showTouch && <TouchControls profile={game.controls} press={press} />}
      <p className={s.legend}>{game.keys}</p>
    </div>
  );
}
