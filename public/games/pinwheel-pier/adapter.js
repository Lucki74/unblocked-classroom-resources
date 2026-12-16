// Site adapter. The bridge (core.js) already wraps AudioContext for mute, and the game pauses
// itself on blur or when hidden, so there is nothing else to wire up.
(function () { if (window.UCR) window.UCR.post({ type: 'adapter' }); })();
