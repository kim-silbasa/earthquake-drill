/*
  rescuer
  Ilagay sa #location-root, kasama ang location-loader at safe-zone.
  Isang tao (rescuer) na naka-orange na vest, nakatayo sa gilid ng Safe Zone,
  kumakaway, at may text bubble sa ibabaw ng ulo (hal. "SAFE ZONE HERE! / DITO!").

  - Lalabas LANG kapag lumitaw na ang Safe Zone ('safe-zone-activated' mula sa safe-zone).
  - Lalabas sa Training at Test mode (siya ang gabay papunta sa Safe Zone).
  - Hindi solid at walang epekto sa score.
  - Laging nakaharap sa player (ikot sa y lang, katawan niya ang umiikot, hindi ang view).
  - Kapag na-load ulit ang area ng Safe Zone, binubuo ulit siya kung aktibo na ang Safe Zone.

  Config sa LOCATIONS[name].safeZone.rescuer:
    { id, position: [x, z], scale, message, colors { shirt, pants, skin, hair }, stripeColor }
*/
AFRAME.registerComponent('rescuer', {
  schema: {
    location: { type: 'string', default: 'classroom' },
    player: { type: 'selector', default: '#rig' }
  },

  WAVE_ANGLE: 150,    // degrees: nakataas ang braso (0 = nakababa)
  WAVE_SWING: 25,     // degrees: laki ng kaway pakaliwa at pakanan
  WAVE_SPEED: 1.5,    // kaway bawat segundo

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.zone = location ? location.safeZone : null;
    this.config = this.zone ? this.zone.rescuer : null;
    this.active = false;     // aktibo na ba ang Safe Zone
    this.body = null;        // { root, armPivot } kapag nakatayo na

    if (!this.config) {
      return;
    }

    var self = this;
    this.onActivated = function () {
      self.active = true;
      self.build();
    };
    this.onAreaLoaded = function () {
      self.body = null;   // binura na ng location-loader ang luma
      self.build();
    };
    this.el.sceneEl.addEventListener('safe-zone-activated', this.onActivated);
    this.el.sceneEl.addEventListener('area-loaded', this.onAreaLoaded);
  },

  remove: function () {
    if (this.onActivated) {
      this.el.sceneEl.removeEventListener('safe-zone-activated', this.onActivated);
      this.el.sceneEl.removeEventListener('area-loaded', this.onAreaLoaded);
    }
  },

  // Buuin ang rescuer kung aktibo na ang Safe Zone at naka-load ang area nito
  build: function () {
    var loader = this.el.components['location-loader'];
    if (!this.active || this.body || !loader || loader.currentArea !== this.zone.area) {
      return;
    }
    var c = this.config;
    var s = c.scale || 1;
    var made = NpcBody.build(this.el, c, '');
    var root = made.root;
    var shader = GAME_CONFIG.graphics.shader;

    // Dilaw na guhit sa vest (reflective)
    this.addBox(root, [0.42 * s, 0.05 * s, 0.24 * s], [0, 0.95 * s, 0], c.stripeColor, shader);
    this.addBox(root, [0.42 * s, 0.05 * s, 0.24 * s], [0, 1.2 * s, 0], c.stripeColor, shader);

    // Kumakaway na braso: itago ang dating kanang braso at gumawa ng bago na may
    // "pivot" sa balikat (doon umiikot ang braso)
    made.parts.rightArm.setAttribute('visible', false);
    var pivot = document.createElement('a-entity');
    pivot.setAttribute('position', { x: 0.26 * s, y: 1.345 * s, z: 0 });
    root.appendChild(pivot);
    this.addBox(pivot, [0.1 * s, 0.55 * s, 0.12 * s], [0, -0.275 * s, 0], c.colors.shirt, shader);

    // Text bubble sa ibabaw ng ulo
    var bubble = document.createElement('a-entity');
    bubble.setAttribute('position', { x: 0, y: 2.25 * s, z: 0 });
    bubble.setAttribute('geometry', { primitive: 'plane', width: 2.2, height: 0.7 });
    bubble.setAttribute('material', { color: '#FFFFFF', shader: 'flat' });
    var text = document.createElement('a-entity');
    text.setAttribute('position', { x: 0, y: 0, z: 0.01 });
    text.setAttribute('text', {
      value: c.message,
      align: 'center',
      color: '#E65100',
      width: 2,
      wrapCount: 16
    });
    bubble.appendChild(text);
    root.appendChild(bubble);

    root.object3D.position.set(c.position[0], 0, c.position[1]);
    this.body = { root: root, armPivot: pivot };
    console.log('[rescuer] Rescuer is at the Safe Zone.');
  },

  addBox: function (parentEl, size, position, color, shader) {
    var el = document.createElement('a-entity');
    el.setAttribute('geometry', { primitive: 'box', width: size[0], height: size[1], depth: size[2] });
    el.setAttribute('material', { color: color, shader: shader });
    el.setAttribute('position', { x: position[0], y: position[1], z: position[2] });
    parentEl.appendChild(el);
    return el;
  },

  tick: function (time) {
    if (!this.body) {
      return;
    }
    var root = this.body.root.object3D;
    var player = this.data.player.object3D.position;

    // Humarap sa player (y lang)
    root.rotation.y = Math.atan2(player.x - root.position.x, player.z - root.position.z);

    // Kaway: pabalik-balik ang braso
    var angle = this.WAVE_ANGLE + this.WAVE_SWING * Math.sin(time / 1000 * this.WAVE_SPEED * 2 * Math.PI);
    this.body.armPivot.object3D.rotation.z = angle * Math.PI / 180;
  }
});
