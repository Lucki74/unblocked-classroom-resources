/* Site bridge, loaded inside each game iframe before that game's adapter.js. */
(function () {
  var muted = false, contexts = [], hooks = {};
  var AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    var Wrapped = function () {
      var ctx = new (Function.prototype.bind.apply(AC, [null].concat([].slice.call(arguments))))();
      contexts.push(ctx);
      if (muted) ctx.suspend();
      return ctx;
    };
    Wrapped.prototype = AC.prototype;
    window.AudioContext = Wrapped;
    if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
    var resume = AC.prototype.resume;
    AC.prototype.resume = function () { return muted ? Promise.resolve() : resume.call(this); };
  }
  var play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { this.muted = muted || this.muted; return play.call(this); };

  function setMuted(v) {
    muted = !!v;
    contexts.forEach(function (c) { muted ? c.suspend() : c.resume(); });
    document.querySelectorAll('audio,video').forEach(function (m) { m.muted = muted; });
    if (hooks.mute) hooks.mute(muted);
  }

  function key(m) {
    var ev = new KeyboardEvent(m.down ? 'keydown' : 'keyup', { key: m.key, code: m.code, bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'keyCode', { get: function () { return m.keyCode; } });
    Object.defineProperty(ev, 'which', { get: function () { return m.keyCode; } });
    (hooks.keyTarget ? hooks.keyTarget() : document).dispatchEvent(ev);
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.ucr !== 1) return;
    var m = e.data;
    if (m.type === 'key') key(m);
    else if (m.type === 'mute') setMuted(m.value);
    else if (hooks[m.type]) hooks[m.type](m.value);
  });

  function post(msg) { msg.ucr = 1; if (parent !== window) parent.postMessage(msg, location.origin); }

  window.UCR = {
    hook: function (name, fn) { hooks[name] = fn; },
    score: function (v) { if (typeof v === 'number' && isFinite(v)) post({ type: 'score', value: Math.round(v) }); },
    post: post
  };
  window.addEventListener('load', function () { post({ type: 'ready' }); });
})();
