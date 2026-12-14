/* Head Soccer adapter. The game reads keyboard codes only (src/Game.js: KeyA/KeyD move, KeyW jump, Space kick).
   Touch maps onto those codes as synthetic keydown and keyup events on window: left third holds KeyA, right
   third holds KeyD, middle tap jumps (KeyW). A second finger anywhere kicks (Space). Menu buttons are normal
   clicks, so taps there work without changes. The game object is not global, so no score or pause hook. */
(function () {
  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return;
    held[code] = down;
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, bubbles: true }));
  }
  var moveId = null, fingers = {};
  function zone(x) {
    var w = innerWidth;
    return x < w * 0.35 ? 'KeyA' : x > w * 0.65 ? 'KeyD' : 'KeyW';
  }
  window.addEventListener('touchstart', function (e) {
    if (e.target.closest && e.target.closest('button, .btn, .character-item')) return;
    e.preventDefault();
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (Object.keys(fingers).length >= 1) { key('Space', true); fingers[t.identifier] = 'Space'; continue; }
      var z = zone(t.clientX);
      fingers[t.identifier] = z;
      if (z === 'KeyW') { key('KeyW', true); setTimeout(function () { key('KeyW', false); }, 120); }
      else key(z, true);
    }
  }, { passive: false });
  function end(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var id = e.changedTouches[i].identifier, c = fingers[id];
      delete fingers[id];
      if (c && c !== 'KeyW') {
        var still = Object.keys(fingers).some(function (k) { return fingers[k] === c; });
        if (!still) key(c, false);
      }
      if (c === 'Space' && !Object.keys(fingers).length) key('Space', false);
      if (c === 'Space') key('Space', false);
    }
  }
  window.addEventListener('touchend', end, { passive: false });
  window.addEventListener('touchcancel', end, { passive: false });
  document.documentElement.style.touchAction = 'none';
})();
