/* Falling sand adapter. The simulation (index.js) only listens for mouse events on the canvas, so touch
   drags are turned into the same mousedown, mousemove and mouseup events. Pause and resume need no hook:
   the sim keeps running but only draws on input. Score: none (sandbox). */
(function () {
  var canvas = document.getElementById('canvas');
  if (!canvas) return;
  var down = false;
  function fire(type, t) {
    var ev = new MouseEvent(type, { clientX: t.clientX, clientY: t.clientY, bubbles: true, cancelable: true });
    canvas.dispatchEvent(ev);
  }
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    down = true;
    fire('mousedown', e.touches[0]);
  }, { passive: false });
  canvas.addEventListener('touchmove', function (e) {
    e.preventDefault();
    if (down) fire('mousemove', e.touches[0]);
  }, { passive: false });
  function up(e) { e.preventDefault(); down = false; canvas.dispatchEvent(new MouseEvent('mouseup')); }
  canvas.addEventListener('touchend', up, { passive: false });
  canvas.addEventListener('touchcancel', up, { passive: false });
})();
