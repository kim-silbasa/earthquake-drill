/*
  main.js
  Pangkalahatang script ng laro. Sa ngayon:
  - Nagla-log kapag may nakonekta o natanggal na gamepad.
  - Ina-update ang status text ayon sa controller na ginagamit.
  - Ipinapakita ang huling action (DROP, HOLD, BITAW, START) para sa pag-test.
*/
(function () {
  var MAX_NAME_LENGTH = 40;   // putulin ang mahahabang pangalan para magkasya sa screen

  var rigEl = document.getElementById('rig');
  var statusEl = document.getElementById('status');
  var actionStatusEl = document.getElementById('action-status');

  function shortName(id) {
    if (id.length > MAX_NAME_LENGTH) {
      return id.substring(0, MAX_NAME_LENGTH) + '...';
    }
    return id;
  }

  function setStatus(message) {
    statusEl.setAttribute('value', message);
  }

  // Mula sa gamepad-move component
  rigEl.addEventListener('gamepad-changed', function (event) {
    var id = event.detail.id;
    if (id) {
      setStatus('Ginagamit: ' + shortName(id));
    } else {
      setStatus('Walang controller. Pindutin ang kahit anong button.');
    }
  });

  // Mga action mula sa gamepad-input (pang-test muna; gagamitin sa M4 at M8)
  function showAction(name) {
    console.log('[main] Action:', name);
    actionStatusEl.setAttribute('value', 'Huling action: ' + name);
  }

  rigEl.addEventListener('action-drop', function () { showAction('DROP'); });
  rigEl.addEventListener('action-hold-start', function () { showAction('HOLD'); });
  rigEl.addEventListener('action-hold-end', function () { showAction('BITAW'); });
  rigEl.addEventListener('action-start', function () { showAction('START'); });

  // Mula sa browser (dagdag na impormasyon sa console)
  window.addEventListener('gamepadconnected', function (event) {
    var pad = event.gamepad;
    console.log('[main] Nakakonekta: #' + pad.index + ' "' + pad.id + '"' +
      ', mapping: "' + pad.mapping + '"' +
      ', buttons: ' + pad.buttons.length +
      ', axes: ' + pad.axes.length);
  });

  window.addEventListener('gamepaddisconnected', function (event) {
    console.log('[main] Natanggal: #' + event.gamepad.index + ' "' + event.gamepad.id + '"');
  });
})();
