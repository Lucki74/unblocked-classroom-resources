/* Q1K3 adapter. The packed build keeps everything in closures, so the adapter works from the
   DOM: the game reads document keydown/keyup by ev.code (WASD, arrows, Space jumps) and the
   canvas mousemove movementX for look, with button 0 to fire. Touch: left half is a stick
   (drag to walk), right half drags to look, a tap on the right fires. Pause: none (the game has
   no pause; the loop is requestAnimationFrame and is held in the background). Score: none. */
(function () {
  var canvas = null;
  function findCanvas() {
    if (!canvas) canvas = document.querySelector('canvas');
    return canvas;
  }

  /* The game reads e.code (physical key). On AZERTY the keys labelled W and A report KeyZ and
     KeyQ, which the game ignores, so players who press the labels cannot walk forward or left.
     Re-dispatch those two as the codes the game expects. */
  var AZ = { w: 'KeyW', a: 'KeyA' };
  var AZFROM = { w: 'KeyZ', a: 'KeyQ' };
  function remap(e) {
    var k = (e.key || '').toLowerCase();
    if (!AZ[k] || e.code !== AZFROM[k] || e.__ucrRemap) return;
    e.stopImmediatePropagation();
    var ev = new KeyboardEvent(e.type, { code: AZ[k], key: e.key, bubbles: true, cancelable: true });
    ev.__ucrRemap = true;
    document.dispatchEvent(ev);
  }
  window.addEventListener('keydown', remap, true);
  window.addEventListener('keyup', remap, true);

  var held = {};
  function key(code, down) {
    if (!!held[code] === down) return;
    held[code] = down;
    document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, key: code, bubbles: true, cancelable: true }));
  }
  function move(dx, dy) {
    key('KeyA', dx < -18); key('KeyD', dx > 18);
    key('KeyW', dy < -18); key('KeyS', dy > 18);
  }
  function look(dx, dy) {
    var c = findCanvas();
    if (c) c.dispatchEvent(new MouseEvent('mousemove', { movementX: dx, movementY: dy, bubbles: true }));
  }
  function fire(down) {
    var c = findCanvas();
    if (c) c.dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', { button: 0, bubbles: true, cancelable: true }));
  }

  var stick = null, aim = null, last = null;
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    var here = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (e.clientX < innerWidth * 0.5) { if (!stick) stick = here; }
    else if (!aim) { aim = here; last = { x: e.clientX, y: e.clientY }; fire(true); }
  }, { passive: false });
  document.addEventListener('pointermove', function (e) {
    if (stick && e.pointerId === stick.id) move(e.clientX - stick.x, e.clientY - stick.y);
    if (aim && e.pointerId === aim.id) {
      look((e.clientX - last.x) * 3, (e.clientY - last.y) * 3);
      last = { x: e.clientX, y: e.clientY };
    }
  });
  function end(e) {
    if (e.pointerType === 'mouse') return;
    if (stick && e.pointerId === stick.id) { stick = null; move(0, 0); }
    if (aim && e.pointerId === aim.id) { aim = null; fire(false); }
  }
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();
