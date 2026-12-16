/* Astray adapter. Globals from index.html: keyAxis ([x,y], read then zeroed by each physics step),
   gameState ('initialize' | 'fade in' | 'play' | 'fade out'), mazeDimension (11 at level 1, +2 per level). */
(function () {
  var vec = [0, 0], start = null, held = null;
  function clamp(v) { return Math.max(-1, Math.min(1, v)); }
  addEventListener('touchstart', function (e) { var t = e.touches[0]; start = { x: t.clientX, y: t.clientY }; e.preventDefault(); }, { passive: false });
  addEventListener('touchmove', function (e) {
    if (!start) return;
    var t = e.touches[0];
    vec = [clamp((t.clientX - start.x) / 24), clamp(-(t.clientY - start.y) / 24)];
    e.preventDefault();
  }, { passive: false });
  addEventListener('touchend', function () { start = null; vec = [0, 0]; });
  // The physics step zeroes keyAxis every frame, so a touch has to refill it every frame.
  setInterval(function () { if (start && (vec[0] || vec[1])) window.keyAxis = vec.slice(); }, 8);
  // Score = levels cleared, sent when a level is cleared.
  var lastLevel = 1;
  setInterval(function () {
    if (typeof mazeDimension === 'undefined') return;
    var level = Math.floor((mazeDimension - 1) / 2 - 4);
    if (level > lastLevel) { UCR.score(level - 1); lastLevel = level; }
  }, 250);
  UCR.hook('pause', function () { if (!held && gameState === 'play') { held = gameState; gameState = 'paused'; } });
  UCR.hook('resume', function () { if (held) { gameState = held; held = null; } });
  UCR.hook('restart', function () { location.reload(); });
})();
