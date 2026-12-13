/*
  gamepad-move
  Ilagay sa player rig. Ginagalaw ang rig gamit ang LEFT STICK ng gamepad.

  - Sina-scan ang LAHAT ng gamepad (sa Oculus Go, lalabas din ang controller ng headset).
  - Inuuna ang may mapping na "standard" (hal. PS4 controller).
  - Ang direksyon ng lakad ay ayon sa tingin ng player (yaw lang), sa sahig lang.
  - Walang pag-ikot ng view mula sa stick (para iwas hilo).
  - Nag-e-emit ng "gamepad-changed" kapag nagbago ang ginagamit na controller.
*/
AFRAME.registerComponent('gamepad-move', {
  schema: {
    speed: { type: 'number', default: 1.5 },    // metro bawat segundo
    deadzone: { type: 'number', default: 0.2 }  // hindi papansinin ang maliit na tulak ng stick
  },

  init: function () {
    this.cameraEl = this.el.querySelector('[camera]');
    this.lastListKey = null;      // para malaman kung nagbago ang listahan ng gamepad
    this.activeId = undefined;    // id ng ginagamit na gamepad (undefined = hindi pa nai-report)
    this.forward = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.move = new THREE.Vector3();
  },

  tick: function (time, timeDelta) {
    if (!navigator.getGamepads || !timeDelta) {
      return;
    }

    var pads = navigator.getGamepads();
    var chosen = this.chooseGamepad(pads);

    // I-report kung nagbago ang ginagamit na controller
    var newId = chosen ? chosen.id : null;
    if (newId !== this.activeId) {
      this.activeId = newId;
      console.log('[gamepad-move] Ginagamit ngayon:', newId);
      this.el.emit('gamepad-changed', { id: newId });
    }

    if (!chosen) {
      return;
    }
    this.moveWithStick(chosen, timeDelta);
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
    console.log('[gamepad-move] Listahan ng gamepad:');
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

  moveWithStick: function (pad, timeDelta) {
    var x = pad.axes[0];   // kaliwa (-1) / kanan (+1)
    var y = pad.axes[1];   // taas (-1) / baba (+1)

    if (Math.abs(x) < this.data.deadzone) { x = 0; }
    if (Math.abs(y) < this.data.deadzone) { y = 0; }
    if (x === 0 && y === 0) {
      return;
    }

    // Kunin ang direksyon ng tingin ng camera
    var camera = this.cameraEl && this.cameraEl.getObject3D('camera');
    if (!camera) {
      return;
    }
    camera.getWorldDirection(this.forward);
    this.forward.y = 0;                      // sa sahig lang, hindi pataas o pababa
    if (this.forward.lengthSq() < 0.0001) {
      return;                                // diretsong nakatingin pababa o pataas
    }
    this.forward.normalize();

    // Direksyon pakanan (patayo sa forward)
    this.right.set(-this.forward.z, 0, this.forward.x);

    // Pagsamahin: stick pataas = pasulong, stick pakanan = pakanan
    this.move.set(0, 0, 0);
    this.move.addScaledVector(this.forward, -y);
    this.move.addScaledVector(this.right, x);
    if (this.move.lengthSq() > 1) {
      this.move.normalize();                 // para hindi mas mabilis kapag pahilis
    }

    var distance = this.data.speed * (timeDelta / 1000);
    this.el.object3D.position.addScaledVector(this.move, distance);
  }
});
