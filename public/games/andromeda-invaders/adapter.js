/* Andromeda Invaders adapter. Score: player.score, sent once per run when the state
   becomes 'ended'. A new run starts from 'initialised'. Pause: the game's own pause
   (state 'playing' to 'paused'). Resume is left to the player (click or P). */
(function () {
  var posted = false;
  setInterval(function () {
    if (typeof state === 'undefined' || typeof player === 'undefined') return;
    if (state === 'initialised') posted = false;
    if (state === 'ended' && !posted) {
      posted = true;
      UCR.score(Math.max(0, player.score));
    }
  }, 250);

  UCR.hook('pause', function () {
    if (typeof state !== 'undefined' && state === 'playing' && typeof pauseGame === 'function') pauseGame();
  });
})();
