/* Onslaught! Arena adapter. run_game.js exposes the engine as window.hordeEngine.
   Score: engine.getTotalScore() (waves x 1000 + gold - damage), sent once when the state
   becomes 'game_over'. Pause: engine.togglePause(). Touch: switches on the game's own
   unused touchMove mode (hold to walk toward the finger, auto-aim) and feeds pointer
   events into its mouse state, which also drives the menus. */
(function () {
  var reported = false, paused = false;
  var engine = function () { return window.hordeEngine; };

  // sound.js pauses clips right after playing them, which rejects the play() promise.
  var play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    var p = play.call(this);
    if (p) p.catch(function () {});
    return p;
  };

  setInterval(function () {
    var g = engine();
    var over = g.state === 'game_over';
    if (over && !reported) UCR.score(Math.max(0, g.getTotalScore()));
    reported = over;
  }, 300);

  UCR.hook('pause', function () {
    var g = engine();
    if (g.state === 'running' && !g.paused) { g.togglePause(); paused = !!g.paused; }
  });
  UCR.hook('resume', function () {
    var g = engine();
    if (paused && g.paused) g.togglePause();
    paused = false;
  });

  var active = null, downAt = 0, release = null;
  function point(e) {
    var g = engine(), r = g.canvases.display.getBoundingClientRect(), m = g.mouse;
    m.mouseX = (e.clientX - r.left) / r.width * 640;
    m.mouseY = (e.clientY - r.top) / r.height * 480;
    m.hasMoved = true;
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    var g = engine();
    if (!g.mouse || active !== null) return;
    if (!g.touchMove) {
      g.touchMove = true;
      var player = g.playerObjectId && g.getPlayerObject();
      if (player) g.targetReticle.position = player.boundingBox().center();
    }
    active = e.pointerId;
    downAt = Date.now();
    clearTimeout(release);
    point(e);
    g.mouse.buttonStates[0] = true;
  });
  document.addEventListener('pointermove', function (e) {
    if (e.pointerId === active) point(e);
  });
  function end(e) {
    if (e.pointerId !== active) return;
    active = null;
    // The game polls button state once per frame, so keep a quick tap down briefly.
    release = setTimeout(function () { engine().mouse.buttonStates[0] = false; }, Math.max(0, 90 - (Date.now() - downAt)));
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
