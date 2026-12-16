/* Asteroids adapter. Globals from game.js: Game.score, Game.FSM.state ('boot' | 'waiting' | 'start' |
   'spawn_ship' | 'run' | 'new_level' | 'player_died' | 'end_game'). The pause flag is closure-local,
   so pause is tracked here and toggled with the game's own P key. */
(function () {
  var paused = false, last = null;
  function tapP() {
    ['keydown', 'keyup'].forEach(function (t) {
      var e = new KeyboardEvent(t, { bubbles: true });
      Object.defineProperty(e, 'keyCode', { get: function () { return 80; } });
      Object.defineProperty(e, 'which', { get: function () { return 80; } });
      window.dispatchEvent(e);
    });
  }
  setInterval(function () {
    if (!window.Game || !Game.FSM) return;
    var s = Game.FSM.state;
    if (s === 'end_game' && last !== 'end_game' && Game.score > 0) UCR.score(Game.score);
    last = s;
  }, 250);
  UCR.hook('pause', function () { if (!paused) { paused = true; tapP(); } });
  UCR.hook('resume', function () { if (paused) { paused = false; tapP(); } });
  UCR.hook('restart', function () { location.reload(); });
  // The canvas is a fixed 780x540. Scale it to the frame once the game has read its size.
  function fit() {
    var c = document.getElementById('canvas');
    var k = Math.min(innerWidth / 782, innerHeight / 542);
    c.style.width = Math.floor(780 * k) + 'px';
    c.style.height = Math.floor(540 * k) + 'px';
  }
  addEventListener('resize', fit);
  setTimeout(fit, 0);
})();
