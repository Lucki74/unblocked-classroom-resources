/* PolyBranch adapter. Processing.js sketch (polybranch.pjs) with a jQuery menu layer (js/script.js).
   Score: script.js calls the global jsGameOver(score) at the end of each run, so it is wrapped and
   the final score is sent to the site. Pause: the sketch pauses on window blur (pauseOnBlur), so
   the bridge pause/resume hooks dispatch blur and focus. Touch: the game is keyboard only, so a
   drag anywhere steers. It sends the arrow key codes the sketch reads (keyCode 37 to 40). */
(function () {
  var over = window.jsGameOver;
  window.jsGameOver = function (score) {
    if (typeof score === 'number') UCR.score(score);
    else UCR.score(parseInt(String(score).replace(/[^0-9]/g, ''), 10));
    if (over) return over.apply(this, arguments);
  };

  UCR.hook('pause', function () { window.dispatchEvent(new Event('blur')); });
  UCR.hook('resume', function () { window.dispatchEvent(new Event('focus')); });

  // Scale the 800px sketch to the frame (the wrapper is centred by CSS, see index.html).
  function fit() { document.documentElement.style.setProperty('--s', Math.min(innerWidth / 820, innerHeight / 820)); }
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
  function steer(dx, dy) {
    key(37, dx < -14); key(39, dx > 14);
    key(38, dy < -14); key(40, dy > 14);
  }

  var stick = null;
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' || stick) return;
    if (e.target.closest && e.target.closest('.button, a')) return;
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  document.addEventListener('pointermove', function (e) {
    if (stick && e.pointerId === stick.id) steer(e.clientX - stick.x, e.clientY - stick.y);
  });
  function end(e) {
    if (stick && e.pointerId === stick.id) { stick = null; steer(0, 0); }
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
