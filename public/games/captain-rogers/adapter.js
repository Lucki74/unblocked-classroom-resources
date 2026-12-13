/* Captain Rogers adapter. Score: ig.game.score, reported once per run when the game over or
   game completed screen is reached (the start, story and how-to screens have no score).
   Pause: the game's own gamePaused flag. Touch needs nothing extra, because ImpactJS
   already maps a held finger to the mouse button that flies the ship. */
(function () {
  var reported = null;
  setInterval(function () {
    var g = window.ig && ig.game;
    if (!g || g === reported || !window.RogersGame || !(g instanceof RogersGame)) return;
    if (g.gameOver || g.score >= g.maxScore) {
      reported = g;
      UCR.score(Math.floor(g.score));
    }
  }, 200);

  var hookPaused = null;
  UCR.hook('pause', function () {
    var g = window.ig && ig.game;
    if (window.ig && ig.music && ig.Sound.enabled) ig.music.pause();
    if (window.RogersGame && g instanceof RogersGame && !g.gameOver && !g.gamePaused) {
      g.gamePaused = true;
      hookPaused = g;
    }
  });
  UCR.hook('resume', function () {
    var g = window.ig && ig.game;
    if (window.ig && ig.music && ig.Sound.enabled) ig.music.play();
    if (hookPaused && hookPaused === g && g.gamePaused) {
      g.gamePaused = false;
      g.player.vel.y = 0;
      if (g.BtnBack) g.BtnBack.kill();
      if (g.BtnRestart) g.BtnRestart.kill();
    }
    hookPaused = null;
  });

  // ImpactJS plays detached Audio elements, which the bridge cannot find to unmute.
  var clips = new Set();
  var play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { clips.add(this); return play.apply(this, arguments); };
  UCR.hook('mute', function (m) {
    clips.forEach(function (a) { a.muted = m; });
  });
})();
