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
    }
  },

  player: {
    // "Lapad" ng player para sa collision (metro). Mas malaki = mas malayo sa pader.
    radius: 0.25
  },

  graphics: {
    // Shader ng mga object: 'standard' (may ilaw at anino ng kulay) o 'flat' (mas magaan, walang ilaw).
    // Kung mababa ang FPS sa Oculus Go, subukan ang 'flat'.
    shader: 'standard'
  }
};

// Dito nagrerehistro ang bawat lugar (hal. js/locations/classroom.js -> LOCATIONS.classroom)
var LOCATIONS = {};
