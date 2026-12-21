/*
  config.js
  Mga global na setting ng laro. Dito babaguhin ang mga numero at mapping,
  hindi sa loob ng mga component.
*/
var GAME_CONFIG = {
  input: {
    // Hindi papansinin ang maliit na tulak ng stick o touchpad (0 hanggang 1)
    deadzone: 0.2,

    // Keyboard (event.code). Puwedeng maglagay ng higit sa isang key bawat galaw.
    keys: {
      up: ['KeyW', 'ArrowUp'],
      down: ['KeyS', 'ArrowDown'],
      left: ['KeyA', 'ArrowLeft'],
      right: ['KeyD', 'ArrowRight'],
      drop: ['Space'],
      hold: ['KeyE'],
      start: ['Enter']
    },

    // Index ng button sa "standard" gamepad mapping (PS4 sa Chrome / Oculus Browser)
    // 0 = X (Cross), 1 = Circle, 9 = Options
    gamepadButtons: {
      drop: 0,
      hold: 1,
      start: 9
    },

    // Ilang segundong hawak ang START (Options / Enter / B o Y) para bumalik sa
    // Location Select habang naglalaro. Matagal para hindi aksidenteng mapindot.
    quitHoldSeconds: 2
  },

  player: {
    // "Lapad" ng player para sa collision (metro). Mas malaki = mas malayo sa pader.
    radius: 0.25,
    // Gaano kababa ang view kapag naka-DROP (metro). 1.0 = mula 1.6m, magiging 0.6m ang mata.
    crouchDepth: 1.0,
    // Bilis ng lakad kapag naka-DROP (0.4 = 40% ng normal na bilis)
    crouchSpeedFactor: 0.4,
    // Ilang segundo bago tuluyang makababa o makatayo (unti-unti, para komportable)
    crouchTime: 0.3
  },

  graphics: {
    // Shader ng mga object: 'standard' (may ilaw at anino ng kulay) o 'flat' (mas magaan, walang ilaw).
    // Kung mababa ang FPS sa Oculus Go, subukan ang 'flat'.
    shader: 'standard'
  },

  earthquake: {
    // Lakas ng camera shake sa metro (0.015 = 1.5 cm). Position lang, walang rotation.
    shakeIntensity: 0.015,
    // true = PATAY ang camera shake at ang kumukurap na ilaw (yumayanig pa rin ang mga gamit).
    // Para sa madaling mahilo o sensitibo sa kumukurap na ilaw.
    comfortMode: false,
    // Default na layo ng yanig ng mga gamit (metro). Puwedeng palitan bawat object sa config ng lugar.
    objectShakeAmount: 0.02
  },

  // Vibration ng controller habang lumilindol (PS4, at VR controller gaya ng Quest Touch).
  vibration: {
    // false = walang vibration
    enabled: true,
    // Lakas sa pinakamalakas na yanig (0 hanggang 1)
    strength: 0.8,
    // Hindi magva-vibrate kapag mas mahina ang yanig dito (0 hanggang 1)
    minIntensity: 0.05
  },

  audio: {
    folder: 'assets/audio/',
    // volume: 0 hanggang 1. Sa rumble, ito ang volume sa pinakamalakas na yanig.
    sounds: {
      rumble: { file: 'earthquake-rumble.mp3', loop: true, volume: 1.0 },
      alarm: { file: 'alarm.wav', loop: false, volume: 0.8 },
      ambience: { file: 'classroom-ambience.mp3', loop: true, volume: 0.3 },
      warningDanger: { file: 'warning-danger.wav', loop: false, volume: 0.7 },
      warningHint: { file: 'warning-hint.wav', loop: false, volume: 0.6 },
      crash: { file: 'crash.mp3', loop: false, volume: 0.9 },
      glassBreak: { file: 'glass-break.mp3', loop: false, volume: 0.9 },
      safeZone: { file: 'safe-zone.wav', loop: false, volume: 0.8 },
      uiSelect: { file: 'ui-select.wav', loop: false, volume: 0.6 },
      // Voice-over ng warning (ni-record ng team, m4a/AAC). Nasa assets/audio/vo/.
      // Ginagamit sa "audio" ng bawat warning sa config ng lugar.
      // Kapag wala o sira ang file, beep pa rin ang tutunog (tingnan ang warning.js).
      voEarthquake: { file: 'vo/vo-earthquake.m4a', loop: false, volume: 1.0 },
      voEarthquakeOutside: { file: 'vo/vo-earthquake-outside.m4a', loop: false, volume: 1.0 },
      voAftershock: { file: 'vo/vo-aftershock.m4a', loop: false, volume: 1.0 },
      voDrop: { file: 'vo/vo-drop.m4a', loop: false, volume: 1.0 },
      voTakeCover: { file: 'vo/vo-take-cover.m4a', loop: false, volume: 1.0 },
      voCoverHead: { file: 'vo/vo-cover-head.m4a', loop: false, volume: 1.0 },
      voHoldOn: { file: 'vo/vo-hold-on.m4a', loop: false, volume: 1.0 },
      voWindowsGlass: { file: 'vo/vo-windows-glass.m4a', loop: false, volume: 1.0 },
      voGlassShelves: { file: 'vo/vo-glass-shelves.m4a', loop: false, volume: 1.0 },
      voWindowsHeavy: { file: 'vo/vo-windows-heavy.m4a', loop: false, volume: 1.0 },
      voPostsTrees: { file: 'vo/vo-posts-trees.m4a', loop: false, volume: 1.0 },
      voOpenArea: { file: 'vo/vo-open-area.m4a', loop: false, volume: 1.0 },
      voGoQuadrangle: { file: 'vo/vo-go-quadrangle.m4a', loop: false, volume: 1.0 },
      voGoSafeZone: { file: 'vo/vo-go-safe-zone.m4a', loop: false, volume: 1.0 },
      voDebris: { file: 'vo/vo-debris.m4a', loop: false, volume: 1.0 },
      voBrokenGlass: { file: 'vo/vo-broken-glass.m4a', loop: false, volume: 1.0 },
      voWires: { file: 'vo/vo-wires.m4a', loop: false, volume: 1.0 },
      voPostsWires: { file: 'vo/vo-posts-wires.m4a', loop: false, volume: 1.0 },
      voElevator: { file: 'vo/vo-elevator.m4a', loop: false, volume: 1.0 }
      // Para sa Outside (street): alisin lang ang "// " sa simula ng linya sa ibaba
      // kapag nailagay na ang file sa assets/audio/ (kasama na ang kuwit sa unahan).
      // , streetAmbience: { file: 'street-ambience.mp3', loop: true, volume: 0.3 }
    }
  },

  warnings: {
    // Ilang segundo nakikita ang bawat warning (3 hanggang 4 ayon sa PLAN)
    duration: 3.5,
    // Pagitan ng sunod-sunod na warning (segundo)
    gap: 0.3,
    // Kulay ng background: pula para sa panganib, asul para sa hint
    colors: { danger: '#C62828', hint: '#1565C0' },
    // Default na tunog bawat type (pangalan sa audio.sounds). Puwedeng palitan bawat warning.
    sounds: { danger: 'warningDanger', hint: 'warningHint' }
  },

  // Mga lugar sa Location Select (4 na scene). id = pangalan sa LOCATIONS.
  // enabled: false = "Malapit na" (makikita pero hindi mapipili). Gawing true kapag tapos na ang lugar.
  menu: {
    locations: [
      { id: 'classroom', label: 'Classroom', enabled: true },
      { id: 'outside', label: 'Outside (street)', enabled: true },
      { id: 'mall', label: 'Mall', enabled: true },
      { id: 'house', label: 'House', enabled: true }
    ],
    // Mga mode (PLAN Section 7). Pinipili pagkatapos ng lugar.
    //   training = may hints at warning (para sa unang laro)
    //   test     = walang hint (para sa pre-test at post-test). Itinatala pa rin ang mga pagkakamali.
    modes: [
      { id: 'training', label: 'Training (with hints)', enabled: true },
      { id: 'test', label: 'Test (no hints)', enabled: true }
    ]
  },

  // Para sa session record. Pansamantala: walang login.
  // mode: pinapalitan ng menu (Training o Test); ito ang default kapag skipMenu.
  session: {
    userId: 'guest',
    mode: 'training'
  },

  debug: {
    // MASTER SWITCH ng lahat ng pang-test na setting sa ibaba.
    //   true  = pang-test (para sa team, habang nagte-test sa laptop at Go)
    //   false = TOTOONG SESSION (para sa mga participant). Walang debug panel,
    //           walang FPS panel, at normal ang haba ng eksena kahit ano pa ang nasa ibaba.
    enabled: true,
    // true = ipakita ang debug panel (status ng controller, lindol, kalagayan, FPS)
    showPanel: true,
    // true = ipakita ang FPS panel ng A-Frame (stats) sa sulok ng screen
    showStats: true,
    // Kapag may numero: papalitan ang tagal ng normal na eksena (segundo) para mabilis mag-test.
    // null = gamitin ang nasa config ng lugar (150 segundo sa Classroom).
    // Para sa mabilis na test sa laptop, gawing 10.
    // PANSAMANTALA (hiling ng team): 10 segundo habang ginagawa ang mga scene.
    // TODO: ibalik sa null kapag tapos na ang lahat ng scene.
    calmDuration: 10,
    // true = lalaktawan ang start screen at Location Select; diretso sa Classroom
    // (sa mode na nasa session.mode).
    skipMenu: false
  }
};

// Dito nagrerehistro ang bawat lugar (hal. js/locations/classroom.js -> LOCATIONS.classroom)
var LOCATIONS = {};
