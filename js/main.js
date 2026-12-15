/*
  main.js
  Pangkalahatang script ng laro.

  DALOY NG LARO (walang page reload, kaya hindi lalabas sa VR mode):
    Start screen -> Location Select -> Mode (Training/Test) -> Laro -> Result screen -> Location Select -> ...

  - Sa bawat laro, gumagawa ng BAGONG #location-root (lugar, lindol, hazard, exits,
    Safe Zone, scoring), at nire-reset ang player-actions at warning.
    Sa ganitong paraan, malinis ang lahat ng state sa bawat ulit.
  - Pagbalik sa menu, binubura ang lugar (isang lugar lang ang naka-load kada pagkakataon).

  Debug panel at console:
  - Controller na ginagamit, kalagayan ng player, yugto ng lindol, mga pagkakamali.
*/
(function () {
  var MAX_NAME_LENGTH = 40;   // putulin ang mahahabang pangalan para magkasya sa screen

  var sceneEl = document.querySelector('a-scene');
  var rigEl = document.getElementById('rig');
  var menuEl = document.getElementById('menu');
  var menuFloorEl = document.getElementById('menu-floor');
  var warningEl = document.getElementById('warning');
  var resultEl = document.getElementById('result-screen');
  var debugPanelEl = document.getElementById('debug-panel');
  var statusEl = document.getElementById('status');
  var actionStatusEl = document.getElementById('action-status');
  var quakeStatusEl = document.getElementById('quake-status');

  // Naka-on lang ang isang debug setting kapag naka-on din ang master switch (debug.enabled)
  function debugOption(name) {
    return GAME_CONFIG.debug.enabled === true && GAME_CONFIG.debug[name] === true;
  }

  // FPS panel ng A-Frame (pang-test lang)
  if (debugOption('showStats')) {
    sceneEl.setAttribute('stats', '');
  }

  // User ID ng participant mula sa link, hal. index.html?user=P01
  // Letra, numero, - at _ lang, hanggang 20 character (ayon din sa firestore.rules).
  // Kapag wala, 'guest' (mula sa config).
  (function readUserId() {
    var match = /[?&]user=([^&#]*)/.exec(window.location.search);
    var id = match ? decodeURIComponent(match[1]).replace(/[^A-Za-z0-9_-]/g, '').substring(0, 20) : '';
    if (id) {
      GAME_CONFIG.session.userId = id;
    }
    console.log('[main] Participant: ' + GAME_CONFIG.session.userId);
  })();

  // =====================================================================
  // DALOY NG LARO
  // =====================================================================

  // Burahin ang kasalukuyang lugar (kung meron) at patigilin ang mga tunog
  function removeLocation() {
    var old = document.getElementById('location-root');
    if (old) {
      old.parentNode.removeChild(old);
    }
    GameAudio.stopAll();
  }

  // Hindi gumagalaw ang player habang nasa menu
  function freezePlayer() {
    var actions = rigEl.components['player-actions'];
    if (actions) {
      actions.frozen = true;
      actions.isDropped = false;   // tatayo ulit (unti-unti)
    }
  }

  // Bagong player-actions at warning para malinis ang state ng bagong laro
  function resetPlayer(locationName) {
    rigEl.removeAttribute('player-actions');
    rigEl.object3D.position.set(0, 0, 0);
    rigEl.setAttribute('player-actions', { location: locationName });

    warningEl.removeAttribute('warning');
    warningEl.setAttribute('warning', { location: locationName });

    resultEl.components['result-screen'].hide();
  }

  function startLocation(locationName) {
    console.log('[main] Starting game: ' + locationName + ' (' + GAME_CONFIG.session.mode + ' mode)');
    inGame = true;
    lastLocation = locationName;   // para sa "try again" sa result screen
    removeLocation();
    resetPlayer(locationName);
    menuFloorEl.setAttribute('visible', false);
    debugPanelEl.setAttribute('visible', debugOption('showPanel'));

    var root = document.createElement('a-entity');
    root.setAttribute('id', 'location-root');
    root.setAttribute('location-loader', { name: locationName });
    root.setAttribute('earthquake', { location: locationName });
    root.setAttribute('controller-rumble', '');   // vibration ng controller habang lumilindol
    root.setAttribute('aftershock-check', { location: locationName });   // nag-DROP ba sa aftershock
    root.setAttribute('hazard', { location: locationName });
    root.setAttribute('flicker', { location: locationName });   // kumukurap na ilaw (Classroom)
    root.setAttribute('danger-zones', { location: locationName });   // wala sa Classroom (walang config)
    root.setAttribute('area-exits', '');
    root.setAttribute('safe-zone', { location: locationName });
    root.setAttribute('scoring', { location: locationName });
    root.setAttribute('npc', { location: locationName });   // guro at estudyante (Training mode lang)
    root.setAttribute('rescuer', { location: locationName });   // lalabas kapag lumitaw na ang Safe Zone
    root.setAttribute('route-guide', { location: locationName });   // arrow sa sahig (Training mode)
    sceneEl.appendChild(root);
  }

  // screen: 'start' o 'select'
  function showMenu(screen) {
    inGame = false;
    removeLocation();
    freezePlayer();
    rigEl.object3D.position.x = 0;
    rigEl.object3D.position.z = 0;
    menuFloorEl.setAttribute('visible', true);
    // Nakatago ang debug panel sa menu para hindi matakpan ang menu.
    // (May sariling "Controller:" na linya ang Start screen.)
    debugPanelEl.setAttribute('visible', false);
    quakeStatusEl.setAttribute('value', 'In menu.');

    var menu = menuEl.components.menu;
    if (screen === 'start') {
      menu.showStart();
    } else {
      menu.showSelect();
    }
  }

  sceneEl.addEventListener('menu-select-location', function (event) {
    // Itakda ang mode BAGO buuin ang lugar (binabasa ito ng warning, npc, at scoring)
    if (event.detail.mode) {
      GAME_CONFIG.session.mode = event.detail.mode;
    }
    startLocation(event.detail.location);
  });
  // Mula sa result screen: ulitin ang parehong lugar at mode, o pumili ng ibang lugar
  sceneEl.addEventListener('result-continue', function (event) {
    if (event.detail.retry && lastLocation) {
      console.log('[main] Try again: ' + lastLocation);
      // Hintayin munang matapos ang pindot na ito (para hindi ito mabilang na
      // "START habang naglalaro" ng hold-to-quit sa ibaba)
      setTimeout(function () {
        startLocation(lastLocation);
      }, 0);
    } else {
      showMenu('select');
    }
  });

  // ---------- Hawakan ang START para bumalik sa menu (habang naglalaro) ----------
  // Para sa VR: hindi maaabot ng player ang keyboard o ang reload ng page.
  // Hindi sine-save ang larong hindi natapos.
  // Binibilang lang kung nagsimula ang pindot HABANG naglalaro (ang START din ang
  // "piliin" sa menu, kaya baka hawak pa ito pagkasimula ng laro).
  var inGame = false;
  var startPressedInGame = false;
  var lastLocation = null;
  sceneEl.addEventListener('action-start', function () {
    startPressedInGame = inGame;
    if (inGame) {
      sceneEl.emit('show-warning', { message: 'Keep holding to quit to the menu.', type: 'hint', always: true });
    }
  });
  sceneEl.addEventListener('action-quit', function () {
    if (!inGame || !startPressedInGame) {
      return;
    }
    console.log('[main] Quit to menu (game not saved).');
    warningEl.removeAttribute('warning');   // burahin ang nakikitang warning
    showMenu('select');
  });

  // Simulan kapag handa na ang scene (kailangang naka-init na ang mga component)
  function begin() {
    if (debugOption('skipMenu')) {
      startLocation('classroom');
    } else {
      showMenu('start');
    }
  }
  if (sceneEl.hasLoaded) {
    begin();
  } else {
    sceneEl.addEventListener('loaded', begin);
  }

  // =====================================================================
  // DEBUG PANEL AT CONSOLE
  // =====================================================================

  function shortName(id) {
    if (id.length > MAX_NAME_LENGTH) {
      return id.substring(0, MAX_NAME_LENGTH) + '...';
    }
    return id;
  }

  // Controller na ginagamit (mula sa gamepad-input)
  rigEl.addEventListener('gamepad-changed', function (event) {
    var id = event.detail.id;
    statusEl.setAttribute('value', id ?
      'Using: ' + shortName(id) :
      'No controller. Press any button.');
  });

  // Mga action (console lang)
  function logAction(name) {
    console.log('[main] Action:', name);
  }
  rigEl.addEventListener('action-drop', function () { logAction('DROP'); });
  rigEl.addEventListener('action-hold-start', function () { logAction('HOLD'); });
  rigEl.addEventListener('action-hold-end', function () { logAction('RELEASE'); });
  rigEl.addEventListener('action-start', function () { logAction('START'); });

  // Kalagayan ng player (Standing, Dropped, Under the table, HOLD)
  rigEl.addEventListener('player-state', function (event) {
    actionStatusEl.setAttribute('value', 'State: ' + event.detail.state);
  });

  // Yugto ng lindol
  var QUAKE_TEXT = {
    waiting: 'Waiting...',
    calm: 'Normal scene...',
    shaking: 'EARTHQUAKE!',
    after: 'Earthquake is over.'
  };
  sceneEl.addEventListener('quake-phase', function (event) {
    quakeStatusEl.setAttribute('value', QUAKE_TEXT[event.detail.phase] || event.detail.phase);
  });

  // Mga pagkakamali at pagtatapos
  sceneEl.addEventListener('mistake', function (event) {
    console.log('[main] MISTAKE: ' + event.detail.id + ' | ' + event.detail.message);
  });
  sceneEl.addEventListener('safe-zone-reached', function (event) {
    console.log('[main] DONE: reached the Safe Zone, ' + event.detail.quakeEndToSafe +
      ' s after the earthquake');
    quakeStatusEl.setAttribute('value', 'Reached the Safe Zone!');
  });
  sceneEl.addEventListener('scenario-ended', function (event) {
    inGame = false;   // result screen na; ang START dito ay "magpatuloy"
    // Itago ang debug panel para malinis ang result screen
    debugPanelEl.setAttribute('visible', false);

    // I-save ang resulta sa Firebase (tingnan ang js/database.js)
    var resultScreen = resultEl.components['result-screen'];
    var thisSave = ++saveCount;
    resultScreen.setSaveStatus('saving');
    GameDatabase.saveSession(event.detail.record, function (status) {
      // Huwag galawin ang result screen kung may mas bagong laro na (huling sagot ng lumang save)
      if (thisSave === saveCount) {
        resultScreen.setSaveStatus(status);
      }
    });
  });
  var saveCount = 0;

  // Mula sa browser (dagdag na impormasyon sa console)
  window.addEventListener('gamepadconnected', function (event) {
    var pad = event.gamepad;
    console.log('[main] Connected: #' + pad.index + ' "' + pad.id + '"' +
      ', mapping: "' + pad.mapping + '"' +
      ', buttons: ' + pad.buttons.length +
      ', axes: ' + pad.axes.length);
  });
  window.addEventListener('gamepaddisconnected', function (event) {
    console.log('[main] Disconnected: #' + event.gamepad.index + ' "' + event.gamepad.id + '"');
  });
})();
