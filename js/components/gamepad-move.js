/*
  gamepad-move
  Ilagay sa player rig, kasama ang gamepad-input.
  Ginagalaw ang rig ayon sa direksyong ibinibigay ng gamepad-input
  (stick ng PS4, WASD/arrow keys, o touchpad ng Go controller).

  - Ang direksyon ng lakad ay ayon sa tingin ng player (yaw lang), sa sahig lang.
  - Walang pag-ikot ng view mula sa stick (para iwas hilo).
*/
AFRAME.registerComponent('gamepad-move', {
  schema: {
    speed: { type: 'number', default: 1.5 }    // metro bawat segundo
  },

  init: function () {
    this.cameraEl = this.el.querySelector('[camera]');
    this.forward = new THREE.Vector3();
    this.right = new THREE.Vector3();
    this.move = new THREE.Vector3();
  },

  tick: function (time, timeDelta) {
    var input = this.el.components['gamepad-input'];
    if (!input || !timeDelta) {
      return;
    }

    var stick = input.getMove();
    if (stick.x === 0 && stick.y === 0) {
      return;
    }
    this.moveRig(stick.x, stick.y, timeDelta);
  },

  // x: kaliwa (-1) / kanan (+1), y: pasulong (-1) / paatras (+1)
  moveRig: function (x, y, timeDelta) {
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

    // Pagsamahin: pataas = pasulong, pakanan = pakanan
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
