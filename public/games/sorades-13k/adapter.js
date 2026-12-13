/* SORADES 13K adapter. Score: l.p (top-level var in starship-sorades-13k.js), reported
   once when the game sets the tweet box's inline style — its game-over path. Pause: P
   (keyCode 80), guarded so a dead ship (ship.e === 0) can't be unpaused. Restart:
   location.reload() — the game clears its interval on death and never restarts itself.
   Touch (the game is keyboard-only via document.onkeydown): left 45% of the screen is a
   virtual 8-way stick synthesizing arrow-key events, the right zone is hold-to-fire
   (X / keyCode 88); tapping there after game over reloads the page. */
(function () {
  var LEFT = 37, UP = 38, RIGHT = 39, DOWN = 40, FIRE = 88, PAUSE = 80;
  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return;
    held[code] = down;
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return code; } });
    Object.defineProperty(ev, 'which', { get: function () { return code; } });
    document.dispatchEvent(ev);
  }

  // Score + game-over detection
  var gameover = false, reported = false;
  setInterval(function () {
    var t = window.tweet;
    if (!t || !window.l) return;
    // The game sets display:'none' at boot and display:'' on game over.
    var over = t.style.display === '';
    gameover = over;
    if (over && !reported) { reported = true; UCR.score(window.l.p); }
  }, 400);

  function togglePause() { key(PAUSE, true); key(PAUSE, false); }
  UCR.hook('pause', function () { if (window.l && !window.l.paused && window.ship.e > 0) togglePause(); });
  UCR.hook('resume', function () { if (window.l && window.l.paused && window.ship.e > 0) togglePause(); });
  UCR.hook('restart', function () { location.reload(); });

  // Touch: stick + fire zones
  var stick = null, fireId = null;
  var dir = { left: false, right: false, up: false, down: false };
  function applyDir(dx, dy) {
    var w = { left: dx < -18, right: dx > 18, up: dy < -18, down: dy > 18 };
    if (w.left !== dir.left) { dir.left = w.left; key(LEFT, w.left); }
    if (w.right !== dir.right) { dir.right = w.right; key(RIGHT, w.right); }
    if (w.up !== dir.up) { dir.up = w.up; key(UP, w.up); }
    if (w.down !== dir.down) { dir.down = w.down; key(DOWN, w.down); }
  }
  function releaseDir() { applyDir(0, 0); }

  document.documentElement.style.touchAction = 'none';
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    if (e.clientX < window.innerWidth * 0.45) {
      if (stick) return;
      stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
      e.preventDefault();
    } else {
      if (fireId !== null) return;
      if (gameover) { location.reload(); return; }
      fireId = e.pointerId;
      key(FIRE, true);
      e.preventDefault();
    }
  }, { passive: false });
  document.addEventListener('pointermove', function (e) {
    if (stick && e.pointerId === stick.id) {
      applyDir(e.clientX - stick.x0, e.clientY - stick.y0);
      e.preventDefault();
    }
  }, { passive: false });
  function endPointer(e) {
    if (stick && e.pointerId === stick.id) { stick = null; releaseDir(); }
    if (fireId !== null && e.pointerId === fireId) { fireId = null; key(FIRE, false); }
  }
  document.addEventListener('pointerup', endPointer);
  document.addEventListener('pointercancel', endPointer);
})();