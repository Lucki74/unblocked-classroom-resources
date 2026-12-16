/* Duck Hunt adapter. The upstream bundle is patched to expose the game as window.__duckGame.
   Fields used: score, paused, gameStatus ('You Win!' | 'You Lose!' once a round ends). */
(function () {
  var last = '';
  setInterval(function () {
    var g = window.__duckGame;
    if (!g) return;
    var s = g.gameStatus || '';
    if ((s === 'You Win!' || s === 'You Lose!') && s !== last && g.score > 0) UCR.score(g.score);
    last = s;
  }, 300);
  UCR.hook('pause', function () { var g = window.__duckGame; if (g && !g.paused) g.pause(); });
  UCR.hook('resume', function () { var g = window.__duckGame; if (g && g.paused) g.pause(); });
  UCR.hook('restart', function () { location.reload(); });
})();
