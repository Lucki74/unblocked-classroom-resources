/* Radius Raid adapter. Score: $.score, reported once each time $.state turns 'gameover'
   ('menu' at boot). Pause: the game's own pause state. Scaling: #wrap is a fixed 800x600
   box, so it is scaled to the frame and mouse coordinates are divided back out. Touch:
   left 45% of the screen is a movement stick (arrow keys), the right side is an aim
   stick that fires while held. Outside play, a tap clicks the canvas menu button. */
(function () {
  var LEFT = 37, UP = 38, RIGHT = 39, DOWN = 40;
  var G = window.$;
  var wrap = document.getElementById('wrap');

  function fit() {
    wrap.style.transform = 'scale(' + Math.min(innerWidth / 820, innerHeight / 620) + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  // The original subtracts the canvas offset only, which assumes a 1:1 canvas.
  G.mousescreen = function () {
    var r = G.cmg.getBoundingClientRect();
    var k = r.width / G.cw || 1;
    G.mouse.sx = (G.mouse.ax - r.left) / k;
    G.mouse.sy = (G.mouse.ay - r.top) / k;
    G.mouse.x = G.mouse.sx - G.screen.x;
    G.mouse.y = G.mouse.sy - G.screen.y;
  };

  // The credits screen has a button that navigates the frame to js13kgames.com.
  var setState = G.setState;
  G.setState = function (state) {
    setState.call(G, state);
    if (state === 'credits') G.buttons.shift();
  };

  var reported = false;
  setInterval(function () {
    if (G.state === 'gameover') {
      if (!reported) { reported = true; UCR.score(G.score); }
    } else reported = false;
  }, 250);

  var hookPaused = false;
  UCR.hook('pause', function () {
    if (G.state === 'play') { hookPaused = true; G.setState('pause'); }
  });
  UCR.hook('resume', function () {
    if (hookPaused && G.state === 'pause') { G.lt = Date.now(); G.setState('play'); }
    hookPaused = false;
  });
  // The sfx are detached Audio elements, which the bridge cannot find to unmute.
  UCR.hook('mute', function (m) {
    G.audio.references.forEach(function (a) { a.muted = m; });
  });

  // Touch
  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return;
    held[code] = down;
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return code; } });
    Object.defineProperty(ev, 'which', { get: function () { return code; } });
    document.dispatchEvent(ev);
  }
  var move = null, aim = null;
  function applyMove(dx, dy) {
    key(LEFT, dx < -18); key(RIGHT, dx > 18); key(UP, dy < -18); key(DOWN, dy > 18);
  }
  // Keeps the virtual cursor on the aim side of the ship while the camera moves.
  function aimLoop() {
    if (!aim) return;
    if (G.state === 'play') {
      var r = G.cmg.getBoundingClientRect(), k = r.width / G.cw;
      G.mouse.ax = r.left + (G.hero.x + G.screen.x + aim.ux * 100) * k;
      G.mouse.ay = r.top + (G.hero.y + G.screen.y + aim.uy * 100) * k;
      G.mouse.down = 1;
    }
    requestAnimationFrame(aimLoop);
  }
  function tap(x, y) {
    G.mouse.ax = x; G.mouse.ay = y;
    G.mousescreen();
    G.mouse.down = 1;
    setTimeout(function () { G.mouse.down = 0; G.mouse.ax = 0; G.mouse.ay = 0; }, 120);
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' || !G.state) return;
    e.preventDefault();
    if (G.state !== 'play') { tap(e.clientX, e.clientY); return; }
    if (e.clientX < innerWidth * 0.45) {
      if (!move) move = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
    } else if (!aim) {
      // Until the finger drags, aim toward the touch point from the screen centre.
      var dx = e.clientX - innerWidth / 2, dy = e.clientY - innerHeight / 2;
      var d = Math.hypot(dx, dy) || 1;
      aim = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ux: dx / d, uy: dy / d };
      aimLoop();
    }
  }, { passive: false });
  document.addEventListener('pointermove', function (e) {
    if (move && e.pointerId === move.id) applyMove(e.clientX - move.x0, e.clientY - move.y0);
    if (aim && e.pointerId === aim.id) {
      var dx = e.clientX - aim.x0, dy = e.clientY - aim.y0, d = Math.hypot(dx, dy);
      if (d > 14) { aim.ux = dx / d; aim.uy = dy / d; }
    }
  });
  function end(e) {
    if (move && e.pointerId === move.id) { move = null; applyMove(0, 0); }
    if (aim && e.pointerId === aim.id) { aim = null; G.mouse.down = 0; }
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
