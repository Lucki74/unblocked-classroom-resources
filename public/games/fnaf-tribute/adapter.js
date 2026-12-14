/* FNAF tribute adapter. Phaser 3 game (game.js, global `game`). Mouse and tap input use Phaser pointer
   events, so touch works without changes. Pause and resume put the Phaser loop to sleep and wake it so the
   game stops drawing and the audio clock holds while the tab is hidden or the parent page pauses. */
(function () {
  if (!window.UCR) return;
  UCR.hook('pause', function () { if (window.game && game.loop) game.loop.sleep(); });
  UCR.hook('resume', function () { if (window.game && game.loop) game.loop.wake(); });
})();
