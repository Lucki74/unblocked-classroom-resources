/* Eaglercraft adapter. No score (Minecraft singleplayer, no leaderboard). Pause/resume toggle the
   in-game pause menu with a synthetic Escape; the flag keeps resume from opening it when it was
   already closed. Touch: the client shows its own virtual controls on touch devices (direct-touch).
   Audio: the game uses WebAudio, covered by the bridge's AudioContext wrap. */
(function () {
  var menuOpen = false;
  function escape() {
    var ev = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return 27; } });
    Object.defineProperty(ev, 'which', { get: function () { return 27; } });
    document.dispatchEvent(ev);
  }
  UCR.hook('pause', function () { menuOpen = true; escape(); });
  UCR.hook('resume', function () { if (menuOpen) { menuOpen = false; escape(); } });
})();