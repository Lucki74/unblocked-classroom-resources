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
