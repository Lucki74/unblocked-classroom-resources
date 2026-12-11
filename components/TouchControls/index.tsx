'use client';
import { useRef, type ReactNode } from 'react';
import type { ControlProfile } from '@/lib/types';
import { KEYS } from '@/lib/bridge';
import Icon from '../Icon';
import s from './TouchControls.module.css';

type Press = (key: keyof typeof KEYS, down: boolean) => void;

function Pad({ k, label, press, className }: { k: keyof typeof KEYS; label: ReactNode; press: Press; className?: string }) {
  const held = useRef(false);
  const set = (down: boolean) => {
    if (held.current === down) return;
    held.current = down;
    press(k, down);
  };
  return (
    <button
      type="button"
      className={`${s.pad} ${className ?? ''}`}
      aria-label={KEYS[k].code}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(true); }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );
}

function AimDrag({ press }: { press: Press }) {
  const origin = useRef<{ x: number; y: number } | null>(null);
  const held = useRef(new Set<keyof typeof KEYS>());
  const apply = (want: Set<keyof typeof KEYS>) => {
    held.current.forEach((k) => !want.has(k) && press(k, false));
    want.forEach((k) => !held.current.has(k) && press(k, true));
    held.current = want;
  };
  return (
    <div
      className={s.aim}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); origin.current = { x: e.clientX, y: e.clientY }; }}
      onPointerMove={(e) => {
        if (!origin.current) return;
        const dx = e.clientX - origin.current.x, dy = e.clientY - origin.current.y, want = new Set<keyof typeof KEYS>();
        if (dx < -16) want.add('left'); if (dx > 16) want.add('right');
        if (dy < -16) want.add('up'); if (dy > 16) want.add('down');
        apply(want);
      }}
      onPointerUp={() => { origin.current = null; apply(new Set()); }}
      onPointerCancel={() => { origin.current = null; apply(new Set()); }}
    >
      Drag to aim
    </div>
  );
}

export default function TouchControls({ profile, press }: { profile: ControlProfile; press: Press }) {
  if (profile === 'direct-touch') return null;
  return (
    <div className={s.wrap}>
      {profile === 'dpad-action' && (
        <>
          <div className={s.dpad}>
            <Pad k="up" label={<Icon name="up" />} press={press} className={s.up} />
            <Pad k="left" label={<Icon name="left" />} press={press} className={s.left} />
            <Pad k="right" label={<Icon name="right" />} press={press} className={s.right} />
            <Pad k="down" label={<Icon name="down" />} press={press} className={s.down} />
          </div>
          <div className={s.actions}>
            <Pad k="z" label="A" press={press} className={s.a} />
            <Pad k="space" label="B" press={press} className={s.b} />
          </div>
        </>
      )}
      {profile === 'steer-pedals' && (
        <>
          <div className={s.actions}>
            <Pad k="left" label={<Icon name="left" />} press={press} />
            <Pad k="right" label={<Icon name="right" />} press={press} />
          </div>
          <div className={s.actions}>
            <Pad k="down" label="Brake" press={press} />
            <Pad k="up" label="Gas" press={press} />
          </div>
        </>
      )}
      {profile === 'one-button' && (
        <div className={s.actions} style={{ marginInline: 'auto' }}>
          <Pad k="space" label="Tap" press={press} className={s.wide} />
        </div>
      )}
      {profile === 'aim-drag' && (
        <>
          <AimDrag press={press} />
          <div className={s.actions}><Pad k="space" label="Fire" press={press} /></div>
        </>
      )}
    </div>
  );
}
