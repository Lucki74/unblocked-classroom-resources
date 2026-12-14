/* PuttJS adapter. The game is canvas and mouse or tap driven (src/input.js). Pause and score are not exposed
   by the game, so the adapter only stops iOS from scrolling or zooming during a drag. Window resize is handled
   by src/window.js. */
(function () {
  var c = document.getElementById('gameScreen');
  if (c) c.style.touchAction = 'none';
  document.documentElement.style.touchAction = 'none';
})();
