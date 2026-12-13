/* Clumsy Bird adapter. Score: game.data.steps (pipes passed), reported once each time
   melonJS enters its GAME_OVER state. game.data.score is never incremented upstream.
   Pause: me.state.pause/resume. Touch is built into melonJS (tap the canvas = flap);
   this only forwards taps that land on the letterbox around the canvas as Space. */
(function () {
  var reported = false, paused = false;
  setInterval(function () {
    var me = window.me;
    if (!me || !me.state || !window.game) return;
    var over = me.state.isCurrent(me.state.GAME_OVER);
    if (over && !reported) UCR.score(window.game.data.steps);
    reported = over;
  }, 300);

  UCR.hook('pause', function () {
    if (window.me && !me.state.isPaused()) { paused = true; me.state.pause(true); }
  });
  UCR.hook('resume', function () {
    if (paused) { paused = false; me.state.resume(true); }
  });

  function space(down) {
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return 32; } });
    Object.defineProperty(ev, 'which', { get: function () { return 32; } });
    document.dispatchEvent(ev);
  }
  document.documentElement.style.touchAction = 'none';
  document.documentElement.style.height = '100%';
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' || e.target.tagName === 'CANVAS') return;
    e.preventDefault();
    space(true);
    setTimeout(function () { space(false); }, 80);
  });
})();
