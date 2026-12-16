/*
  danger-zones
  Ilagay sa #location-root, kasama ang location-loader at earthquake.
  "Hazard proximity warning" (PLAN Section 7): mga lugar na bawal lapitan habang lumilindol,
  hal. tabi ng gusali, poste, puno, at pader. Galing sa config (LOCATIONS[name].dangerZones).

  Bawat zone:
    id        pangalan (isang beses lang itatala bawat id)
    area      saang area ito (hal. 'street')
    minX, maxX, minZ, maxZ   lugar sa sahig (tingin mula sa itaas)
    phase     (opsyonal) kailan binabantayan; default 'shaking' (habang lumilindol).
              Puwedeng listahan, hal. ['shaking', 'after'] (habang at pagkatapos ng lindol).
    after     (opsyonal) ilang segundo mula simula ng yugto bago bantayan (oras para makalayo)
    kind      (opsyonal) 'danger' (default: lumapit sa panganib) o 'rule' (nilabag na
              patakaran, hal. gumamit ng elevator). Mahalaga ito sa scoring.
    message   pulang warning sa player (maikli, 1 hanggang 2 linya)
    summary   maikling paliwanag para sa result screen

  Mga event sa scene:
    'mistake'       { id, kind, message, summary }  (para sa scoring)
    'show-warning'  { message, type: 'danger' }
*/
AFRAME.registerComponent('danger-zones', {
  schema: {
    location: { type: 'string', default: 'classroom' },
    player: { type: 'selector', default: '#rig' }
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.list = (location && location.dangerZones) || [];
    this.recorded = {};       // mga zone na naitala na
    this.phase = 'waiting';
    this.time = this.el.sceneEl.time || 0;
    this.phaseStart = this.time;

    var self = this;
    this.onPhase = function (event) {
      self.phase = event.detail.phase;
      self.phaseStart = self.time;
    };
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
  },

  tick: function (time) {
    this.time = time;
    if (this.list.length === 0 || !this.data.player) {
      return;
    }
    var loader = this.el.components['location-loader'];
    var area = loader ? loader.currentArea : null;
    var pos = this.data.player.object3D.position;
    var seconds = (time - this.phaseStart) / 1000;
    var i, z;

    for (i = 0; i < this.list.length; i++) {
      z = this.list[i];
      if (this.recorded[z.id]) {
        continue;
      }
      if (!this.isWatched(z) || seconds < (z.after || 0)) {
        continue;
      }
      if (z.area && z.area !== area) {
        continue;
      }
      if (pos.x >= z.minX && pos.x <= z.maxX && pos.z >= z.minZ && pos.z <= z.maxZ) {
        this.recorded[z.id] = true;
        console.log('[danger-zones] ' + z.id + ': ' + z.message);
        this.el.sceneEl.emit('mistake', { id: z.id, kind: z.kind || 'danger', message: z.message, summary: z.summary });
        this.el.sceneEl.emit('show-warning', { message: z.message, type: 'danger' });
      }
    }
  },

  // true kung binabantayan ang zone sa yugtong ito ng lindol
  isWatched: function (z) {
    var phase = z.phase || 'shaking';
    if (typeof phase === 'string') {
      return phase === this.phase;
    }
    return phase.indexOf(this.phase) !== -1;
  }
});
