/* Shared helpers for the five concept pages. Concept-only code, not production. */
(function () {
  const C = window.CATALOG;
  const ROOT = '../../public';
  const TINT = { coral: '#ff6a4d', teal: '#18a7a5', sky: '#5aa9ff', sun: '#ffc93c', ink: '#7c8cff' };
  const CONTROLS = {
    'dpad-action': 'D-pad + action',
    'steer-pedals': 'Steer + pedals',
    'one-button': 'One button',
    'aim-drag': 'Aim and drag',
    'direct-touch': 'Touch native',
  };

  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const sat = (h) => {
    const c = rgb(h), mx = Math.max(...c), mn = Math.min(...c);
    return { s: mx ? (mx - mn) / mx : 0, v: mx / 255 };
  };

  const games = C.games.filter((g) => g.thumb);
  const K = {
    games,
    categories: C.categories.filter((c) => games.some((g) => g.category === c.id)),
    art: (g) => ROOT + g.thumb,
    byId: (id) => games.find((g) => g.id === id),
    cat: (id) => (C.categories.find((c) => c.id === id) || {}).label || id,
    controls: (g) => CONTROLS[g.controls] || 'Keyboard',
    popular: () => games.filter((g) => g.popular).sort((a, b) => a.popular - b.popular),
    newest: () => [...games].sort((a, b) => b.added.localeCompare(a.added) || a.title.localeCompare(b.title)),
    az: () => [...games].sort((a, b) => a.title.localeCompare(b.title)),
    /** Accent for a game: sampled vivid colour, or its catalog tint when the art is too dark or grey. */
    accent(g) {
      const v = g.color && g.color.vivid;
      if (v) { const m = sat(v); if (m.s > 0.25 && m.v > 0.35) return v; }
      return TINT[g.tint] || '#6d8cff';
    },
    /** Readable text colour on a solid background. */
    ink(h) {
      const L = rgb(h).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
      const lum = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
      return (lum + 0.05) / 0.05 > 1.05 / (lum + 0.05) ? '#0d0e12' : '#ffffff';
    },
    date: (iso) => new Date(iso + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    keys: (g) => (g.keys || '').split(/\s*·\s*/).filter(Boolean),
    favs: {
      all: () => new Set(JSON.parse(localStorage.getItem('concept-favs') || '[]')),
      has: (id) => K.favs.all().has(id),
      toggle(id) { const s = K.favs.all(); s.has(id) ? s.delete(id) : s.add(id); localStorage.setItem('concept-favs', JSON.stringify([...s])); return s.has(id); },
    },
    icon: (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`,
    toast(msg) {
      let t = document.querySelector('.k-toast');
      if (!t) { t = document.createElement('div'); t.className = 'k-toast'; t.setAttribute('role', 'status'); document.body.append(t); }
      t.textContent = msg; t.classList.add('on');
      clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
    },
    play: (g) => K.toast(`Opens /play/${g.id} on the live site`),
    hexA: (h, a) => { const [r, g, b] = rgb(h); return `rgb(${r} ${g} ${b} / ${a})`; },
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    clock(el) {
      const tick = () => { el.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
      tick(); setInterval(tick, 15000);
    },
    /** Roving focus across a row of buttons with arrow keys. */
    row(container, sel, onMove) {
      container.addEventListener('keydown', (e) => {
        const items = [...container.querySelectorAll(sel)];
        const i = items.indexOf(document.activeElement);
        if (i < 0) return;
        let n = i;
        if (e.key === 'ArrowRight') n = Math.min(items.length - 1, i + 1);
        else if (e.key === 'ArrowLeft') n = Math.max(0, i - 1);
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = items.length - 1;
        else return;
        e.preventDefault();
        items[n].focus({ preventScroll: true });
        items[n].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: K.reduced ? 'auto' : 'smooth' });
        onMove && onMove(items[n], n);
      });
    },
    /** Arrow-key focus across a CSS grid, columns measured from layout. */
    grid(container, sel) {
      container.addEventListener('keydown', (e) => {
        const items = [...container.querySelectorAll(sel)];
        const i = items.indexOf(document.activeElement);
        if (i < 0 || !e.key.startsWith('Arrow')) return;
        const top = items[0].offsetTop;
        const cols = Math.max(1, items.filter((el) => el.offsetTop === top).length);
        const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
        const n = i + d;
        if (n < 0 || n >= items.length) return;
        e.preventDefault();
        items[n].focus();
      });
    },
  };

  /* One icon set for every concept: 24px grid, 1.75 stroke, round joins. */
  const P = {
    play: '<path d="M7.5 4.8v14.4a.6.6 0 0 0 .9.5l11.6-7.2a.6.6 0 0 0 0-1L8.4 4.3a.6.6 0 0 0-.9.5z" fill="currentColor" stroke="none"/>',
    heart: '<path d="M12 19.5s-7.5-4.4-7.5-10a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10-7.5 10z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.6 4.6"/>',
    sliders: '<path d="M4 7.5h9.5M18 7.5h2M4 16.5h3.5M11.5 16.5H20"/><circle cx="15.7" cy="7.5" r="2.2"/><circle cx="9.7" cy="16.5" r="2.2"/>',
    home: '<path d="M4.5 10.6 12 4.5l7.5 6.1V19a1 1 0 0 1-1 1H15v-5.5H9V20H5.5a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.6"/><rect x="13.3" y="4.5" width="6.2" height="6.2" rx="1.6"/><rect x="4.5" y="13.3" width="6.2" height="6.2" rx="1.6"/><rect x="13.3" y="13.3" width="6.2" height="6.2" rx="1.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    trophy: '<path d="M8 4.5h8V10a4 4 0 0 1-8 0zM8 6.5H5.2a3 3 0 0 0 3 4M16 6.5h2.8a3 3 0 0 1-3 4M12 14v3.5M8.5 20h7M9.5 17.5h5"/>',
    user: '<circle cx="12" cy="8.6" r="3.6"/><path d="M5 19.5c.9-3.3 3.6-5 7-5s6.1 1.7 7 5"/>',
    left: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    right: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    pad: '<path d="M7.2 7.5h9.6a4.2 4.2 0 0 1 4.1 4.9l-.7 4a2.4 2.4 0 0 1-4.1 1.2L14.4 16H9.6l-1.7 1.6a2.4 2.4 0 0 1-4.1-1.2l-.7-4a4.2 4.2 0 0 1 4.1-4.9z"/><path d="M8.4 10.5v3.2M6.8 12.1H10"/><path d="M15.6 11.2v.1M17.4 13v.1"/>',
    touch: '<path d="M9.5 12V5.8a1.5 1.5 0 0 1 3 0v5.4M12.5 10.2a1.5 1.5 0 0 1 3 0v1.3M15.5 11a1.5 1.5 0 0 1 3 0v3.6a6.4 6.4 0 0 1-6.4 6.4h-.4a5.6 5.6 0 0 1-4.6-2.4l-2.3-3.3a1.5 1.5 0 0 1 2.4-1.8l1.8 2"/>',
    keys: '<rect x="3.5" y="6.5" width="17" height="11" rx="2"/><path d="M7 10h.1M10.3 10h.1M13.6 10h.1M17 10h.1M8.5 14h7"/>',
    shuffle: '<path d="M4 7.5h2.8a4 4 0 0 1 3.4 1.9l3.6 5.2a4 4 0 0 0 3.4 1.9H20M4 16.5h2.8a4 4 0 0 0 3-1.4M13.8 8.9a4 4 0 0 1 3.4-1.4H20M17.5 5l2.5 2.5-2.5 2.5M17.5 14l2.5 2.5-2.5 2.5"/>',
    star: '<path d="m12 4.5 2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 16.3l-4.6 2.5.9-5.2-3.8-3.6 5.2-.7z"/>',
    check: '<path d="m5.5 12.5 4 4 9-9"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    bolt: '<path d="M13 3.8 5.8 13.2h5.4l-.9 7 7.3-9.4h-5.4z"/>',
    flag: '<path d="M6 20.5V4.5M6 5h10.5l-2 4 2 4H6"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  };
  const sprite = () => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    s.innerHTML = Object.entries(P).map(([k, d]) =>
      `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</symbol>`).join('');
    document.body.prepend(s);
    const css = document.createElement('style');
    css.textContent = `.i{width:1.25em;height:1.25em;flex:none;display:inline-block;vertical-align:-.25em}
      .k-toast{position:fixed;left:50%;bottom:28px;z-index:998;transform:translate(-50%,16px);opacity:0;pointer-events:none;
      padding:12px 18px;border-radius:999px;background:#16171c;color:#fff;font:500 14px/1.2 system-ui,sans-serif;box-shadow:0 10px 30px rgb(0 0 0/.3);
      transition:transform .35s cubic-bezier(.16,1,.3,1),opacity .25s}
      .k-toast.on{opacity:1;transform:translate(-50%,0)}`;
    document.head.append(css);
  };
  if (document.body) sprite(); else addEventListener('DOMContentLoaded', sprite);

  /* Theme: follows the device by default; the review bar can force one for comparison. */
  const saved = localStorage.getItem('concept-theme');
  if (saved) document.documentElement.dataset.theme = saved;
  K.theme = () => document.documentElement.dataset.theme || 'auto';
  K.cycleTheme = () => {
    const next = { auto: 'dark', dark: 'light', light: 'auto' }[K.theme()];
    if (next === 'auto') { delete document.documentElement.dataset.theme; localStorage.removeItem('concept-theme'); }
    else { document.documentElement.dataset.theme = next; localStorage.setItem('concept-theme', next); }
    dispatchEvent(new Event('k-theme'));
    return next;
  };

  const NAMES = ['1-home', '2-library', '3-explore', '4-ambient', '5-hub'];
  const LABELS = ['Home', 'Library', 'Explore', 'Ambient', 'Hub'];
  addEventListener('DOMContentLoaded', () => {
    if (window.self !== window.top) return; /* gallery previews stay clean */
    const here = NAMES.findIndex((n) => location.pathname.endsWith(n + '.html'));
    const bar = document.createElement('nav');
    bar.className = 'review-bar';
    bar.setAttribute('aria-label', 'Concept review');
    bar.innerHTML =
      `<a href="index.html" title="All concepts">Concepts</a>` +
      NAMES.map((n, i) => `<a href="${n}.html" ${i === here ? 'aria-current="page"' : ''} title="${LABELS[i]}">${i + 1}</a>`).join('') +
      `<button type="button" title="Theme (Shift+T)">${K.theme()}</button>`;
    const btn = bar.querySelector('button');
    btn.addEventListener('click', K.cycleTheme);
    addEventListener('k-theme', () => { btn.textContent = K.theme(); });
    addEventListener('keydown', (e) => { if (e.shiftKey && e.key === 'T' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) K.cycleTheme(); });
    document.body.append(bar);
    const css = document.createElement('style');
    css.textContent = `.review-bar{position:fixed;left:10px;bottom:10px;z-index:999;display:flex;gap:2px;padding:3px;border-radius:10px;
      background:rgb(20 20 24/.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:600 11px/1 system-ui,sans-serif;opacity:.55;transition:opacity .2s}
      .review-bar:hover,.review-bar:focus-within{opacity:1}
      .review-bar a,.review-bar button{color:#fff;text-decoration:none;padding:7px 8px;border-radius:7px;border:0;background:none;font:inherit;cursor:pointer;min-width:24px;text-align:center}
      .review-bar a[aria-current]{background:#fff;color:#111}
      .review-bar button{text-transform:capitalize;background:rgb(255 255 255/.12)}`;
    document.head.append(css);
  });

  window.K = K;
})();
