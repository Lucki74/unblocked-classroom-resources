/* Tippy Coco adapter. The game reads keyboard events only, so the on-screen buttons dispatch the same
   keydown/keyup events (KeyA/KeyD move, KeyW jump, KeyS dash, Enter select, Escape pause).
   The intro "Tap to play" button sends the Space key the site shell waits for. Score: none (versus game). */
(function () {
  function fire(type, code, key) {
    document.dispatchEvent(new KeyboardEvent(type, { code: code, key: key || code, bubbles: true, cancelable: true }));
  }
  var hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (hasTouch) document.body.classList.add('touch');
  document.getElementById('launch-btn').addEventListener('click', function () {
    fire('keydown', 'Space', ' '); fire('keyup', 'Space', ' ');
  });
  Array.prototype.forEach.call(document.querySelectorAll('#touch button'), function (btn) {
    var code = btn.getAttribute('data-k'), held = false;
    function down(e) { e.preventDefault(); if (held) return; held = true; btn.classList.add('on'); fire('keydown', code); }
    function up(e) { e.preventDefault(); if (!held) return; held = false; btn.classList.remove('on'); setTimeout(function () { fire('keyup', code); }, code === 'Enter' || code === 'Escape' ? 90 : 0); }
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  UCR.hook('pause', function () { fire('keydown', 'Escape'); setTimeout(function () { fire('keyup', 'Escape'); }, 90); });
})();
