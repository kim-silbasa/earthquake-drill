/*
  result-screen
  Ilagay sa isang entity sa loob ng camera (hal. 1.5 m sa harap).
  Nakatago hanggang dumating ang 'scenario-ended' (mula sa scoring).

  Ipinapakita: kung nakarating sa Safe Zone, score, oras, hanggang 3 pagkakamali, isang tip, feedback, mode,
  at kung na-save sa database (setSaveStatus, tinatawag ng main.js).
  DROP o START (X / Space / Enter / Options / Go trigger): ulitin ang parehong lugar at mode.
  HOLD (O / E / Go touchpad press): pumili ng ibang lugar.
  Nagpapadala ng 'result-continue' ({ retry: true o false }) sa scene; ang main.js ang
  bahala (walang reload, kaya hindi lalabas sa VR mode).
*/
AFRAME.registerComponent('result-screen', {
  schema: {
    maxMistakes: { type: 'int', default: 3 },   // ilang pagkakamali ang ipapakita (para mabasa sa Go)
    cooldown: { type: 'number', default: 1.5 }  // segundo bago tumanggap ng pindot (para mabasa muna)
  },

  init: function () {
    this.shown = false;
    this.shownAt = 0;
    this.buildDisplay();

    var self = this;
    this.onEnded = function (event) {
      var record = event.detail.record;
      self.show(event.detail.result, record ? record.mode : GAME_CONFIG.session.mode);
    };
    this.onRetry = function () { self.finish(true); };
    this.onChooseLocation = function () { self.finish(false); };
    this.el.sceneEl.addEventListener('scenario-ended', this.onEnded);
    this.el.sceneEl.addEventListener('action-start', this.onRetry);
    this.el.sceneEl.addEventListener('action-drop', this.onRetry);
    this.el.sceneEl.addEventListener('action-hold-start', this.onChooseLocation);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('scenario-ended', this.onEnded);
    this.el.sceneEl.removeEventListener('action-start', this.onRetry);
    this.el.sceneEl.removeEventListener('action-drop', this.onRetry);
    this.el.sceneEl.removeEventListener('action-hold-start', this.onChooseLocation);
  },

  // retry: true = ulitin ang parehong lugar at mode, false = pumili ng ibang lugar
  finish: function (retry) {
    if (this.shown && Date.now() - this.shownAt >= this.data.cooldown * 1000) {
      this.hide();
      this.el.sceneEl.emit('result-continue', { retry: retry });
    }
  },

  hide: function () {
    this.shown = false;
    this.el.setAttribute('visible', false);
  },

  // baseline 'top' = nagsisimula ang text sa y at bumababa (para sa mahahabang text)
  makeText: function (y, width, wrapCount, color, baseline) {
    var el = document.createElement('a-text');
    el.setAttribute('align', 'center');
    el.setAttribute('baseline', baseline || 'center');
    el.setAttribute('color', color);
    el.setAttribute('width', width);
    el.setAttribute('wrap-count', wrapCount);
    el.setAttribute('position', { x: 0, y: y, z: 0.01 });
    el.setAttribute('value', '');
    this.panelEl.appendChild(el);
    return el;
  },

  buildDisplay: function () {
    this.panelEl = document.createElement('a-plane');
    this.panelEl.setAttribute('width', 1.6);
    this.panelEl.setAttribute('height', 1.6);
    // Buo (hindi transparent) ang panel para laging nauuna itong i-render bago ang text
    this.panelEl.setAttribute('material', { color: '#102027', opacity: 1, shader: 'flat' });
    this.el.appendChild(this.panelEl);

    // Mula itaas pababa (ang panel ay mula y 0.8 hanggang -0.8)
    this.titleEl = this.makeText(0.63, 1.5, 28, '#FFFFFF');
    this.scoreEl = this.makeText(0.47, 1.5, 24, '#FFEB3B');                 // isang linya
    this.mistakesEl = this.makeText(0.36, 1.45, 40, '#FFCDD2', 'top');      // pababa mula 0.36
    this.tipEl = this.makeText(-0.25, 1.45, 34, '#FFF59D');                 // isang tip
    this.feedbackEl = this.makeText(-0.42, 1.45, 34, '#B3E5FC');
    this.modeEl = this.makeText(-0.54, 1.4, 40, '#90A4AE');                // hal. "Mode: Test"
    this.saveEl = this.makeText(-0.62, 1.4, 40, '#90A4AE');                // "Result saved." at iba pa
    this.restartEl = this.makeText(-0.72, 1.4, 40, '#B0BEC5');

    this.el.setAttribute('visible', false);
  },

  formatTime: function (seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  },

  show: function (result, mode) {
    this.shown = true;
    this.shownAt = Date.now();

    this.titleEl.setAttribute('value', result.reached ?
      'You reached the safe area!' :
      'You did not reach the safe area.');
    this.titleEl.setAttribute('color', result.reached ? '#A5D6A7' : '#EF9A9A');

    this.scoreEl.setAttribute('value',
      'Score: ' + result.score + ' / ' + result.maxScore +
      '     Time: ' + this.formatTime(result.timeSeconds));

    this.mistakesEl.setAttribute('value', this.formatMistakes(result.mistakes));
    this.tipEl.setAttribute('value', result.tip || '');
    this.feedbackEl.setAttribute('value', result.feedback);
    this.modeEl.setAttribute('value', 'Mode: ' + (mode === 'test' ? 'Test' : 'Training'));
    this.restartEl.setAttribute('value', this.usingVrController() ?
      'Trigger: retry    Grip: choose location' :
      'X: try again    O: choose location');

    this.el.setAttribute('visible', true);
    this.keepOnTop();
  },

  // true kung VR controller (Quest/emulator) ang gamit, para tama ang pangalan ng button
  usingVrController: function () {
    var rig = document.getElementById('rig');
    var input = rig && rig.components && rig.components['gamepad-input'];
    return !!(input && input.activeId === 'VR controller');
  },

  // Kalagayan ng pag-save (mula sa main.js at js/database.js)
  setSaveStatus: function (status) {
    var TEXT = {
      saving: ['Saving result...', '#90A4AE'],
      saved: ['Result saved.', '#A5D6A7'],
      failed: ['NOT saved! Please write down the score.', '#FF8A80'],
      debug: ['Not saved (debug mode).', '#90A4AE'],
      off: ['Saving is off.', '#90A4AE']
    };
    var t = TEXT[status] || TEXT.off;
    this.saveEl.setAttribute('value', t[0]);
    this.saveEl.setAttribute('color', t[1]);
  },

  // Inuulit bawat frame habang nakikita, para siguradong nasa ibabaw ang text
  // kahit palitan ng A-Frame ang mesh o material nito (magaan lang: 6 na object)
  tick: function () {
    if (this.shown) {
      this.keepOnTop();
    }
  },

  formatMistakes: function (mistakes) {
    if (mistakes.length === 0) {
      return 'No mistakes. Great job!';
    }
    var lines = ['Mistakes:'];
    var i;
    for (i = 0; i < mistakes.length && i < this.data.maxMistakes; i++) {
      lines.push('- ' + mistakes[i]);
    }
    if (mistakes.length > this.data.maxMistakes) {
      lines.push('(+' + (mistakes.length - this.data.maxMistakes) + ' more)');
    }
    return lines.join('\n');
  },

  // Nasa ibabaw ng lahat (pati warning at debug panel)
  keepOnTop: function () {
    // Ang panel lang (hindi kasama ang mga text sa loob nito)
    var panelMesh = this.panelEl.getObject3D('mesh');
    if (panelMesh) {
      panelMesh.material.depthTest = false;
      panelMesh.renderOrder = 1500;
    }
    var texts = [this.titleEl, this.scoreEl, this.mistakesEl, this.tipEl, this.feedbackEl, this.modeEl, this.saveEl, this.restartEl];
    var i;
    for (i = 0; i < texts.length; i++) {
      texts[i].object3D.traverse(function (node) {
        if (node.material) {
          node.material.depthTest = false;
          node.renderOrder = 1501;
        }
      });
    }
  }
});
