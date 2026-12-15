/*
  safe-zone
  Ilagay sa #location-root, kasama ang location-loader.
  Binabantayan ang Safe Zone ng lugar (LOCATIONS[name].safeZone):
    { area, minX, maxX, minZ, maxZ, message, sound, mistakeDuringQuake }

  - Pumasok habang lumilindol pa at mistakeDuringQuake: true  -> pagkakamali (isang beses).
  - Nasa loob kapag tapos na ang lindol  -> TAPOS ang scenario:
      'safe-zone-reached' event sa scene ({ quakeEndToSafe: segundo mula matapos ang lindol })
      ipinapakita ang message at tinutugtog ang sound.
  - Tuwing papasok o lalabas ang player (para sa scoring, hal. bilis ng pagdating sa open area):
      'safe-zone-entered' ({ phase }) at 'safe-zone-left' ({ phase })
  Ang visual marker (berdeng sahig at karatula) ay nasa objects ng area, hindi dito.
*/
AFRAME.registerComponent('safe-zone', {
  schema: {
    location: { type: 'string', default: 'classroom' },
    player: { type: 'selector', default: '#rig' }
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.zone = location ? location.safeZone : null;
    this.phase = 'waiting';
    this.time = this.el.sceneEl.time || 0;
    this.quakeEnd = null;
    this.reached = false;
    this.mistakeRecorded = false;
    this.wasInside = false;     // nasa loob ba noong nakaraang frame

    var self = this;
    this.onPhase = function (event) {
      self.phase = event.detail.phase;
      if (self.phase === 'after') {
        self.quakeEnd = self.time;
      }
    };
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
  },

  tick: function (time) {
    this.time = time;
    var loader = this.el.components['location-loader'];
    if (!this.zone || this.reached || !loader || loader.currentArea !== this.zone.area) {
      return;
    }

    var pos = this.data.player.object3D.position;
    var z = this.zone;
    var inside = pos.x >= z.minX && pos.x <= z.maxX && pos.z >= z.minZ && pos.z <= z.maxZ;

    // Pagpasok at paglabas (para sa scoring)
    if (inside !== this.wasInside) {
      this.wasInside = inside;
      this.el.sceneEl.emit(inside ? 'safe-zone-entered' : 'safe-zone-left', { phase: this.phase });
    }
    if (!inside) {
      return;
    }

    if (this.phase === 'shaking') {
      if (z.mistakeDuringQuake && !this.mistakeRecorded) {
        this.mistakeRecorded = true;
        var message = 'Still shaking! Wait for it to stop.';
        this.el.sceneEl.emit('mistake', {
          id: 'safe-zone-during-quake',
          kind: 'rule',
          message: message,
          summary: 'Went to the Safe Zone during the earthquake.'
        });
        this.el.sceneEl.emit('show-warning', { message: message, type: 'danger' });
      }
      return;
    }

    if (this.phase === 'after') {
      this.reached = true;
      var seconds = Math.round((time - this.quakeEnd) / 100) / 10;
      console.log('[safe-zone] Reached! ' + seconds + ' s after the earthquake');
      if (z.sound) {
        GameAudio.play(z.sound);
      }
      this.el.sceneEl.emit('show-warning', { message: z.message, type: 'hint' });
      this.el.sceneEl.emit('safe-zone-reached', { quakeEndToSafe: seconds });
    }
  }
});
