/* Ball and Wall adapter. Game modules are RequireJS-only, so read them with require('id'),
   which returns an already-loaded module synchronously. Pause uses the global createjs.Ticker. */
(function () {
  var lastLives = null;
  setInterval(function () {
    try {
      var dash = require('app/dashboard'), l = dash.getLives(), sc = dash.getScore();
      if (!l || !sc) return;
      var lives = l.get(), score = sc.get();
      if (lastLives > 0 && lives === 0 && score > 0) UCR.score(score);
      lastLives = lives;
    } catch (e) { /* modules not loaded yet */ }
  }, 250);
  UCR.hook('pause', function () { if (window.createjs) createjs.Ticker.setPaused(true); });
  UCR.hook('resume', function () { if (window.createjs) createjs.Ticker.setPaused(false); });
  UCR.hook('restart', function () { location.reload(); });
})();
