'use client';
import { useSyncExternalStore } from 'react';

/** The iframe currently mounted on screen, so the cloak can watch it for the panic key
 *  (keydown inside a focused iframe never reaches the parent window). */
let frameEl: HTMLIFrameElement | null = null;
const frameListeners = new Set<() => void>();

export function registerFrame(el: HTMLIFrameElement | null) {
  frameEl = el;
  frameListeners.forEach((l) => l());
}
export function subscribeFrames(l: () => void) {
  frameListeners.add(l);
  return () => { frameListeners.delete(l); };
}
export const getFrame = () => frameEl;

/** Whether the cloak is up right now. Separate from the setting: the setting says the
 *  feature is on, this says the overlay is showing. */
let active = false;
const listeners = new Set<() => void>();
const setActive = (v: boolean) => {
  if (active === v) return;
  active = v;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => { listeners.delete(l); };
};

export const isCloaked = () => active;
export const useCloaked = () => useSyncExternalStore(subscribe, () => active, () => false);
export const activate = () => setActive(true);
export const deactivate = () => setActive(false);
export const toggle = () => setActive(!active);

/** True when a key press belongs to a text field (don't cloak while typing). */
export function typing(e: Event) {
  const t = e.target as HTMLElement | null;
  if (!t || !t.tagName) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || t.isContentEditable;
}

/** Human-readable label for a key event, for the settings UI. */
export function keyLabel(e: KeyboardEvent | { key: string }) {
  const k = e.key;
  if (k === ' ') return 'Space';
  if (k === 'Escape') return 'Esc';
  if (k.length === 1) return k;
  return k;
}