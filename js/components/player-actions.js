/*
  player-actions
  Ilagay sa player rig, kasama ang gamepad-input at gamepad-move.
  Dito ang Drop, Cover, Hold On ng player.

  - DROP (X / Space / Go trigger): baba o tayo (toggle). Unti-unting bumababa ang view.
    Hindi makakatayo habang nasa ilalim ng mesa o habang naka-HOLD.
  - COVER: naka-DROP ka at nasa loob ng isang "cover zone" (nasa config ng lugar).
  - HOLD ON (hawak ang Circle / E / Go touchpad): bilang lang kapag naka-DROP at nasa cover.
    Habang naka-HOLD, hindi gumagalaw ang player.

  Itinatala ang lahat sa this.report para sa scoring (M7). Ipinapadala ito bilang
  'player-report' event pagkatapos ng lindol, at nilo-log sa console.

  TODO: i-verify sa PHIVOLCS/NDRRMC ang eksaktong hakbang. Sa mga drill ng PHIVOLCS,
  "Duck, Cover, and Hold" ang karaniwang tawag. Ang "Drop" ay galing sa PLAN.md.
*/
AFRAME.registerComponent('player-actions', {
  schema: {
    location: { type: 'string', default: 'classroom' }   // pangalan sa LOCATIONS
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.coverZones = (location && location.coverZones) || [];

    this.frozen = false;        // true kapag tapos na ang scenario (result screen)
    this.isDropped = false;     // naka-DROP ba
    this.holdPressed = false;   // hawak ba ang HOLD button
    this.isHoldingOn = false;   // HOLD + naka-DROP + nasa cover
    this.coverZone = null;      // ang cover zone na kinaroroonan (o null)
    this.state = '';            // text ng kalagayan para sa debug panel

    this.phase = 'waiting';     // yugto ng lindol
    this.time = this.el.sceneEl.time || 0;   // oras ng huling frame (ms)
    this.quakeStart = null;     // kailan nagsimula ang lindol (ms)
    this.crouchY = 0;           // kasalukuyang baba ng rig (0 = nakatayo)

    this.report = {
      dropTime: null,                 // segundo mula simula ng lindol hanggang unang DROP
      coverTime: null,                // segundo hanggang unang pagpasok sa cover
      coverZoneId: null,
      coverSafe: null,                // true kung ligtas ang cover zone
      holdTime: null,                 // segundo hanggang unang HOLD sa ilalim ng cover
      holdSecondsUnderCover: 0,       // kabuuang segundo na naka-HOLD sa cover habang lumilindol
      heldUntilEnd: false,            // naka-HOLD pa rin ba nang matapos ang lindol
      releasedHoldDuringQuake: false, // binitawan ba ang HOLD habang lumilindol pa
      stoodUpDuringQuake: false,      // tumayo ba habang lumilindol pa
      log: []                         // lahat ng ginawa: { t, phase, action }
    };

    var self = this;
    this.onDrop = function () { self.toggleDrop(); };
    this.onHoldStart = function () { self.holdPressed = true; };
    this.onHoldEnd = function () { self.holdPressed = false; };
    this.onPhase = function (event) { self.setPhase(event.detail.phase); };
    this.onEnded = function () { self.frozen = true; };

    this.el.addEventListener('action-drop', this.onDrop);
    this.el.addEventListener('action-hold-start', this.onHoldStart);
    this.el.addEventListener('action-hold-end', this.onHoldEnd);
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);
    this.el.sceneEl.addEventListener('scenario-ended', this.onEnded);
  },

  remove: function () {
    this.el.removeEventListener('action-drop', this.onDrop);
    this.el.removeEventListener('action-hold-start', this.onHoldStart);
    this.el.removeEventListener('action-hold-end', this.onHoldEnd);
    this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
    this.el.sceneEl.removeEventListener('scenario-ended', this.onEnded);
  },

  // Segundo mula simula ng lindol (null kung hindi pa lumilindol)
  quakeSeconds: function () {
    if (this.quakeStart === null) {
      return null;
    }
    return Math.round((this.time - this.quakeStart) / 100) / 10;   // 1 decimal
  },

  addLog: function (action) {
    var entry = { t: this.quakeSeconds(), phase: this.phase, action: action };
    this.report.log.push(entry);
    console.log('[player-actions] ' + action + ' (yugto: ' + entry.phase + ', t: ' + entry.t + ')');
  },

  toggleDrop: function () {
    if (this.frozen) {
      return;
    }
    if (!this.isDropped) {
      this.isDropped = true;
      this.addLog('drop');
      if (this.phase === 'shaking' && this.report.dropTime === null) {
        this.report.dropTime = this.quakeSeconds();
      }
      return;
    }

    // Gustong tumayo
    if (this.isHoldingOn) {
      this.addLog('stand-blocked (naka-HOLD)');
      return;
    }
    var move = this.el.components['gamepad-move'];
    var pos = this.el.object3D.position;
    if (move && move.isUnderCrouchOnly(pos.x, pos.z)) {
      this.addLog('stand-blocked (nasa ilalim ng mesa)');
      return;
    }
    this.isDropped = false;
    this.addLog('stand');
    if (this.phase === 'shaking') {
      this.report.stoodUpDuringQuake = true;
    }
  },

  setPhase: function (phase) {
    this.phase = phase;
    if (phase === 'shaking') {
      this.quakeStart = this.time;
    }
    if (phase === 'after') {
      this.report.heldUntilEnd = this.isHoldingOn;
      this.addLog('quake-end');
      console.log('[player-actions] Report:', JSON.stringify(this.report, null, 2));
      this.el.emit('player-report', { report: this.report });
    }
  },

  findCoverZone: function (x, z) {
    var root = document.querySelector('[location-loader]');
    var loader = root && root.components['location-loader'];
    var currentArea = loader ? loader.currentArea : null;
    var i, zone;
    for (i = 0; i < this.coverZones.length; i++) {
      zone = this.coverZones[i];
      if (zone.area && zone.area !== currentArea) {
        continue;    // ibang area (hal. nasa quadrangle na ang player)
      }
      if (x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ) {
        return zone;
      }
    }
    return null;
  },

  // Ginagamit ng gamepad-move: 0 kapag naka-HOLD o tapos na, mas mabagal kapag naka-DROP
  getSpeedFactor: function () {
    if (this.frozen || this.isHoldingOn) {
      return 0;
    }
    if (this.isDropped) {
      return GAME_CONFIG.player.crouchSpeedFactor;
    }
    return 1;
  },

  tick: function (time, timeDelta) {
    this.time = time;
    if (!timeDelta) {
      return;
    }
    var pos = this.el.object3D.position;
    var shaking = this.phase === 'shaking';
    var wasHoldingOn = this.isHoldingOn;

    // Cover at Hold
    this.coverZone = this.isDropped ? this.findCoverZone(pos.x, pos.z) : null;
    this.isHoldingOn = this.holdPressed && this.coverZone !== null;

    if (this.isHoldingOn && !wasHoldingOn) {
      this.addLog('hold-on (' + this.coverZone.id + ')');
    }
    if (!this.isHoldingOn && wasHoldingOn) {
      this.addLog('hold-release');
      if (shaking) {
        this.report.releasedHoldDuringQuake = true;
      }
    }

    // Itala habang lumilindol
    if (shaking) {
      if (this.coverZone && this.report.coverTime === null) {
        this.report.coverTime = this.quakeSeconds();
        this.report.coverZoneId = this.coverZone.id;
        this.report.coverSafe = !!this.coverZone.safe;
        this.addLog('cover (' + this.coverZone.id + ')');
      }
      if (this.isHoldingOn) {
        if (this.report.holdTime === null) {
          this.report.holdTime = this.quakeSeconds();
        }
        this.report.holdSecondsUnderCover += timeDelta / 1000;
      }
    }

    this.updateCrouch(timeDelta);
    this.updateState();
  },

  // Unti-unting pagbaba o pagtayo ng view (ibinababa ang buong rig)
  updateCrouch: function (timeDelta) {
    var settings = GAME_CONFIG.player;
    var target = this.isDropped ? -settings.crouchDepth : 0;
    var step = (settings.crouchDepth / settings.crouchTime) * (timeDelta / 1000);

    if (this.crouchY < target) {
      this.crouchY = Math.min(this.crouchY + step, target);
    } else if (this.crouchY > target) {
      this.crouchY = Math.max(this.crouchY - step, target);
    }
    this.el.object3D.position.y = this.crouchY;
  },

  updateState: function () {
    var state;
    if (this.isHoldingOn) {
      state = 'HOLD: nakahawak sa ilalim ng mesa';
    } else if (this.coverZone) {
      state = 'Nasa ilalim ng mesa';
    } else if (this.isDropped) {
      state = 'Naka-DROP';
    } else {
      state = 'Nakatayo';
    }
    if (state !== this.state) {
      this.state = state;
      this.el.emit('player-state', { state: state });
    }
  }
});
