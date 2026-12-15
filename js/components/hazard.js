/*
  hazard
  Ilagay sa #location-root, kasama ang location-loader at earthquake.
  Pinapatakbo ang mga hazard ng lugar (LOCATIONS[name].hazards) habang lumilindol.

  Bawat hazard:
    id          pangalan
    area        saang area ito (hal. 'classroom'). Hindi tatakbo kung wala doon ang player.
    at          segundo mula simula ng lindol
    sound       (opsyonal) pangalan ng tunog sa GAME_CONFIG.audio.sounds
    fall        (opsyonal) { object, position, rotation, duration }: ililipat ang object (hal. nahulog)
    hide        (opsyonal) listahan ng id na itatago (hal. buong bintana)
    show        (opsyonal) listahan ng id na ipapakita (hal. bubog sa sahig)
    collider    (opsyonal) { id, minX, maxX, minZ, maxZ }: bagong collision (hal. natumbang bookshelf)
    hitZone     (opsyonal) kung nandito ang player sa mismong sandali = "tinamaan" (pagkakamali)
    hitMessage  mensahe kapag tinamaan
    afterZone   (opsyonal) lugar na delikado na pagkatapos (hal. bubog). Pagpasok = pagkakamali.
    zoneMessage mensahe kapag pumasok sa afterZone
    zoneSummary (opsyonal) maikling paliwanag para sa result screen

  Mga event sa scene:
    'mistake'       { id, kind: 'hazard', message, summary }  (isang beses bawat id; para sa scoring)
    'show-warning'  { message, type: 'danger' }
*/
AFRAME.registerComponent('hazard', {
  schema: {
    location: { type: 'string', default: 'classroom' },
    player: { type: 'selector', default: '#rig' }
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.list = (location && location.hazards) || [];
    this.done = [];            // done[i] = true kapag nangyari na ang hazard #i
    this.zones = [];           // mga aktibong afterZone
    this.recorded = {};        // mga pagkakamaling naitala na (para isang beses lang)
    this.animations = [];      // mga object na gumagalaw (nahuhulog)
    this.time = this.el.sceneEl.time || 0;
    this.quakeStart = null;

    var self = this;
    this.onPhase = function (event) {
      if (event.detail.phase === 'shaking') {
        self.quakeStart = self.time;
      }
    };
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
  },

  getLoader: function () {
    return this.el.components['location-loader'];
  },

  isInside: function (zone, x, z) {
    return x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ;
  },

  tick: function (time) {
    this.time = time;
    if (this.quakeStart === null) {
      return;
    }

    var seconds = (time - this.quakeStart) / 1000;
    var i;
    for (i = 0; i < this.list.length; i++) {
      if (!this.done[i] && seconds >= this.list[i].at) {
        this.done[i] = true;
        this.trigger(this.list[i]);
      }
    }

    this.updateAnimations(time);
    this.checkZones();
  },

  trigger: function (h) {
    var loader = this.getLoader();
    if (!loader || loader.currentArea !== h.area) {
      console.log('[hazard] Skipped (not in this area): ' + h.id);
      return;
    }
    console.log('[hazard] ' + h.id);

    if (h.sound) {
      GameAudio.play(h.sound);
    }
    if (h.fall) {
      this.startFall(h.fall);
    }
    this.setVisible(h.hide, false);
    this.setVisible(h.show, true);
    if (h.collider) {
      loader.setCollider(h.collider);
    }

    // Tinamaan ba ang player sa mismong sandali?
    var pos = this.data.player.object3D.position;
    if (h.hitZone && this.isInside(h.hitZone, pos.x, pos.z)) {
      this.mistake(h.id + '-hit', h.hitMessage, h.hitMessage);
    }

    if (h.afterZone) {
      this.zones.push({
        id: h.id + '-zone',
        area: h.area,
        zone: h.afterZone,
        message: h.zoneMessage,
        summary: h.zoneSummary || h.zoneMessage
      });
    }
  },

  setVisible: function (ids, visible) {
    var i, el;
    if (!ids) {
      return;
    }
    for (i = 0; i < ids.length; i++) {
      el = document.getElementById(ids[i]);
      if (el) {
        el.setAttribute('visible', visible);
      }
    }
  },

  // Simulan ang pagbagsak ng object (unti-unti, bumibilis habang bumababa)
  startFall: function (fall) {
    var el = document.getElementById(fall.object);
    if (!el) {
      return;
    }
    el.removeAttribute('shake-object');    // tigil yanig, para hindi magbanggaan ang galaw

    var d2r = Math.PI / 180;
    var rot = fall.rotation || [0, 0, 0];
    this.animations.push({
      obj: el.object3D,
      fromPos: el.object3D.position.clone(),
      toPos: new THREE.Vector3(fall.position[0], fall.position[1], fall.position[2]),
      fromRot: el.object3D.rotation.clone(),
      toRot: new THREE.Euler(rot[0] * d2r, rot[1] * d2r, rot[2] * d2r),
      start: this.time,
      duration: (fall.duration || 0.5) * 1000
    });
  },

  updateAnimations: function (time) {
    var i, a, t;
    for (i = this.animations.length - 1; i >= 0; i--) {
      a = this.animations[i];
      t = Math.min((time - a.start) / a.duration, 1);
      t = t * t;    // bumibilis (parang gravity)

      a.obj.position.lerpVectors(a.fromPos, a.toPos, t);
      a.obj.rotation.set(
        a.fromRot.x + (a.toRot.x - a.fromRot.x) * t,
        a.fromRot.y + (a.toRot.y - a.fromRot.y) * t,
        a.fromRot.z + (a.toRot.z - a.fromRot.z) * t
      );
      if (t >= 1) {
        this.animations.splice(i, 1);
      }
    }
  },

  // Pumasok ba ang player sa delikadong lugar (hal. bubog)?
  checkZones: function () {
    var loader = this.getLoader();
    var pos = this.data.player.object3D.position;
    var i, z;
    for (i = 0; i < this.zones.length; i++) {
      z = this.zones[i];
      if (loader.currentArea === z.area && this.isInside(z.zone, pos.x, pos.z)) {
        this.mistake(z.id, z.message, z.summary);
      }
    }
  },

  // message = babala sa player ngayon; summary = para sa listahan sa result screen
  mistake: function (id, message, summary) {
    if (this.recorded[id]) {
      return;
    }
    this.recorded[id] = true;
    this.el.sceneEl.emit('mistake', { id: id, kind: 'hazard', message: message, summary: summary });
    this.el.sceneEl.emit('show-warning', { message: message, type: 'danger' });
  }
});
