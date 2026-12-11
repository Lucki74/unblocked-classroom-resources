/* Hextris adapter. Polls the globals gameState and score (js/main.js, js/initialization.js);
   pause()/resumeGame() from js/view.js and js/main.js. gameState: 1 playing, -1 paused, 2 over. */
(function () {
  var last = null;
  setInterval(function () {
    var s = window.gameState;
    if (s === 2 && last !== 2) UCR.score(window.score);
    last = s;
  }, 250);
  UCR.hook('pause', function () { if (window.gameState === 1 && window.pause) pause(); });
  UCR.hook('resume', function () { if (window.gameState === -1 && window.pause) pause(); });
  UCR.hook('restart', function () { if (window.init) init(1); });
})();
