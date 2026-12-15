/*
  safe-zone
  Ilagay sa #location-root, kasama ang location-loader.
  Binabantayan ang Safe Zone ng lugar (LOCATIONS[name].safeZone):
    { area, minX, maxX, minZ, maxZ, message, sound, mistakeDuringQuake,
      activate, markerIds, rescuer }

  PAGLITAW NG SAFE ZONE (activate):
    activate: { phase: 'after', delay: 1 }  -> lilitaw 1 segundo pagkatapos ng lindol
    (kasabay ng warning na "pumunta na sa Safe Zone"). Kapag walang activate, aktibo agad.
    - Bago lumitaw: nakatago ang marker (markerIds, hal. berdeng sahig at karatula; dapat
      naka-hidden: true sa objects ng area). Hindi pa matatapos ang scenario dito.
    - Paglitaw: ipapakita ang marker at mag-e-emit ng 'safe-zone-activated' sa scene
      (para sa rescuer, tingnan ang js/components/rescuer.js).
    - Kapag na-load ulit ang area ng Safe Zone (hal. bumaba sa hagdan), ipapakita ulit
      ang marker kung aktibo na.

  - Pumasok habang lumilindol pa at mistakeDuringQuake: true  -> pagkakamali (isang beses).
  - Nasa loob kapag AKTIBO na ang Safe Zone  -> TAPOS ang scenario:
      'safe-zone-reached' event sa scene ({ quakeEndToSafe: segundo mula matapos ang lindol })
      ipinapakita ang message at tinutugtog ang sound.
  - Tuwing papasok o lalabas ang player (para sa scoring, hal. bilis ng pagdating sa open area):
      'safe-zone-entered' ({ phase }) at 'safe-zone-left' ({ phase })
      Gumagana ito kahit hindi pa aktibo (ang lugar ay open area pa rin habang lumilindol).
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
    this.phaseStart = this.time;
    this.quakeEnd = null;
    this.reached = false;
    this.mistakeRecorded = false;
    this.wasInside = false;     // nasa loob ba noong nakaraang frame
    // Walang activate sa config = aktibo agad (dating ugali)
    this.active = !!this.zone && !this.zone.activate;

    var self = this;
    this.onPhase = function (event) {
      self.phase = event.detail.phase;
      self.phaseStart = self.time;
      if (self.phase === 'after') {
        self.quakeEnd = self.time;
      }
    };
    this.onAreaLoaded = function (event) {
      if (self.zone && event.detail.area === self.zone.area) {
        self.setMarkersVisible(self.active);
      }
    };
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);
    this.el.sceneEl.addEventListener('area-loaded', this.onAreaLoaded);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
    this.el.sceneEl.removeEventListener('area-loaded', this.onAreaLoaded);
  },

  // Ipakita o itago ang berdeng sahig at karatula (kung naka-load ang area nila)
  setMarkersVisible: function (visible) {
    var ids = this.zone.markerIds;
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

  // Tingnan kung oras na para lumitaw ang Safe Zone
  checkActivate: function () {
    var a = this.zone.activate;
    if (this.active || this.phase !== a.phase) {
      return;
    }
    if (this.time - this.phaseStart < (a.delay || 0) * 1000) {
      return;
    }
    this.active = true;
    console.log('[safe-zone] Safe Zone is now active.');
    this.setMarkersVisible(true);
    this.el.sceneEl.emit('safe-zone-activated', {});
  },

  tick: function (time) {
    this.time = time;
    if (!this.zone || this.reached) {
      return;
    }
    this.checkActivate();

    var loader = this.el.components['location-loader'];
    if (!loader || loader.currentArea !== this.zone.area) {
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

    if (this.phase === 'after' && this.active) {
      this.reached = true;
      var seconds = Math.round((time - this.quakeEnd) / 100) / 10;
      console.log('[safe-zone] Reached! ' + seconds + ' s after the earthquake');
      if (z.sound) {
        GameAudio.play(z.sound);
      }
      // always: lalabas din sa Test mode (hindi ito hint, katapusan na ng scenario)
      this.el.sceneEl.emit('show-warning', { message: z.message, type: 'hint', always: true });
      this.el.sceneEl.emit('safe-zone-reached', { quakeEndToSafe: seconds });
    }
  }
});
