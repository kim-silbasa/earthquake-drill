/*
  controller-rumble
  Ilagay sa location root (kasama ng 'earthquake'). Pinapa-vibrate ang controller
  habang lumilindol (at sa aftershock). Sumasabay sa lakas ng yanig: mahina sa simula,
  malakas sa gitna, humihina sa dulo.

  Gumagana sa:
  - PS4 controller (Gamepad API "vibrationActuator"; sa Chrome, Edge, at Brave)
  - VR controller na may vibration (WebXR "hapticActuators", hal. Quest Touch)
  Kung walang vibration ang controller o ang browser (hal. Go, o Firefox), wala lang mangyayari.

  Config: GAME_CONFIG.vibration { enabled, strength, minIntensity }
*/
AFRAME.registerComponent('controller-rumble', {
  init: function () {
    this.config = GAME_CONFIG.vibration || { enabled: false };
    this.timer = 0;
    this.PULSE_EVERY = 0.25;   // segundo sa pagitan ng bawat utos na mag-vibrate
    this.PULSE_LENGTH = 300;   // millisecond; mas mahaba nang kaunti para walang patlang
  },

  tick: function (time, delta) {
    if (!this.config.enabled) {
      return;
    }
    this.timer += (delta || 0) / 1000;
    if (this.timer < this.PULSE_EVERY) {
      return;
    }
    this.timer = 0;

    var quake = this.el.components.earthquake;
    var intensity = quake ? quake.intensity : 0;
    if (intensity < this.config.minIntensity) {
      return;   // tahimik: titigil ang vibration pagkatapos ng huling pulse (0.3 s)
    }

    var magnitude = Math.min(1, intensity * this.config.strength);
    this.rumbleGamepads(magnitude);
    this.rumbleXrControllers(magnitude);
  },

  // PS4 at iba pang gamepad (Gamepad API)
  rumbleGamepads: function (magnitude) {
    if (!navigator.getGamepads) {
      return;
    }
    var pads = navigator.getGamepads();
    var i, pad;
    for (i = 0; i < pads.length; i++) {
      pad = pads[i];
      if (!pad || !pad.vibrationActuator || !pad.vibrationActuator.playEffect) {
        continue;
      }
      try {
        pad.vibrationActuator.playEffect('dual-rumble', {
          duration: this.PULSE_LENGTH,
          strongMagnitude: magnitude,
          weakMagnitude: magnitude * 0.6
        });
      } catch (e) {
        // Hindi suportado: hayaan na lang (hindi dapat masira ang laro dahil dito)
      }
    }
  },

  // VR controller (WebXR), habang naka-VR mode lang
  rumbleXrControllers: function (magnitude) {
    var session = this.el.sceneEl.xrSession;
    if (!session || !session.inputSources) {
      return;
    }
    var i, pad, actuator;
    for (i = 0; i < session.inputSources.length; i++) {
      pad = session.inputSources[i].gamepad;
      actuator = pad && pad.hapticActuators && pad.hapticActuators[0];
      if (!actuator || !actuator.pulse) {
        continue;
      }
      try {
        actuator.pulse(magnitude, this.PULSE_LENGTH);
      } catch (e) {
        // Hindi suportado: hayaan na lang
      }
    }
  }
});
