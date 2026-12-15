/* Moto X3M adapter (Phaser 2 build of the CrazyGames distributor export). Phone-home: the
   url-lock check is patched in motox3m.min.js (see SOURCE.md); the
   CrazyGames SDK stub below (sdk.crazygames.com is never fetched). Score: none, the game keeps no
   run score. Pause: Phaser 2 pauses itself from window.onblur/onfocus, and its handler reads the
   event type, so the bridge sends a synthetic 'pause' or 'resume' event through them. Touch: the
   game's own canvas handler (hold to accelerate, lean with the screen sides). */
(function () {
  var BLOCK = /sdk\.crazygames\.com/;
  var stub;
  stub = new Proxy(function () { return stub; }, {
    get: function (t, k) {
      if (k === 'ad') return {
        requestAd: function (type, cb) {
          setTimeout(function () { if (cb && cb.adFinished) cb.adFinished(); }, 0);
        },
        hasAdblock: function () { return Promise.resolve(false); },
      };
      if (k === 'then') return function (res) {
        if (typeof res === 'function') res({ v: stub });
        return Promise.resolve();
      };
      if (k === Symbol.toPrimitive) return function () { return ''; };
      if (k === Symbol.iterator) return undefined;
      return stub;
    },
    apply: function () { return stub; },
    construct: function () { return stub; },
  });
  window.CrazyGames = stub;
  var desc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
  Object.defineProperty(HTMLScriptElement.prototype, 'src', {
    configurable: true,
    get: function () { return desc.get.call(this); },
    set: function (v) {
      if (typeof v === 'string' && BLOCK.test(v)) v = 'data:text/javascript,';
      desc.set.call(this, v);
    },
  });
  UCR.hook('pause', function () { if (window.onblur) window.onblur(new Event('pause')); });
  UCR.hook('resume', function () { if (window.onfocus) window.onfocus(new Event('resume')); });
})();
