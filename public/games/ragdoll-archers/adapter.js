/* Ragdoll Archers adapter (Unity WebGL). No score hook — the score lives inside the wasm and
   unityInstance.SendMessage needs a C# receiver, so no leaderboard (spec: no clear score, none).
   Mute: Unity WebGL plays through an AudioContext, covered by the bridge wrap.
   Touch: the Unity canvas handles touch itself (direct-touch).
   Phone-home killed: the framework injects <script src="https://sdk.crazygames.com/…"> at boot.
   The src setter below swaps any crazygames-SDK URL for an empty data: URI — no request leaves
   the origin, and window.CrazyGames stays undefined so the game skips its SDK paths. */
(function () {
  var BLOCK = /sdk\.crazygames\.com/;
  // The framework reads window.CrazyGames.SDK right away, so a missing SDK is not enough —
  // hand it a deep no-op Proxy. Every property and call returns the same stub; 'then' stays
  // undefined so nothing awaits it into a promise.
  var stub;
  stub = new Proxy(function () { return stub; }, {
    get: function (t, k) {
      if (k === 'then') return function (res) {
        // Thenable protocol: wrapped stub (plain object, never re-adopted) + real promise so
        // `.then(x).catch(y)` chains keep working.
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