/* 2048 adapter. Hooks GameManager.prototype.actuate (js/game_manager.js). */
(function () {
  var reported = false, proto = window.GameManager && GameManager.prototype;
  if (!proto) return;
  var actuate = proto.actuate;
  proto.actuate = function () {
    actuate.apply(this, arguments);
    if (this.over && !reported) { reported = true; UCR.score(this.score); }
    if (!this.over) reported = false;
  };
  UCR.hook('restart', function () {
    var b = document.querySelector('.restart-button');
    if (b) b.click();
  });
})();
