/* 2048 adapter. Game logic is unchanged. The game reads arrow keys from window keydown (event.which),
   so the bridge key messages work as is. Score: the .score-container text node holds the running score,
   and a MutationObserver forwards it to the site. Swipes on touch screens are handled by the game itself. */
(function () {
  var box = document.querySelector('.score-container');
  if (!box || !window.UCR) return;
  function report() {
    var n = box.firstChild && box.firstChild.nodeValue;
    var v = parseInt(n, 10);
    if (!isNaN(v)) UCR.score(v);
  }
  new MutationObserver(report).observe(box, { childList: true, characterData: true, subtree: true });
})();
