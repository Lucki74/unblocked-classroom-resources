/* HexGL adapter. Score: race finish time in seconds (lower is better) — the game shows the
   finish screen at step 100 with finishTime in ms. Keys: ShipControls listens on the game's
   document, the bridge default. Touch: TouchController/OrientationController are built in.
   No pause menu in the game, no pause hook. */
(function () {
  var last = -1;
  setInterval(function () {
    var g = window.hexGL;
    if (!g) return;
    if (g.step === 100 && last !== 100 && typeof g.finishTime === 'number') UCR.score(g.finishTime / 1000);
    last = g.step;
  }, 500);
})();