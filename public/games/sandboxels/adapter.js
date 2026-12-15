/* Sandboxels adapter. Globals paused/manualPaused and checkPause() live in index.html. Score: none (sandbox).
   Touch and mouse drawing is handled by the game itself. */
(function () {
  var wasPaused = false;
  UCR.hook('pause', function () {
    wasPaused = !!window.paused;
    if (!window.paused) { window.paused = true; window.manualPaused = true; window.checkPause && checkPause(); }
  });
  UCR.hook('resume', function () {
    if (!wasPaused && window.paused) { window.paused = false; window.manualPaused = false; window.checkPause && checkPause(); }
  });
})();
