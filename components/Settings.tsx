'use client';
import { useEffect, useState } from 'react';
import { clearGameData, setCloak, setNickname, setSettings, useStore } from '@/lib/storage';
import { keyLabel } from '@/lib/cloak';
import { games } from '@/lib/catalog';
import { offlineStatus, removeOffline, saveOffline } from '@/lib/offline';
import { flush } from '@/lib/scores';
import s from './Settings.module.css';

const WARN = 4 * 1024 * 1024;
const MB = (b: number) => `${(b / 1024 / 1024).toFixed(1)} MB`;

function localBytes() {
  let n = 0;
  for (const k of Object.keys(localStorage)) n += (k.length + (localStorage.getItem(k)?.length ?? 0)) * 2;
  return n;
}

export default function Settings() {
  const store = useStore();
  const { touch, muted } = store.settings;
  const [name, setName] = useState<string | null>(null);
  const [usage, setUsage] = useState<{ local: number; total?: number } | null>(null);
  const [cleared, setCleared] = useState(false);
  const [nickError, setNickError] = useState(false);

  const measure = async () => {
    const est = await navigator.storage?.estimate?.().catch(() => undefined);
    setUsage({ local: localBytes(), total: est?.usage });
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { measure(); }, []);

  return (
    <div className={s.list}>
      <section className={s.row}>
        <div>
          <h2>Touch controls</h2>
          <p>Auto shows on-screen buttons on touch screens for games that need a keyboard.</p>
        </div>
        <div className={s.seg} role="group" aria-label="Touch controls">
          {(['auto', 'on', 'off'] as const).map((v) => (
            <button key={v} type="button" aria-pressed={touch === v} onClick={() => setSettings({ touch: v })}>
              {v === 'auto' ? 'Auto' : v === 'on' ? 'On' : 'Off'}
            </button>
          ))}
        </div>
      </section>

      <section className={s.row}>
        <div>
          <h2>Sound</h2>
          <p>Mutes every game, including ones you open later.</p>
        </div>
        <div className={s.seg} role="group" aria-label="Sound">
          <button type="button" aria-pressed={!muted} onClick={() => setSettings({ muted: false })}>On</button>
          <button type="button" aria-pressed={muted} onClick={() => setSettings({ muted: true })}>Muted</button>
        </div>
      </section>

      <CloakSettings />

      <section className={s.row}>
        <div>
          <h2><label htmlFor="nick">Nickname</label></h2>
          <p>Shown next to your scores on the leaderboards. 3 to 16 letters, digits or underscores.</p>
          {nickError && <p className={s.warn} role="alert">That name can&apos;t be used. Try another.</p>}
        </div>
        <input
          id="nick"
          className={s.input}
          maxLength={16}
          autoComplete="off"
          spellCheck={false}
          placeholder="Anonymous"
          value={name ?? store.nickname ?? ''}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={nickError}
          onBlur={() => {
            if (name == null) return;
            const ok = setNickname(name);
            setNickError(!ok);
            if (ok) { setName(null); flush(); }
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </section>

      <section className={s.row}>
        <div>
          <h2>Storage</h2>
          <p>
            {usage
              ? `Saved games use ${MB(usage.local)}${usage.total != null ? ` (${MB(usage.total)} with offline copies)` : ''}.`
              : 'Measuring…'}
          </p>
          {usage && usage.local > WARN && (
            <p className={s.warn} role="status">Storage is nearly full. Clearing game data frees it; your scores and favorites stay.</p>
          )}
          {cleared && <p role="status">Game data cleared.</p>}
        </div>
        <button
          type="button"
          className="pill dark"
          onClick={async () => {
            if (!confirm('Clear what the games saved, including games in progress? Scores, favorites and settings stay.')) return;
            clearGameData();
            setCleared(true);
            measure();
          }}
        >
          Clear game data
        </button>
      </section>

      <OfflineGames onChange={measure} />
    </div>
  );
}

function CloakSettings() {
  const { cloak } = useStore();
  const { enabled, panicKey, tabCloak, fakeScreen } = cloak;
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    if (!capturing) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape'].includes(e.key)) return;
      setCloak({ panicKey: e.key });
      setCapturing(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [capturing]);

  return (
    <>
      <section className={s.row}>
        <div>
          <h2>Cloak</h2>
          <p>
            Hides the page behind a notes screen. Press <b>{keyLabel({ key: panicKey })}</b> or
            long-press the site name to cloak; <b>Esc</b> brings it back.
          </p>
        </div>
        <div className={s.seg} role="group" aria-label="Cloak">
          <button type="button" aria-pressed={enabled} onClick={() => setCloak({ enabled: true })}>On</button>
          <button type="button" aria-pressed={!enabled} onClick={() => setCloak({ enabled: false })}>Off</button>
        </div>
      </section>

      {enabled && (
        <>
          <section className={s.row}>
            <div>
              <h2>Panic key</h2>
              <p>The key that toggles the cloak. Click, then press the key you want.</p>
            </div>
            <button
              type="button"
              className={`pill ${capturing ? 'dark' : 'ghost'}`}
              onClick={() => setCapturing(true)}
              onBlur={() => setCapturing(false)}
            >
              {capturing ? 'Press a key…' : keyLabel({ key: panicKey })}
            </button>
          </section>

          <section className={s.row}>
            <div>
              <h2>Cloak screen</h2>
              <p>What shows while a game is hidden.</p>
            </div>
            <div className={s.seg} role="group" aria-label="Cloak screen">
              {(['notes', 'help'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={fakeScreen === v} onClick={() => setCloak({ fakeScreen: v })}>
                  {v === 'notes' ? 'Notes' : 'Help'}
                </button>
              ))}
            </div>
          </section>

          <section className={s.row}>
            <div>
              <h2>Tab name</h2>
              <p>Keeps the browser tab reading as the site while a game is open, with a plain favicon.</p>
            </div>
            <div className={s.seg} role="group" aria-label="Tab name">
              <button type="button" aria-pressed={tabCloak} onClick={() => setCloak({ tabCloak: true })}>On</button>
              <button type="button" aria-pressed={!tabCloak} onClick={() => setCloak({ tabCloak: false })}>Off</button>
            </div>
          </section>
        </>
      )}
    </>
  );
}

type Status = 'saved' | 'partial' | 'none' | 'busy' | 'error';

function OfflineGames({ onChange }: { onChange: () => void }) {
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (!('caches' in window) || !('serviceWorker' in navigator)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSupported(false);
      return;
    }
    games.forEach((g) => offlineStatus(g.id).then((v) => setStatus((s) => ({ ...s, [g.id]: v }))));
  }, []);

  const run = async (id: string, fn: () => Promise<unknown>) => {
    setStatus((s) => ({ ...s, [id]: 'busy' }));
    try {
      await fn();
      setStatus((s) => ({ ...s, [id]: 'none' }));
      const v = await offlineStatus(id);
      setStatus((s) => ({ ...s, [id]: v }));
    } catch {
      setStatus((s) => ({ ...s, [id]: 'error' }));
    }
    onChange();
  };

  return (
    <section className={s.block}>
      <h2>Offline games</h2>
      <p>Saved games play without a connection. The browser can delete copies when space runs low; download them again here.</p>
      {!supported ? (
        <p className={s.warn}>This browser cannot save games for offline play.</p>
      ) : (
        <ul className={s.games}>
          {games.map((g) => {
            const st = status[g.id];
            return (
              <li key={g.id}>
                <span className={s.gameName}>{g.title}</span>
                <span className={s.state} role="status">
                  {st === 'saved' ? 'Saved' : st === 'partial' ? 'Some files were removed' : st === 'busy' ? 'Working…' : st === 'error' ? 'Download failed' : st === 'none' ? 'Not saved' : ''}
                </span>
                {st === 'saved' ? (
                  <button type="button" className="pill ghost" onClick={() => run(g.id, () => removeOffline(g.id))}>Remove</button>
                ) : (
                  <button type="button" className="pill dark" disabled={st === 'busy'} onClick={() => run(g.id, () => saveOffline(g.id))}>
                    {st === 'partial' || st === 'error' ? 'Download again' : 'Download'}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
