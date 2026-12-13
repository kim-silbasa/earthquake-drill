/*
  gamepad-input
  Ilagay sa player rig. Iisang "input layer" para sa keyboard, PS4, at Go controller.

  Ano ang ibinibigay nito sa laro:
  - Mga ACTION event (nagbu-bubble hanggang sa scene):
      action-drop        (sa pagpindot)
      action-hold-start  (pagsimula ng hawak)
      action-hold-end    (pagbitaw)
      action-start       (sa pagpindot)
  - getMove(): direksyon ng lakad { x, y }, na may deadzone na.
      x: -1 kaliwa, +1 kanan
      y: -1 pasulong, +1 paatras
  - gamepad-changed: kapag nagbago ang ginagamit na gamepad.

  Ang mapping ng keys at buttons ay nasa js/config.js (GAME_CONFIG.input).
*/
AFRAME.registerComponent('gamepad-input', {
  init: function () {
    this.config = GAME_CONFIG.input;

    // Gamepad
    this.pad = null;              // ang napiling gamepad ngayong frame
    this.lastListKey = null;      // para malaman kung nagbago ang listahan ng gamepad
    this.activeId = undefined;    // id ng ginagamit na gamepad (undefined = hindi pa nai-report)

    // Keyboard: listahan ng key na nakapindot ngayon, hal. { KeyW: true }
    this.keysDown = {};

    // Go controller (mula sa oculus-go-controls events)
    this.goTrigger = false;
    this.goTrackpadPressed = false;
    this.goTrackpadTouched = false;
    this.goTrackpadX = 0;
    this.goTrackpadY = 0;

    // Huling state ng bawat action, para malaman kung kailan nagbago
    this.wasPressed = { drop: false, hold: false, start: false };

    this.move = { x: 0, y: 0 };

    this.setupKeyboard();
    this.setupGoController();
  },

  remove: function () {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  },

  // ---------- Keyboard ----------

  setupKeyboard: function () {
    var self = this;

    this.onKeyDown = function (event) {
      if (self.isGameKey(event.code)) {
        event.preventDefault();     // para hindi mag-scroll ang page sa Space o arrow keys
        self.keysDown[event.code] = true;
      }
    };
    this.onKeyUp = function (event) {
      if (self.isGameKey(event.code)) {
        event.preventDefault();
        self.keysDown[event.code] = false;
      }
    };
    // Kapag lumipat sa ibang window, bitawan lahat (para walang "naipit" na key)
    this.onBlur = function () {
      self.keysDown = {};
    };

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  },

  isGameKey: function (code) {
    var keys = this.config.keys;
    var name;
    for (name in keys) {
      if (keys[name].indexOf(code) !== -1) {
        return true;
      }
    }
    return false;
  },

  // true kung nakapindot ang kahit isang key para sa galaw na ito (hal. 'up')
  isKeyActive: function (name) {
    var list = this.config.keys[name];
    var i;
    for (i = 0; i < list.length; i++) {
      if (this.keysDown[list[i]]) {
        return true;
      }
    }
    return false;
  },

  // ---------- Go controller ----------
  // TODO: i-verify sa Go ang mga pangalan ng event at ang direksyon ng touchpad.

  setupGoController: function () {
    var self = this;
    var goEl = this.el.querySelector('[oculus-go-controls]');
    if (!goEl) {
      return;
    }

    goEl.addEventListener('triggerdown', function () { self.goTrigger = true; });
    goEl.addEventListener('triggerup', function () { self.goTrigger = false; });

    goEl.addEventListener('trackpaddown', function () { self.goTrackpadPressed = true; });
    goEl.addEventListener('trackpadup', function () { self.goTrackpadPressed = false; });

    goEl.addEventListener('trackpadtouchstart', function () { self.goTrackpadTouched = true; });
    goEl.addEventListener('trackpadtouchend', function () {
      self.goTrackpadTouched = false;
      self.goTrackpadX = 0;
      self.goTrackpadY = 0;
    });
    goEl.addEventListener('trackpadmoved', function (event) {
      self.goTrackpadX = event.detail.x;
      self.goTrackpadY = event.detail.y;
    });
  },

  // ---------- Bawat frame ----------

  tick: function () {
    this.pad = this.findGamepad();
    this.updateActions();
    this.updateMove();
  },

  findGamepad: function () {
    if (!navigator.getGamepads) {
      return null;
    }
    var chosen = this.chooseGamepad(navigator.getGamepads());

    // I-report kung nagbago ang ginagamit na controller
    var newId = chosen ? chosen.id : null;
    if (newId !== this.activeId) {
      this.activeId = newId;
      console.log('[gamepad-input] Ginagamit ngayon:', newId);
      this.el.emit('gamepad-changed', { id: newId });
    }
    return chosen;
  },

  // Hanapin ang gamepad na gagamitin, at i-log ang listahan kapag nagbago ito
  chooseGamepad: function (pads) {
    var standardPad = null;
    var fallbackPad = null;
    var listKey = '';
    var i, pad;

    for (i = 0; i < pads.length; i++) {
      pad = pads[i];
      if (!pad) {
        continue;
      }
      listKey += i + ':' + pad.id + '|';

      if (!standardPad && pad.mapping === 'standard') {
        standardPad = pad;
      }
      if (!fallbackPad && pad.axes.length >= 2) {
        fallbackPad = pad;
      }
    }

    // Mag-log lang kapag nagbago ang listahan (hindi bawat frame)
    if (listKey !== this.lastListKey) {
      this.lastListKey = listKey;
      this.logGamepads(pads);
    }

    return standardPad || fallbackPad;
  },

  logGamepads: function (pads) {
    var count = 0;
    var i, pad;
    console.log('[gamepad-input] Listahan ng gamepad:');
    for (i = 0; i < pads.length; i++) {
      pad = pads[i];
      if (!pad) {
        continue;
      }
      count++;
      console.log('  #' + i + ' id: "' + pad.id + '"' +
        ', mapping: "' + pad.mapping + '"' +
        ', buttons: ' + pad.buttons.length +
        ', axes: ' + pad.axes.length);
    }
    if (count === 0) {
      console.log('  (wala)');
    }
  },

  // true kung nakapindot ang button ng gamepad para sa action na ito.
  // Sa "standard" mapping lang (PS4), kasi iba ang ayos ng buttons ng ibang controller.
  isPadButtonPressed: function (actionName) {
    var pad = this.pad;
    if (!pad || pad.mapping !== 'standard') {
      return false;
    }
    var button = pad.buttons[this.config.gamepadButtons[actionName]];
    return !!(button && button.pressed);
  },

  // Pagsamahin ang keyboard, PS4, at Go controller, tapos mag-emit kapag nagbago
  updateActions: function () {
    var drop = this.isKeyActive('drop') || this.isPadButtonPressed('drop') || this.goTrigger;
    var hold = this.isKeyActive('hold') || this.isPadButtonPressed('hold') || this.goTrackpadPressed;
    var start = this.isKeyActive('start') || this.isPadButtonPressed('start');

    // DROP at START: isang beses lang sa pagpindot (hindi paulit-ulit habang hawak)
    if (drop && !this.wasPressed.drop) {
      this.el.emit('action-drop');
    }
    if (start && !this.wasPressed.start) {
      this.el.emit('action-start');
    }

    // HOLD: may simula at bitaw
    if (hold && !this.wasPressed.hold) {
      this.el.emit('action-hold-start');
    }
    if (!hold && this.wasPressed.hold) {
      this.el.emit('action-hold-end');
    }

    this.wasPressed.drop = drop;
    this.wasPressed.hold = hold;
    this.wasPressed.start = start;
  },

  // Direksyon ng lakad. Prayoridad: gamepad stick, tapos keyboard, tapos Go touchpad.
  updateMove: function () {
    var deadzone = this.config.deadzone;
    var x = 0;
    var y = 0;

    // 1. Gamepad stick
    if (this.pad) {
      x = this.pad.axes[0];
      y = this.pad.axes[1];
      if (Math.abs(x) < deadzone) { x = 0; }
      if (Math.abs(y) < deadzone) { y = 0; }
    }

    // 2. Keyboard (kung walang galaw sa stick)
    if (x === 0 && y === 0) {
      if (this.isKeyActive('left')) { x -= 1; }
      if (this.isKeyActive('right')) { x += 1; }
      if (this.isKeyActive('up')) { y -= 1; }
      if (this.isKeyActive('down')) { y += 1; }
    }

    // 3. Go touchpad (kung hinahawakan lang)
    if (x === 0 && y === 0 && this.goTrackpadTouched) {
      x = this.goTrackpadX;
      y = this.goTrackpadY;
      if (Math.abs(x) < deadzone) { x = 0; }
      if (Math.abs(y) < deadzone) { y = 0; }
    }

    this.move.x = x;
    this.move.y = y;
  },

  getMove: function () {
    return this.move;
  }
});
