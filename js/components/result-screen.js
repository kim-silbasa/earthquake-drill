/*
  result-screen
  Ilagay sa isang entity sa loob ng camera (hal. 1.5 m sa harap).
  Nakatago hanggang dumating ang 'scenario-ended' (mula sa scoring).

  Ipinapakita: kung nakarating sa Safe Zone, score, oras, hanggang 3 pagkakamali, feedback.
  DROP o START (X / Space / Enter / Options / Go trigger): magpatuloy.
  Nagpapadala ng 'result-continue' sa scene; ang main.js ang babalik sa Location Select
  (walang reload, kaya hindi lalabas sa VR mode).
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
    this.onEnded = function (event) { self.show(event.detail.result); };
    this.onContinue = function () {
      if (self.shown && Date.now() - self.shownAt >= self.data.cooldown * 1000) {
        self.hide();
        self.el.sceneEl.emit('result-continue');
      }
    };
    this.el.sceneEl.addEventListener('scenario-ended', this.onEnded);
    this.el.sceneEl.addEventListener('action-start', this.onContinue);
    this.el.sceneEl.addEventListener('action-drop', this.onContinue);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('scenario-ended', this.onEnded);
    this.el.sceneEl.removeEventListener('action-start', this.onContinue);
    this.el.sceneEl.removeEventListener('action-drop', this.onContinue);
  },

  hide: function () {
    this.shown = false;
    this.el.setAttribute('visible', false);
  },

  makeText: function (y, width, wrapCount, color) {
    var el = document.createElement('a-text');
    el.setAttribute('align', 'center');
    el.setAttribute('baseline', 'center');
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
    this.panelEl.setAttribute('height', 1.3);
    this.panelEl.setAttribute('material', { color: '#102027', opacity: 0.95, shader: 'flat' });
    this.el.appendChild(this.panelEl);

    this.titleEl = this.makeText(0.5, 1.5, 26, '#FFFFFF');
    this.scoreEl = this.makeText(0.27, 1.5, 16, '#FFEB3B');
    this.mistakesEl = this.makeText(-0.08, 1.45, 34, '#FFCDD2');
    this.feedbackEl = this.makeText(-0.4, 1.45, 30, '#B3E5FC');
    this.restartEl = this.makeText(-0.56, 1.3, 36, '#B0BEC5');

    this.el.setAttribute('visible', false);
  },

  formatTime: function (seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  },

  show: function (result) {
    this.shown = true;
    this.shownAt = Date.now();

    this.titleEl.setAttribute('value', result.reached ?
      'Nakarating ka sa ligtas na lugar!' :
      'Hindi ka pa nakarating sa ligtas na lugar.');
    this.titleEl.setAttribute('color', result.reached ? '#A5D6A7' : '#EF9A9A');

    this.scoreEl.setAttribute('value',
      'Score: ' + result.score + ' / ' + result.maxScore +
      '\nOras: ' + this.formatTime(result.timeSeconds));

    this.mistakesEl.setAttribute('value', this.formatMistakes(result.mistakes));
    this.feedbackEl.setAttribute('value', result.feedback);
    this.restartEl.setAttribute('value', 'Pindutin ang X para bumalik sa pagpili ng lugar.');

    this.el.setAttribute('visible', true);
    this.keepOnTop();
  },

  formatMistakes: function (mistakes) {
    if (mistakes.length === 0) {
      return 'Walang pagkakamali. Mahusay!';
    }
    var lines = ['Mga pagkakamali:'];
    var i;
    for (i = 0; i < mistakes.length && i < this.data.maxMistakes; i++) {
      lines.push('- ' + mistakes[i]);
    }
    if (mistakes.length > this.data.maxMistakes) {
      lines.push('(+' + (mistakes.length - this.data.maxMistakes) + ' pa)');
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
    var texts = [this.titleEl, this.scoreEl, this.mistakesEl, this.feedbackEl, this.restartEl];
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
