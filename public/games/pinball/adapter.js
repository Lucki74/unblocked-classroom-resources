/* LittleJS Arcade adapter (shared by the LJA games in this folder set).
   Score: the game's global `score`. Sent once per run, when the game reaches its own
   game-over state (gameOver / gamePhase). Games without an end state (no gameOver or
   gamePhase variable) send their score when paused instead.
   Pause: the game's own pause menu when it has one, otherwise LittleJS's `paused` flag. */
(function () {
  var posted = false, pausedHere = false;
  function current() { try { return typeof score === 'number' ? score : 0; } catch (e) { return 0; } }
  function ended() {
    try {
      if (typeof gameOver !== 'undefined' && gameOver) return true;
      if (typeof gamePhase !== 'undefined' && gamePhase === 'gameover') return true;
    } catch (e) {}
    return false;
  }
  function hasEnd() {
    try { return typeof gameOver !== 'undefined' || typeof gamePhase !== 'undefined'; } catch (e) { return false; }
  }
  function report() {
    var s = current();
    if (s > 0 && !posted) { posted = true; UCR.score(s); }
  }
  setInterval(function () {
    if (current() === 0) posted = false;   // new run
    if (ended()) report();
  }, 250);

  UCR.hook('pause', function () {
    if (!hasEnd()) report();
    try {
      if (typeof getMenu === 'function' && getMenu('pause') && !isMenuVisible()) { showMenu('pause'); return; }
    } catch (e) {}
    if (typeof paused !== 'undefined' && !paused) { paused = true; pausedHere = true; }
  });
  UCR.hook('resume', function () {
    if (pausedHere) { paused = false; pausedHere = false; }
  });
})();
