import s from './Cloak.module.css';

export default function Overlay({ screen }: { screen: 'notes' | 'help' }) {
  return (
    <div
      className={s.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={screen === 'notes' ? 'Class notes' : 'Help'}
    >
      <div className={s.page}>
        <div className={s.card}>{screen === 'notes' ? <Notes /> : <Help />}</div>
      </div>
    </div>
  );
}

function Notes() {
  return (
    <>
      <p className={s.eyebrow}>Period 3 · Class Notes</p>
      <h1>Unit 4: The American Revolution</h1>
      <p className={s.lead}>
        A conflict over taxes, representation and trade between Great Britain and its thirteen
        colonies, ending in independence.
      </p>

      <h2>Key dates</h2>
      <ul>
        <li><b>1765</b> — Stamp Act; colonies protest &ldquo;no taxation without representation&rdquo;.</li>
        <li><b>1773</b> — Boston Tea Party.</li>
        <li><b>1775</b> — Shots fired at Lexington and Concord.</li>
        <li><b>1776</b> — Declaration of Independence, mostly drafted by Thomas Jefferson.</li>
        <li><b>1781</b> — British surrender at Yorktown, with French help.</li>
        <li><b>1783</b> — Treaty of Paris recognises American independence.</li>
      </ul>

      <h2>Vocabulary</h2>
      <ul>
        <li><b>Loyalist</b> — colonist who stayed faithful to the King.</li>
        <li><b>Patriot</b> — colonist who supported independence.</li>
        <li><b>Mercantilism</b> — trade system where colonies supply the mother country.</li>
        <li><b>Ratify</b> — to formally approve (the Constitution needed nine states).</li>
      </ul>

      <div className={s.tips}>
        <h2>Chromebook tips</h2>
        <ul>
          <li><b>Ctrl + Shift + R</b> ignores the cache and reloads the page.</li>
          <li><b>Search + Backslash</b> zooms; <b>Search + 0</b> resets it.</li>
          <li>Trackpad taps count as clicks — enable them in Settings → Device → Touchpad.</li>
        </ul>
      </div>
    </>
  );
}

function Help() {
  return (
    <>
      <p className={s.eyebrow}>Classroom Resources</p>
      <h1>Help &amp; FAQ</h1>

      <dl className={s.qa}>
        <dt>How do I save my scores?</dt>
        <dd>Set a nickname in Settings. Scores are tied to it and ranked on the leaderboard.</dd>

        <dt>Can I play without internet?</dt>
        <dd>Yes. Save a game from Settings → Offline games, then open it from the home page.</dd>

        <dt>There is no sound.</dt>
        <dd>Check the speaker button above the game, and the Sound row in Settings.</dd>

        <dt>The game needs a keyboard.</dt>
        <dd>Turn Touch controls to <b>On</b> in Settings to get on-screen buttons.</dd>

        <dt>Something feels stuck.</dt>
        <dd>The restart button above the game reloads it. Your best score stays saved.</dd>
      </dl>
    </>
  );
}