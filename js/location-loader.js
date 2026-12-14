/*
  location-loader
  Ilagay sa isang walang-laman na entity (hal. #location-root).
  Binubuo ang buong lugar mula sa config sa LOCATIONS (hal. js/locations/classroom.js).

  - Gumagawa ng isang <a-entity> bawat object sa config.
  - Inililista ang mga "solid" na object bilang collider (para sa gamepad-move).
  - Nilalagyan ng shake-object ang mga object na may "shakes: true".
  - Inilalagay ang player sa playerStart.
*/
AFRAME.registerComponent('location-loader', {
  schema: {
    name: { type: 'string', default: 'classroom' },   // pangalan sa LOCATIONS
    player: { type: 'selector', default: '#rig' }
  },

  init: function () {
    // Bawat collider: { id, minX, maxX, minZ, maxZ } (footprint sa sahig, tingin mula sa itaas)
    this.colliders = [];

    var config = LOCATIONS[this.data.name];
    if (!config) {
      console.error('[location-loader] Walang lugar na "' + this.data.name + '" sa LOCATIONS.');
      return;
    }

    var i;
    for (i = 0; i < config.objects.length; i++) {
      this.createObject(config.objects[i]);
    }
    this.placePlayer(config.playerStart);

    console.log('[location-loader] Na-load: ' + config.name +
      ' | objects: ' + config.objects.length +
      ' | colliders: ' + this.colliders.length);
  },

  createObject: function (obj) {
    var el = document.createElement('a-entity');
    var p = obj.position;

    if (obj.id) {
      el.setAttribute('id', obj.id);
    }
    el.setAttribute('geometry', this.makeGeometry(obj));
    el.setAttribute('material', {
      color: obj.color || '#FFFFFF',
      shader: obj.shader || GAME_CONFIG.graphics.shader,
      side: obj.shape === 'triangle' ? 'double' : 'front'
    });
    el.setAttribute('position', { x: p[0], y: p[1], z: p[2] });
    if (obj.rotation) {
      el.setAttribute('rotation', { x: obj.rotation[0], y: obj.rotation[1], z: obj.rotation[2] });
    }
    // Yumayanig kapag lumilindol (tingnan ang js/components/shake-object.js)
    if (obj.shakes) {
      el.setAttribute('shake-object', {
        amount: obj.shakeAmount || GAME_CONFIG.earthquake.objectShakeAmount,
        phase: obj.shakePhase !== undefined ? obj.shakePhase : -1
      });
    }
    this.el.appendChild(el);

    if (obj.solid) {
      this.addCollider(obj);
    }
  },

  makeGeometry: function (obj) {
    if (obj.shape === 'cylinder') {
      return { primitive: 'cylinder', radius: obj.radius, height: obj.height };
    }
    if (obj.shape === 'triangle') {
      return {
        primitive: 'triangle',
        vertexA: obj.vertices[0],
        vertexB: obj.vertices[1],
        vertexC: obj.vertices[2]
      };
    }
    return { primitive: 'box', width: obj.size[0], height: obj.size[1], depth: obj.size[2] };
  },

  // Footprint sa sahig (x at z lang). Hindi kasama ang rotation, kaya huwag i-rotate ang solid.
  addCollider: function (obj) {
    var p = obj.position;
    var halfW, halfD;

    if (obj.rotation) {
      console.warn('[location-loader] Hindi suportado ang rotation sa solid na object:', obj.id);
    }
    if (obj.shape === 'cylinder') {
      halfW = obj.radius;
      halfD = obj.radius;
    } else {
      halfW = obj.size[0] / 2;
      halfD = obj.size[2] / 2;
    }

    this.colliders.push({
      id: obj.id,
      crouchPassable: !!obj.crouchPassable,   // true = madadaanan kapag naka-DROP (hal. ilalim ng mesa)
      minX: p[0] - halfW,
      maxX: p[0] + halfW,
      minZ: p[2] - halfD,
      maxZ: p[2] + halfD
    });
  },

  placePlayer: function (start) {
    if (!start || !this.data.player) {
      return;
    }
    // setAttribute (hindi object3D) para hindi ma-override ng position sa HTML
    this.data.player.setAttribute('position', { x: start.x, y: 0, z: start.z });
  }
});
