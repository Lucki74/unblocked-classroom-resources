/* snow-rider-3d adapter — CrazyGames distributor build.
   Phone-home: the framework may inject sdk.crazygames.com; the src setter swaps it for an empty
   data: URI and a no-op Proxy stands in for window.CrazyGames (the game reads CrazyGames.SDK at
   boot and calls .then(x).catch(y) on SDK methods).
   TODO per game: score hook, key target, touch profile. */
(function () {
  var BLOCK = /sdk\.crazygames\.com/;
  var stub;
  stub = new Proxy(function () { return stub; }, {
    get: function (t, k) {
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

  /* Two boot fixes:
     1. AudioContext stays suspended without a gesture; resume on load/gesture/visibility.
     2. The framework injects sdk.crazygames.com and waits for its load event before the wasm
        continues. A data: URI fires load almost immediately, so the wasm's boot sequence runs
        inside one frame and deadlocks (verified: 51 frames then a permanent block). On
        CrazyGames the real SDK loads over the network, giving the boot several frames of slack.
        We re-dispatch the load event ~400ms later to recreate that slack. */
  function resumeAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      var probe = window.__srCtx || (window.__srCtx = new Ctx());
      if (probe.state === 'suspended') probe.resume();
    } catch (e) { /* ignore */ }
  }
  resumeAudio();
  document.addEventListener('pointerdown', resumeAudio, true);
  document.addEventListener('keydown', resumeAudio, true);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) resumeAudio();
  });

  var origCreate = document.createElement.bind(document);
  document.createElement = function (tag) {
    var el = origCreate.apply(document, arguments);
    if (String(tag).toLowerCase() === 'script') {
      var desc2 = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
      var realSrc = '';
      Object.defineProperty(el, 'src', {
        configurable: true,
        get: function () { return realSrc; },
        set: function (v) {
          if (typeof v === 'string' && BLOCK.test(v)) {
            realSrc = v;
            desc2.set.call(el, 'data:text/javascript,');
            var fired = false;
            el.addEventListener('load', function () {
              if (fired) return;
              fired = true;
              setTimeout(function () {
                try { el.dispatchEvent(new Event('load')); } catch (e) { /* ignore */ }
              }, 400);
            }, true);
          } else {
            desc2.set.call(el, v);
          }
        },
      });
    }
    return el;
  };

  var desc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
  Object.defineProperty(HTMLScriptElement.prototype, 'src', {
    configurable: true,
    get: function () { return desc.get.call(this); },
    set: function (v) {
      if (typeof v === 'string' && BLOCK.test(v)) v = 'data:text/javascript,';
      desc.set.call(this, v);
    },
  });
})();
