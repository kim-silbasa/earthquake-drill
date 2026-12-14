/*
  location-loader
  Ilagay sa isang walang-laman na entity (hal. #location-root).
  Binubuo ang lugar mula sa config sa LOCATIONS (hal. js/locations/classroom.js).

  Bawat lugar ay may isa o higit pang AREA (hal. classroom at quadrangle).
  Isa lang ang naka-load kada pagkakataon: loadArea() ay binubura ang luma bago gawin ang bago.

  - Gumagawa ng isang <a-entity> bawat object sa config ng area.
  - Inililista ang mga "solid" na object bilang collider (para sa gamepad-move).
  - Nilalagyan ng shake-object ang mga object na may "shakes: true".
  - Inilalagay ang player sa playerStart (o sa spawn na ibinigay).
  - Nag-e-emit ng 'area-loaded' ({ area }) sa scene.
*/
AFRAME.registerComponent('location-loader', {
  schema: {
    name: { type: 'string', default: 'classroom' },   // pangalan sa LOCATIONS
    player: { type: 'selector', default: '#rig' }
  },

  init: function () {
    // Bawat collider: { id, crouchPassable, minX, maxX, minZ, maxZ } (footprint sa sahig)
    this.colliders = [];
    this.currentArea = null;

    this.config = LOCATIONS[this.data.name];
    if (!this.config) {
      console.error('[location-loader] Walang lugar na "' + this.data.name + '" sa LOCATIONS.');
      return;
    }
    this.loadArea(this.config.startArea);
  },

  getAreaConfig: function (areaName) {
    return this.config ? this.config.areas[areaName || this.currentArea] : null;
  },

  // Burahin ang kasalukuyang area at itayo ang bago. spawn = { x, z } (opsyonal)
  loadArea: function (areaName, spawn) {
    var area = this.config.areas[areaName];
    if (!area) {
      console.error('[location-loader] Walang area na "' + areaName + '".');
      return;
    }

    // Burahin ang luma
    while (this.el.firstChild) {
      this.el.removeChild(this.el.firstChild);
    }
    this.colliders = [];

    // Itayo ang bago
    var i;
    for (i = 0; i < area.objects.length; i++) {
      this.createObject(area.objects[i]);
    }
    this.currentArea = areaName;
    this.placePlayer(spawn || area.playerStart);

    console.log('[location-loader] Na-load: ' + this.config.name + ' / ' + areaName +
      ' | objects: ' + area.objects.length +
      ' | colliders: ' + this.colliders.length);
    this.el.sceneEl.emit('area-loaded', { area: areaName });
  },

  createObject: function (obj) {
    var el = document.createElement('a-entity');
    var p = obj.position;

    if (obj.id) {
      el.setAttribute('id', obj.id);
    }

    if (obj.shape === 'text') {
      // Karatula: text lang, walang hugis
      el.setAttribute('text', {
        value: obj.text,
        align: 'center',
        color: obj.color || '#FFFFFF',
        width: obj.width || 2,
        wrapCount: obj.wrapCount || 20
      });
    } else {
      el.setAttribute('geometry', this.makeGeometry(obj));
      el.setAttribute('material', {
        color: obj.color || '#FFFFFF',
        shader: obj.shader || GAME_CONFIG.graphics.shader,
        side: obj.shape === 'triangle' ? 'double' : 'front'
      });
    }

    el.setAttribute('position', { x: p[0], y: p[1], z: p[2] });
    if (obj.rotation) {
      el.setAttribute('rotation', { x: obj.rotation[0], y: obj.rotation[1], z: obj.rotation[2] });
    }
    if (obj.hidden) {
      el.setAttribute('visible', false);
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

  // Palitan ang collider ng isang object (hal. natumbang bookshelf). Kung wala pa, idagdag.
  setCollider: function (bounds) {
    var i;
    var collider = {
      id: bounds.id,
      crouchPassable: !!bounds.crouchPassable,
      minX: bounds.minX,
      maxX: bounds.maxX,
      minZ: bounds.minZ,
      maxZ: bounds.maxZ
    };
    for (i = 0; i < this.colliders.length; i++) {
      if (this.colliders[i].id === bounds.id) {
        this.colliders[i] = collider;
        return;
      }
    }
    this.colliders.push(collider);
  },

  placePlayer: function (start) {
    if (!start || !this.data.player) {
      return;
    }
    // Panatilihin ang y (baka naka-DROP ang player)
    var y = this.data.player.object3D.position.y;
    this.data.player.object3D.position.set(start.x, y, start.z);
    // setAttribute din, para hindi ma-override ng position sa HTML habang naglo-load
    this.data.player.setAttribute('position', { x: start.x, y: y, z: start.z });
  }
});
