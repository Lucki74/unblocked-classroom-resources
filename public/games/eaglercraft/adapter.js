/* Eaglercraft adapter. No score (Minecraft singleplayer, no leaderboard). Pause/resume toggle the
   in-game pause menu with a synthetic Escape; the flag keeps resume from opening it when it was
   already closed. Touch: the client shows its own virtual controls on touch devices (direct-touch).
   Focus: window.focus() on every gesture (Safari). Audio: the game uses WebAudio, covered by the bridge's AudioContext wrap. */
(function () {
  var menuOpen = false;
  // Safari does not always move keyboard focus into the iframe on a tap or click, because the
  // game cancels the default action. Without focus every key goes to the parent page. Grab it
  // explicitly on each gesture.
  ['pointerdown', 'mousedown', 'touchstart'].forEach(function (t) {
    window.addEventListener(t, function () { window.focus(); }, true);
  });
  function escape() {
    var ev = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return 27; } });
    Object.defineProperty(ev, 'which', { get: function () { return 27; } });
    document.dispatchEvent(ev);
  }
  UCR.hook('pause', function () { menuOpen = true; escape(); });
  UCR.hook('resume', function () { if (menuOpen) { menuOpen = false; escape(); } });
})();