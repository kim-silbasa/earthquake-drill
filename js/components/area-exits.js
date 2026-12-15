/*
  area-exits
  Ilagay sa #location-root, kasama ang location-loader.
  Bahala sa paglipat ng area (hal. hagdan) at sa patakaran ng paglabas sa kwarto.

  Ginagamit ang config ng kasalukuyang area:
    exits  [{ id, minX, maxX, minZ, maxZ, to, spawn, quakeMistake }]
           Pagpasok sa exit: didilim (fade), ilo-load ang area na "to", ilalagay ang player sa "spawn".
           Gumagana lang kapag lumilindol na o tapos na (hindi sa normal na eksena).
           quakeMistake (opsyonal): { id, message, summary } kapag ginamit habang lumilindol.
             Default: hagdan ('stairs-during-quake'). Hal. sa Mall: pinto palabas.
    room   { minX, maxX, minZ, maxZ }  (opsyonal)
           Paglabas dito habang lumilindol = pagkakamali.

  Mga pagkakamali ('mistake' event sa scene):
    left-room-during-quake   lumabas ng kwarto habang lumilindol
    stairs-during-quake      gumamit ng hagdan habang lumilindol
*/
AFRAME.registerComponent('area-exits', {
  schema: {
    player: { type: 'selector', default: '#rig' },
    fade: { type: 'selector', default: '#fade-screen' },
    fadeTime: { type: 'number', default: 0.4 }     // segundo ng pagdilim at pagliwanag
  },

  init: function () {
    this.phase = 'waiting';
    this.busy = false;         // true habang naglilipat ng area
    this.recorded = {};

    var self = this;
    this.onPhase = function (event) { self.phase = event.detail.phase; };
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
  },

  isInside: function (zone, x, z) {
    return x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ;
  },

  tick: function () {
    var loader = this.el.components['location-loader'];
    var area = loader && loader.getAreaConfig();
    if (!area || this.busy || this.phase === 'waiting' || this.phase === 'calm') {
      return;
    }
    var pos = this.data.player.object3D.position;

    // Lumabas ng kwarto habang lumilindol?
    if (this.phase === 'shaking' && area.room && !this.isInside(area.room, pos.x, pos.z)) {
      this.mistake('left-room-during-quake', 'Do not leave while it is shaking!',
        'Left the room during the earthquake.');
    }

    // Pumasok sa exit (hagdan)?
    var i, exit;
    var exits = area.exits || [];
    for (i = 0; i < exits.length; i++) {
      exit = exits[i];
      if (this.isInside(exit, pos.x, pos.z)) {
        this.useExit(exit);
        return;
      }
    }
  },

  useExit: function (exit) {
    var self = this;
    var loader = this.el.components['location-loader'];
    var fade = this.data.fade && this.data.fade.components['fade-screen'];

    if (this.phase === 'shaking') {
      var m = exit.quakeMistake;
      if (m) {
        this.mistake(m.id, m.message, m.summary);
      } else {
        this.mistake('stairs-during-quake', 'Do not use the stairs while shaking!',
          'Used the stairs during the earthquake.');
      }
    }
    console.log('[area-exits] ' + exit.id + ' -> ' + exit.to);
    this.busy = true;

    function switchArea() {
      loader.loadArea(exit.to, exit.spawn);
      if (fade) {
        fade.fadeTo(0, self.data.fadeTime, function () { self.busy = false; });
      } else {
        self.busy = false;
      }
    }

    if (fade) {
      fade.fadeTo(1, this.data.fadeTime, switchArea);
    } else {
      switchArea();
    }
  },

  // message = babala sa player ngayon; summary = para sa listahan sa result screen
  mistake: function (id, message, summary) {
    if (this.recorded[id]) {
      return;
    }
    this.recorded[id] = true;
    this.el.sceneEl.emit('mistake', { id: id, kind: 'rule', message: message, summary: summary });
    this.el.sceneEl.emit('show-warning', { message: message, type: 'danger' });
  }
});
