/* 2048 adapter. GameManager is not exposed, so read the DOM: `.score-container` holds the score
   (plus a transient "+N" child), and `.game-message` gets the class `game-over` when no moves remain. */
(function () {
  var msg = document.querySelector('.game-message'), done = false;
  function score() { return parseInt(document.querySelector('.score-container').firstChild.textContent, 10) || 0; }
  new MutationObserver(function () {
    var over = msg.classList.contains('game-over');
    if (over && !done) { done = true; UCR.score(score()); }
    if (!over) done = false;
  }).observe(msg, { attributes: true, attributeFilter: ['class'] });
  UCR.hook('restart', function () { document.querySelector('.restart-button').click(); });
})();
