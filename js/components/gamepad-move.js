/*
  gamepad-move
  Ilagay sa player rig, kasama ang gamepad-input.
  Ginagalaw ang rig ayon sa direksyong ibinibigay ng gamepad-input
  (stick ng PS4, WASD/arrow keys, o touchpad ng Go controller).

  - Ang direksyon ng lakad ay ayon sa tingin ng player (yaw lang), sa sahig lang.
  - Walang pag-ikot ng view mula sa stick (para iwas hilo).
  - Collision: hindi makakatagos sa mga "solid" na object ng location-loader.
    Hiwalay na sinusubukan ang x at z, kaya "dumudulas" ang player sa pader imbes na tumigil.
  - Kapag naka-DROP (player-actions): mas mabagal, at puwedeng pumasok sa ilalim ng
    mga object na "crouchPassable" (hal. matibay na mesa). Kapag naka-HOLD: hindi gumagalaw.
*/
AFRAME.registerComponent('gamepad-move', {
  schema: {
    speed: { type: 'number', default: 1.5 }               // metro bawat segundo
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

    // Bilis ayon sa kalagayan ng player (nakatayo, naka-DROP, o naka-HOLD)
    var actions = this.el.components['player-actions'];
    var speedFactor = actions ? actions.getSpeedFactor() : 1;
    var isDropped = actions ? actions.isDropped : false;
    if (speedFactor === 0) {
      return;
    }

    var distance = this.data.speed * speedFactor * (timeDelta / 1000);
    var pos = this.el.object3D.position;
    var colliders = this.getColliders();

    // Kung naipit na ang player sa loob ng collider (hal. natumbahan ng bookshelf),
    // payagang gumalaw para makaalis.
    if (this.hitsCollider(pos.x, pos.z, colliders, isDropped)) {
      colliders = [];
    }

    // Subukan muna ang x, tapos ang z (para dumulas sa pader)
    var newX = pos.x + this.move.x * distance;
    if (!this.hitsCollider(newX, pos.z, colliders, isDropped)) {
      pos.x = newX;
    }
    var newZ = pos.z + this.move.z * distance;
    if (!this.hitsCollider(pos.x, newZ, colliders, isDropped)) {
      pos.z = newZ;
    }
  },

  // true kung nasa ilalim ng "crouchPassable" na object (hal. mesa), kaya hindi puwedeng tumayo
  isUnderCrouchOnly: function (x, z) {
    var colliders = this.getColliders();
    var only = [];
    var i;
    for (i = 0; i < colliders.length; i++) {
      if (colliders[i].crouchPassable) {
        only.push(colliders[i]);
      }
    }
    return this.hitsCollider(x, z, only, false);
  },

  getColliders: function () {
    // Hinahanap bawat frame, kasi bagong #location-root ang ginagawa sa bawat laro
    var root = document.getElementById('location-root');
    var loader = root && root.components['location-loader'];
    return loader ? loader.colliders : [];
  },

  // true kung tatama ang player (bilog na may radius) sa kahit isang collider.
  // isDropped = true: hindi papansinin ang mga "crouchPassable" (makakapasok sa ilalim).
  hitsCollider: function (x, z, colliders, isDropped) {
    var r = GAME_CONFIG.player.radius;
    var i, c;
    for (i = 0; i < colliders.length; i++) {
      c = colliders[i];
      if (isDropped && c.crouchPassable) {
        continue;
      }
      if (x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) {
        return true;
      }
    }
    return false;
  }
});
