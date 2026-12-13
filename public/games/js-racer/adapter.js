/* JavaScript Racer (v4) adapter. A lap time trial, so no score. The game has no pause.
   Scales the 644x484 #racer box to the frame. Touch: left 45% of the screen is a stick
   (steer, up = gas, down = brake); holding anywhere else is the gas. */
(function () {
  var LEFT = 37, UP = 38, RIGHT = 39, DOWN = 40;
  var box = document.getElementById('racer');
  function fit() {
    box.style.transform = 'scale(' + Math.min(innerWidth / 644, innerHeight / 484) + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return;
    held[code] = down;
    var ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return code; } });
    Object.defineProperty(ev, 'which', { get: function () { return code; } });
    document.dispatchEvent(ev);
  }

  var stick = null, gas = null, dx = 0, dy = 0;
  function apply() {
    key(LEFT, dx < -18);
    key(RIGHT, dx > 18);
    key(DOWN, dy > 18);
    key(UP, gas !== null || dy < -18);
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    if (e.clientX < innerWidth * 0.45) {
      if (!stick) stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
    } else if (gas === null) {
      gas = e.pointerId;
      apply();
    }
  }, { passive: false });
  document.addEventListener('pointermove', function (e) {
    if (stick && e.pointerId === stick.id) {
      dx = e.clientX - stick.x0;
      dy = e.clientY - stick.y0;
      apply();
    }
  });
  function end(e) {
    if (stick && e.pointerId === stick.id) { stick = null; dx = dy = 0; apply(); }
    if (e.pointerId === gas) { gas = null; apply(); }
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
