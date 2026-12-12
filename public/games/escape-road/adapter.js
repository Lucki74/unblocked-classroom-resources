/* Escape Road adapter (Unity WebGL, Azgames). No score hook — score lives in the wasm.
   Mute: Unity WebGL outputs through an AudioContext — covered by the bridge wrap.
   Touch: the Unity canvas handles touch itself (direct-touch).
   Phone-home: same CrazyGames SDK injection as Ragdoll Archers — the src setter swaps any
   sdk.crazygames.com URL for an empty data: URI, and a no-op Proxy stands in for
   window.CrazyGames because the framework reads CrazyGames.SDK at boot. */
(function () {
  var BLOCK = /sdk\.crazygames\.com/;
  var stub;
  stub = new Proxy(function () { return stub; }, {
    get: function (t, k) {
      if (k === 'then') return function (res) {
        // Thenable protocol: resolve with a wrapped stub (a plain object, so the promise
        // machinery never re-adopts the stub) and return a real promise so `.then(x).catch(y)`
        // chains keep working — the game calls exactly that on SDK methods.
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