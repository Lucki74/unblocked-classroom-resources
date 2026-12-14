/* Harvest the Demons adapter. The build exposes the Phaser game as window.htdGame
   (src/index.js, last line). Score: the playGame score, sent once when gameOverScene
   starts (it receives the final score in init). Pause: Phaser loop sleep/wake. */
(function () {
  var posted = false;
  setInterval(function () {
    var g = window.htdGame;
    if (!g || !g.scene) return;
    if (g.scene.isActive('playGame')) posted = false;
    if (g.scene.isActive('gameOverScene') && !posted) {
      var s = g.scene.getScene('gameOverScene');
      if (s && typeof s.score === 'number') {
        posted = true;
        UCR.score(s.score);
      }
    }
  }, 250);

  UCR.hook('pause', function () {
    var g = window.htdGame;
    if (g && g.loop && g.loop.sleep) g.loop.sleep();
  });
  UCR.hook('resume', function () {
    var g = window.htdGame;
    if (g && g.loop && g.loop.wake) g.loop.wake();
  });
})();
