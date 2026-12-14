/*
  main.js
  Pangkalahatang script ng laro. Sa ngayon:
  - Nagla-log kapag may nakonekta o natanggal na gamepad.
  - Ina-update ang status text ayon sa controller na ginagamit.
  - Nilo-log ang mga action (DROP, HOLD, BITAW, START) sa console.
  - Ipinapakita ang kalagayan ng player (Nakatayo, Naka-DROP, Nasa ilalim ng mesa, HOLD).
  - Ipinapakita ang yugto ng lindol (naghihintay, normal, lumilindol, tapos na).
*/
(function () {
  var MAX_NAME_LENGTH = 40;   // putulin ang mahahabang pangalan para magkasya sa screen

  var rigEl = document.getElementById('rig');
  var statusEl = document.getElementById('status');
  var actionStatusEl = document.getElementById('action-status');
  var quakeStatusEl = document.getElementById('quake-status');
  var sceneEl = document.querySelector('a-scene');

  // Itago ang debug panel kung naka-off sa config
  document.getElementById('debug-panel').setAttribute('visible', GAME_CONFIG.debug.showPanel);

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

  // Mga action mula sa gamepad-input (console lang, para sa pag-test)
  function logAction(name) {
    console.log('[main] Action:', name);
  }

  rigEl.addEventListener('action-drop', function () { logAction('DROP'); });
  rigEl.addEventListener('action-hold-start', function () { logAction('HOLD'); });
  rigEl.addEventListener('action-hold-end', function () { logAction('BITAW'); });
  rigEl.addEventListener('action-start', function () { logAction('START'); });

  // Kalagayan ng player mula sa player-actions (Nakatayo, Naka-DROP, Nasa ilalim ng mesa, HOLD)
  rigEl.addEventListener('player-state', function (event) {
    actionStatusEl.setAttribute('value', 'Kalagayan: ' + event.detail.state);
  });

  // Yugto ng lindol mula sa earthquake component (pang-test muna; warning system sa M5)
  var QUAKE_TEXT = {
    waiting: 'Pindutin ang START (Enter / Options) para magsimula.',
    calm: 'Normal na eksena...',
    shaking: 'LUMILINDOL!',
    after: 'Tapos na ang lindol.'
  };
  sceneEl.addEventListener('quake-phase', function (event) {
    quakeStatusEl.setAttribute('value', QUAKE_TEXT[event.detail.phase] || event.detail.phase);
  });

  // Mga pagkakamali at pagtatapos (log sa console; ang scoring at result screen ang bahala sa iba)
  sceneEl.addEventListener('mistake', function (event) {
    console.log('[main] PAGKAKAMALI: ' + event.detail.id + ' | ' + event.detail.message);
  });
  sceneEl.addEventListener('scenario-ended', function () {
    // Itago ang debug panel para malinis ang result screen
    document.getElementById('debug-panel').setAttribute('visible', false);
  });
  sceneEl.addEventListener('safe-zone-reached', function (event) {
    console.log('[main] TAPOS: nakarating sa Safe Zone, ' + event.detail.quakeEndToSafe +
      ' s pagkatapos ng lindol');
    quakeStatusEl.setAttribute('value', 'Nakarating sa Safe Zone!');
  });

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
