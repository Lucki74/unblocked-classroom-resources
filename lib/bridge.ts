'use client';

export type ToGame =
  | { type: 'key'; key: string; code: string; keyCode: number; down: boolean }
  | { type: 'mute'; value: boolean }
  | { type: 'pause' | 'resume' | 'restart' }
  | { type: 'render-scale'; value: number };

export type FromGame = { type: 'ready' } | { type: 'score'; value: number };

export function send(frame: HTMLIFrameElement | null, msg: ToGame) {
  frame?.contentWindow?.postMessage({ ucr: 1, ...msg }, location.origin);
}

export function listen(frame: () => HTMLIFrameElement | null, fn: (m: FromGame) => void) {
  const onMessage = (e: MessageEvent) => {
    if (e.origin !== location.origin || e.source !== frame()?.contentWindow) return;
    if (e.data?.ucr === 1) fn(e.data as FromGame);
  };
  window.addEventListener('message', onMessage);
  return () => window.removeEventListener('message', onMessage);
}

export const KEYS: Record<string, { key: string; code: string; keyCode: number }> = {
  up: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
  down: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  left: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  right: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  space: { key: ' ', code: 'Space', keyCode: 32 },
  enter: { key: 'Enter', code: 'Enter', keyCode: 13 },
  z: { key: 'z', code: 'KeyZ', keyCode: 90 },
  x: { key: 'x', code: 'KeyX', keyCode: 88 },
};
