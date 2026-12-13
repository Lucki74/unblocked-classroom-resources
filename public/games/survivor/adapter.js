/* SURVIVOR adapter. Score: the #points counter, reported each time the game shows its
   game over or level passed screen. Pause: the game loop, exposed as
   window.__survivorGame by a one-line patch in survivor.js. Touch, during play only: the
   left 45% of the screen is a movement stick (arrow keys), the right side holds fire
   (Shift), and the button at top right drops a smartbomb (Space). */
(function () {
  var LEFT = 37, UP = 38, RIGHT = 39, DOWN = 40, FIRE = 16, BOMB = 32;
  function el(id) { return document.getElementById(id); }
  function shown(id) { var e = el(id); return !!e && e.style.display === 'block'; }
  function playing() {
    return shown('world-container') && !shown('game-over-screen') && !shown('level-passed-screen') &&
      !document.body.classList.contains('show-help');
  }

  // The boot screen is a fixed 820x615 box.
  function fit() {
    var box = el('c64');
    if (box) box.style.transform = 'scale(' + Math.min(1, innerWidth / 850, innerHeight / 645) + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  var hookPaused = false;
  UCR.hook('pause', function () {
    var g = window.__survivorGame;
    if (g && g.objects.gameLoop && g.objects.gameLoop.isActive()) {
      hookPaused = true;
      g.objects.keyboardMonitor.releaseAll();
      g.objects.gameLoop.pause();
    }
  });
  UCR.hook('resume', function () {
    if (hookPaused) window.__survivorGame.objects.gameLoop.resume();
    hookPaused = false;
  });
  // Sounds are detached Audio objects, which the bridge cannot find to unmute.
  UCR.hook('mute', function (m) {
    if (window.soundManager) soundManager[m ? 'mute' : 'unmute']();
  });

  // Touch
  var down = {};
  function setKey(code, on) {
    if (!!down[code] === on) return;
    down[code] = on;
    var ev = new KeyboardEvent(on ? 'keydown' : 'keyup', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return code; } });
    Object.defineProperty(ev, 'which', { get: function () { return code; } });
    document.dispatchEvent(ev);
  }

  function zone(css, start, move, end) {
    var z = document.createElement('div');
    z.style.cssText = 'position:fixed;z-index:10000;touch-action:none;display:none;' + css;
    var id = null;
    z.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || id !== null) return;
      e.preventDefault();
      id = e.pointerId;
      try { z.setPointerCapture(id); } catch (err) { /* synthetic event */ }
      start(e);
    });
    z.addEventListener('pointermove', function (e) { if (e.pointerId === id && move) move(e); });
    function up(e) { if (e.pointerId === id) { id = null; end(); } }
    z.addEventListener('pointerup', up);
    z.addEventListener('pointercancel', up);
    z.reset = function () { if (id !== null) { id = null; end(); } };
    document.body.appendChild(z);
    return z;
  }

  var origin;
  function steer(e) {
    var x = e.clientX - origin.x, y = e.clientY - origin.y;
    var far = Math.hypot(x, y) > 16;
    var a = Math.atan2(y, x), c = Math.cos(a), s = Math.sin(a);
    setKey(LEFT, far && c < -0.38);
    setKey(RIGHT, far && c > 0.38);
    setKey(UP, far && s < -0.38);
    setKey(DOWN, far && s > 0.38);
  }

  var zones = [
    zone('left:0;top:0;bottom:48px;width:45%;',
      function (e) { origin = { x: e.clientX, y: e.clientY }; },
      steer,
      function () { [LEFT, UP, RIGHT, DOWN].forEach(function (k) { setKey(k, false); }); }),
    zone('right:0;top:0;bottom:48px;width:55%;',
      function () { setKey(FIRE, true); }, null,
      function () { setKey(FIRE, false); }),
    zone('right:16px;top:16px;width:84px;height:84px;border-radius:50%;border:2px solid rgba(255,255,255,.6);' +
      'background:rgba(0,0,0,.45);color:#fff;font:14px sans-serif;text-align:center;line-height:84px;',
      function () { setKey(BOMB, true); }, null,
      function () { setKey(BOMB, false); })
  ];
  zones[2].textContent = 'BOMB';

  var touch = navigator.maxTouchPoints > 0, reported = false;
  setInterval(function () {
    var over = shown('game-over-screen') || shown('level-passed-screen');
    if (over && !reported) UCR.score(Number(el('points').textContent));
    reported = over;
    var show = touch && playing();
    zones.forEach(function (z) {
      if (!show) z.reset();
      z.style.display = show ? 'block' : 'none';
    });
  }, 200);
})();
