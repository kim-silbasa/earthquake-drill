/*
  warning
  Iisang reusable na Warning component para sa lahat ng lugar.
  Ilagay sa isang entity sa loob ng camera (head-locked), 1.5 hanggang 2 m sa harap,
  bahagyang nasa ibaba ng gitna ng view.

  Ang listahan ng warning ay nasa config ng lugar (LOCATIONS[name].warnings). Bawat isa:
    trigger   kailan lalabas:
                { type: 'phase', phase: 'shaking', delay: 4 }  -> 4 segundo pagkasimula ng yugto
                { type: 'time', seconds: 20 }                  -> 20 segundo pagka-START
              (Sa susunod: 'proximity' para sa lapit sa hazard. Should have pa ito.)
    message   English, maikli (1 hanggang 2 linya)
    type      'danger' (pula) o 'hint' (asul)
    modes     (opsyonal) sa aling mode lalabas, hal. ['training']. Kapag wala: sa lahat ng mode.
    audio     (opsyonal) pangalan ng tunog sa GAME_CONFIG.audio.sounds, o false para walang tunog.
              Kapag wala, ang default ng type ang gagamitin.
    onlyIf    (opsyonal) ipakita lang kung:
                'notDropped'  hindi pa naka-DROP
                'notCovered'  wala pa sa ilalim ng cover
                'notHolding'  hindi pa naka-HOLD sa cover
                'coveredNotHolding'  nasa cover na pero hindi pa naka-HOLD

  - Isa-isang ipinapakita (may pila). Nawawala pagkatapos ng GAME_CONFIG.warnings.duration.
  - Laging nakikita, kahit may pader sa harap (hindi natatakpan).
  - Nag-e-emit ng 'warning-shown' ({ message, type }) para sa scoring o log sa susunod.
  - Puwede ring magpakita ang ibang component: sceneEl.emit('show-warning', { message, type }).
    Inuuna ito sa pila (hal. "Tinamaan ka ng nahulog na ilaw!").

  TEST MODE (GAME_CONFIG.session.mode === 'test'):
  - Ang mga warning sa config na may modes na walang 'test' ay hindi lalabas.
  - Ang 'show-warning' mula sa ibang component (hazard, danger-zones, area-exits, safe-zone)
    ay HINDI ipinapakita, maliban kung may always: true. Itinatala pa rin ng scoring ang
    pagkakamali (hiwalay na 'mistake' event iyon).
*/
AFRAME.registerComponent('warning', {
  schema: {
    location: { type: 'string', default: 'classroom' },   // pangalan sa LOCATIONS
    player: { type: 'selector', default: '#rig' }
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.mode = GAME_CONFIG.session.mode;
    this.list = this.forMode((location && location.warnings) || []);
    this.fired = [];            // fired[i] = true kapag na-trigger na ang warning #i
    this.queue = [];            // mga warning na naghihintay ipakita
    this.current = null;        // ang warning na nakikita ngayon
    this.hideAt = 0;            // kailan itatago (ms)
    this.nextAllowed = 0;       // pinakamaagang oras ng susunod na warning (ms)

    this.time = this.el.sceneEl.time || 0;   // kasalukuyang oras ng scene (ms)
    this.phase = 'waiting';
    this.phaseStart = 0;        // kailan nagsimula ang yugto (ms)
    this.startTime = null;      // kailan pinindot ang START (ms)

    this.buildDisplay();

    var self = this;
    this.onPhase = function (event) { self.setPhase(event.detail.phase); };
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);

    // Warning mula sa ibang component (hal. hazard, safe-zone). Inuuna sa pila.
    this.onShowWarning = function (event) {
      if (self.mode === 'test' && !event.detail.always) {
        console.log('[warning] Hidden in test mode: ' + event.detail.message);
        return;
      }
      self.queue.unshift({
        trigger: { type: 'event' },
        message: event.detail.message,
        type: event.detail.type,
        audio: event.detail.audio
      });
    };
    this.el.sceneEl.addEventListener('show-warning', this.onShowWarning);

    // Kapag tapos na ang scenario: itigil at itago ang lahat ng warning (result screen na)
    this.stopped = false;
    this.onEnded = function () {
      self.stopped = true;
      self.queue = [];
      self.current = null;
      self.el.setAttribute('visible', false);
    };
    this.el.sceneEl.addEventListener('scenario-ended', this.onEnded);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
    this.el.sceneEl.removeEventListener('show-warning', this.onShowWarning);
    this.el.sceneEl.removeEventListener('scenario-ended', this.onEnded);
    // Burahin ang display, para walang doble kapag ginawa ulit ang component (bagong laro)
    if (this.planeEl && this.planeEl.parentNode) {
      this.planeEl.parentNode.removeChild(this.planeEl);
    }
    this.el.setAttribute('visible', false);
  },

  // Background (plane) at text. Nakatago hangga't walang warning.
  buildDisplay: function () {
    this.planeEl = document.createElement('a-plane');
    this.planeEl.setAttribute('width', 1.5);
    this.planeEl.setAttribute('height', 0.32);
    this.planeEl.setAttribute('material', { color: '#000000', opacity: 0.85, shader: 'flat' });

    this.textEl = document.createElement('a-text');
    this.textEl.setAttribute('value', '');
    this.textEl.setAttribute('align', 'center');
    this.textEl.setAttribute('baseline', 'center');
    this.textEl.setAttribute('color', '#FFFFFF');
    this.textEl.setAttribute('width', 1.4);
    this.textEl.setAttribute('wrap-count', 22);
    this.textEl.setAttribute('position', '0 0 0.01');

    this.planeEl.appendChild(this.textEl);
    this.el.appendChild(this.planeEl);
    this.el.setAttribute('visible', false);
  },

  // Ang mga warning lang na para sa kasalukuyang mode
  forMode: function (list) {
    var result = [];
    var i, w;
    for (i = 0; i < list.length; i++) {
      w = list[i];
      if (!w.modes || w.modes.indexOf(this.mode) !== -1) {
        result.push(w);
      }
    }
    if (result.length < list.length) {
      console.log('[warning] ' + this.mode + ' mode: ' + result.length + ' of ' + list.length + ' warnings active.');
    }
    return result;
  },

  setPhase: function (phase) {
    this.phase = phase;
    this.phaseStart = this.time;
    if (phase === 'calm' && this.startTime === null) {
      this.startTime = this.time;
    }
  },

  secondsSince: function (ms) {
    return (this.time - ms) / 1000;
  },

  tick: function (time) {
    this.time = time;
    if (this.stopped) {
      return;
    }
    this.checkTriggers();
    this.updateDisplay();
  },

  checkTriggers: function () {
    var i, w;
    for (i = 0; i < this.list.length; i++) {
      w = this.list[i];
      if (this.fired[i] || !this.isTriggered(w.trigger)) {
        continue;
      }
      this.fired[i] = true;
      if (this.conditionOk(w.onlyIf)) {
        this.queue.push(w);
      } else {
        console.log('[warning] Skipped (' + w.onlyIf + '): ' + w.message);
      }
    }
  },

  isTriggered: function (trigger) {
    if (trigger.type === 'phase') {
      return this.phase === trigger.phase && this.secondsSince(this.phaseStart) >= (trigger.delay || 0);
    }
    if (trigger.type === 'time') {
      return this.startTime !== null && this.secondsSince(this.startTime) >= trigger.seconds;
    }
    console.warn('[warning] Unknown trigger type: ' + trigger.type);
    return true;    // para ma-mark na "fired" at hindi na ulit-ulitin ang babala
  },

  // Tingnan ang kalagayan ng player (mula sa player-actions)
  conditionOk: function (onlyIf) {
    var actions = this.data.player && this.data.player.components['player-actions'];
    if (!onlyIf || !actions) {
      return true;
    }
    if (onlyIf === 'notDropped') { return !actions.isDropped; }
    if (onlyIf === 'notCovered') { return !actions.coverZone; }
    if (onlyIf === 'notHolding') { return !actions.isHoldingOn; }
    if (onlyIf === 'coveredNotHolding') { return !!actions.coverZone && !actions.isHoldingOn; }
    console.warn('[warning] Unknown onlyIf: ' + onlyIf);
    return true;
  },

  updateDisplay: function () {
    var settings = GAME_CONFIG.warnings;

    // Itago kapag tapos na ang oras
    if (this.current && this.time >= this.hideAt) {
      this.current = null;
      this.el.setAttribute('visible', false);
      this.nextAllowed = this.time + settings.gap * 1000;
    }

    // Ipakita ang susunod sa pila
    while (!this.current && this.queue.length > 0 && this.time >= this.nextAllowed) {
      var w = this.queue.shift();
      if (this.isStillRelevant(w)) {
        this.show(w);
      }
    }
  },

  // Habang nakapila, baka nagbago na ang sitwasyon (hal. naka-DROP na, o tapos na ang yugto)
  isStillRelevant: function (w) {
    if (w.trigger.type === 'phase' && w.trigger.phase !== this.phase) {
      return false;
    }
    return this.conditionOk(w.onlyIf);
  },

  show: function (w) {
    var settings = GAME_CONFIG.warnings;
    var type = w.type === 'danger' ? 'danger' : 'hint';

    this.current = w;
    this.hideAt = this.time + settings.duration * 1000;

    this.textEl.setAttribute('value', w.message);
    this.planeEl.setAttribute('material', 'color', settings.colors[type]);
    this.el.setAttribute('visible', true);
    this.keepOnTop();

    var sound = w.audio === false ? null : (w.audio || settings.sounds[type]);
    // Voice-over na hindi na-load (hal. wala pang file): beep na lang
    if (sound && w.audio && !GameAudio.isAvailable(sound)) {
      sound = settings.sounds[type];
    }
    if (sound) {
      GameAudio.play(sound);
    }

    console.log('[warning] (' + type + ') ' + w.message);
    this.el.emit('warning-shown', { message: w.message, type: type });
  },

  // Para hindi matakpan ng pader o mesa: huwag i-check ang lalim, at i-render sa huli
  keepOnTop: function () {
    function apply(root, order) {
      root.object3D.traverse(function (node) {
        if (node.material) {
          node.material.depthTest = false;
          node.renderOrder = order;
        }
      });
    }
    apply(this.planeEl, 1000);
    apply(this.textEl, 1001);
  }
});
