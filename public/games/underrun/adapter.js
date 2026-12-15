/* Underrun adapter. The game has no score variable and no game over (a death reloads the
   level), so the score is the number of levels cleared: next_level() is wrapped and
   reports current_level each time it advances. Pause holds requestAnimationFrame
   callbacks and suspends audio. Touch: left 45% is an 8-way stick (arrow keys), the
   right side is an aim stick that fires while held; a plain tap fires at that point.
   Start: a tap or key before the intro finishes is queued, and a key press starts the game. */
(function () {
  var next = window.next_level;
  window.next_level = function (callback) {
    if (current_level > 0) UCR.score(current_level);
    return next(callback);
  };

  var raf = window.requestAnimationFrame.bind(window), queue = null;
  window.requestAnimationFrame = function (fn) {
    if (queue) { queue.push(fn); return 0; }
    return raf(fn);
  };
  UCR.hook('pause', function () {
    if (queue) return;
    queue = [];
    audio_ctx.suspend();
  });
  UCR.hook('resume', function () {
    if (!queue) return;
    var held = queue;
    queue = null;
    window.time_last = performance.now();
    audio_ctx.resume();
    held.forEach(raf);
  });

  // The canvas is centred, so mouse aim has to subtract its offset.
  function toCanvas(x, y) {
    var r = c.getBoundingClientRect();
    return { x: (x - r.left) / r.width * c.width, y: (y - r.top) / r.height * c.height };
  }
  document.onmousemove = function (ev) {
    var p = toCanvas(ev.clientX, ev.clientY);
    mouse_x = p.x; mouse_y = p.y;
  };

  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return;
    held[code] = down;
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return code; } });
    document.dispatchEvent(ev);
  }
  function move(dx, dy) {
    key(37, dx < -18); key(39, dx > 18); key(38, dy < -18); key(40, dy > 18);
  }
  // The point the game measures aim angles from (see entity-player.js).
  function aimFrom() { return { x: c.width * 0.5, y: c.height * 0.8 - 34 }; }

  // The title screen waits for document.onclick, which only exists once the music has been
  // synthesised (several seconds on an iPad). Any tap or key before then is remembered and
  // replayed, and a key press starts the game too (the stock build needs a mouse click).
  var wantStart = false;
  function start() {
    wantStart = true;
    if (document.onclick) { wantStart = false; document.onclick(); return true; }
    return false;
  }
  var wait = setInterval(function () {
    if (!wantStart) return;
    if (document.onclick) start();
  }, 100);
  document.addEventListener('keydown', function () { if (!window.entity_player) start(); }, true);

  var stick = null, aim = null;
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    if (!window.entity_player && !document.onclick) { start(); return; }
    if (document.onclick) { start(); return; }
    var here = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (e.clientX < innerWidth * 0.45) { if (!stick) stick = here; }
    else if (!aim) {
      aim = here;
      var p = toCanvas(e.clientX, e.clientY);
      mouse_x = p.x; mouse_y = p.y;
      keys[key_shoot] = 1;
    }
  });
  document.addEventListener('pointermove', function (e) {
    if (stick && e.pointerId === stick.id) move(e.clientX - stick.x, e.clientY - stick.y);
    if (aim && e.pointerId === aim.id) {
      var dx = e.clientX - aim.x, dy = e.clientY - aim.y, d = Math.hypot(dx, dy);
      if (d > 18) {
        var o = aimFrom();
        mouse_x = o.x + dx / d * 60; mouse_y = o.y + dy / d * 60;
      }
    }
  });
  function end(e) {
    if (e.pointerType === 'mouse') return;
    if (audio_ctx.state === 'suspended' && !queue) audio_ctx.resume();
    if (stick && e.pointerId === stick.id) { stick = null; move(0, 0); }
    if (aim && e.pointerId === aim.id) { aim = null; keys[key_shoot] = 0; }
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
