/* ClassiCube adapter. No score (sandbox, no leaderboard). Pause/resume toggle the in-game menu
   with a synthetic Escape (same pattern as Eaglercraft). Keys go to the canvas element so they
   bubble to document/window as well. Touch: the client has its own touch controls.
   Also rewrites the one phone-home: the client fetches its default player skin from
   cdn.classicube.net/skin/... at boot (the CDN now 403s everyone; the client is fine without
   it). Pointed at a local path that 404s, so nothing leaves the origin. */
(function () {
  UCR.hook('keyTarget', function () {
    return document.getElementById('canvas') || document;
  });

  function rewrite(url) {
    return typeof url === 'string' ? url.replace(/https?:\/\/cdn\.classicube\.net\/skin\//, '/games/classicube/skin/') : url;
  }
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    var args = [].slice.call(arguments);
    args[1] = rewrite(url);
    return origOpen.apply(this, args);
  };
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      if (typeof input === 'string') input = rewrite(input);
      else if (input && input.url) input = new Request(rewrite(input.url), input);
      return origFetch.call(this, input, init);
    };
  }

  var menuOpen = false;
  function escape() {
    var target = document.getElementById('canvas') || document;
    var ev = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return 27; } });
    Object.defineProperty(ev, 'which', { get: function () { return 27; } });
    target.dispatchEvent(ev);
  }
  UCR.hook('pause', function () { menuOpen = true; escape(); });
  UCR.hook('resume', function () { if (menuOpen) { menuOpen = false; escape(); } });
})();