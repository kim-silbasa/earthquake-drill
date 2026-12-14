/*
  menu
  Ilagay sa isang entity sa loob ng camera (hal. 1.5 m sa harap).
  Dalawang screen:
    start   instructions at controller check. DROP o START = magpatuloy.
    select  Location Select (4 na scene). Pataas/pababa (stick, touchpad, W/S, arrows) = pumili,
            DROP o START = piliin. Ang listahan ay nasa GAME_CONFIG.menu.locations.
            Hanggang 4 na lugar ang kasya; dagdagan ang optionEls kung lalampas.

  Gamit (mula sa main.js):
    menu.showStart(), menu.showSelect(), menu.hide()
  Ipinapadala:
    'menu-select-location' sa scene ({ location: 'classroom' })

  Paalala: DROP (X / Space / Go trigger) ang "piliin" para gumana rin sa Go controller,
  na walang START button.
*/
AFRAME.registerComponent('menu', {
  schema: {
    player: { type: 'selector', default: '#rig' },
    cooldown: { type: 'number', default: 0.4 }    // segundo bago tumanggap ng pindot pagkabukas
  },

  init: function () {
    this.screen = 'hidden';
    this.selected = 0;
    this.time = 0;
    this.acceptAfter = 0;      // huwag tanggapin ang pindot bago ito (para hindi madoble)
    this.stickHeld = false;    // para isang hakbang lang bawat tulak ng stick
    this.locations = GAME_CONFIG.menu.locations;

    this.buildDisplay();

    var self = this;
    this.onConfirm = function () { self.confirm(); };
    this.onGamepadChanged = function () { self.updateControllerLine(); };
    this.el.sceneEl.addEventListener('action-drop', this.onConfirm);
    this.el.sceneEl.addEventListener('action-start', this.onConfirm);
    this.el.sceneEl.addEventListener('gamepad-changed', this.onGamepadChanged);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('action-drop', this.onConfirm);
    this.el.sceneEl.removeEventListener('action-start', this.onConfirm);
    this.el.sceneEl.removeEventListener('gamepad-changed', this.onGamepadChanged);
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
    // Buo (hindi transparent) ang panel para laging nauuna itong i-render bago ang text
    this.panelEl.setAttribute('material', { color: '#0D47A1', opacity: 1, shader: 'flat' });
    this.el.appendChild(this.panelEl);

    this.titleEl = this.makeText(0.5, 1.5, 22, '#FFFFFF');
    this.bodyEl = this.makeText(0.12, 1.45, 34, '#E3F2FD');
    // Isang linya bawat lugar (4 na scene)
    this.optionEls = [
      this.makeText(0.24, 1.45, 28, '#FFFFFF'),
      this.makeText(0.1, 1.45, 28, '#FFFFFF'),
      this.makeText(-0.04, 1.45, 28, '#FFFFFF'),
      this.makeText(-0.18, 1.45, 28, '#FFFFFF')
    ];
    this.noteEl = this.makeText(-0.36, 1.45, 34, '#FFCC80');
    this.footerEl = this.makeText(-0.53, 1.4, 36, '#BBDEFB');

    this.el.setAttribute('visible', false);
  },

  setOptionsVisible: function (visible) {
    var i;
    for (i = 0; i < this.optionEls.length; i++) {
      this.optionEls[i].setAttribute('visible', visible);
    }
  },

  open: function (screen) {
    this.screen = screen;
    this.acceptAfter = this.time + this.data.cooldown * 1000;
    this.noteEl.setAttribute('value', '');
    this.el.setAttribute('visible', true);
    this.keepOnTop();
  },

  showStart: function () {
    this.titleEl.setAttribute('value', 'PAGSASANAY SA LINDOL');
    this.bodyEl.setAttribute('value',
      'Kaliwang stick / WASD: lakad\n' +
      'X / Space: DROP (baba o tayo)\n' +
      'Hawakan ang O / E: HOLD ON\n\n' +
      'Sa laptop: i-click muna ang screen para may tunog.');
    this.bodyEl.setAttribute('visible', true);
    this.setOptionsVisible(false);
    this.footerEl.setAttribute('value', 'Pindutin ang X para magpatuloy.');
    this.open('start');
    this.updateControllerLine();   // pagkatapos ng open(), kasi binubura ng open() ang note
  },

  showSelect: function () {
    this.titleEl.setAttribute('value', 'Pumili ng lugar');
    this.bodyEl.setAttribute('visible', false);
    this.setOptionsVisible(true);
    this.selected = this.firstEnabled();
    this.renderOptions();
    this.footerEl.setAttribute('value', 'Pataas/pababa: pumili    X: simulan');
    this.open('select');
  },

  hide: function () {
    this.screen = 'hidden';
    this.el.setAttribute('visible', false);
  },

  firstEnabled: function () {
    var i;
    for (i = 0; i < this.locations.length; i++) {
      if (this.locations[i].enabled) {
        return i;
      }
    }
    return 0;
  },

  updateControllerLine: function () {
    if (this.screen !== 'start') {
      return;
    }
    var input = this.data.player && this.data.player.components['gamepad-input'];
    var id = input ? input.activeId : null;
    this.noteEl.setAttribute('value', id ?
      'Controller: ' + id.substring(0, 30) :
      'Walang controller. Pindutin ang kahit anong button.');
  },

  renderOptions: function () {
    var i, loc, label;
    for (i = 0; i < this.optionEls.length; i++) {
      loc = this.locations[i];
      if (!loc) {
        this.optionEls[i].setAttribute('value', '');
        continue;
      }
      label = loc.label + (loc.enabled ? '' : ' (Malapit na)');
      if (i === this.selected) {
        label = '> ' + label + ' <';
      }
      this.optionEls[i].setAttribute('value', label);
      this.optionEls[i].setAttribute('color',
        i === this.selected ? '#FFEB3B' : (loc.enabled ? '#FFFFFF' : '#90A4AE'));
    }
  },

  confirm: function () {
    if (this.screen === 'hidden' || this.time < this.acceptAfter) {
      return;
    }
    GameAudio.play('uiSelect');

    if (this.screen === 'start') {
      this.showSelect();
      return;
    }

    var loc = this.locations[this.selected];
    if (!loc.enabled) {
      this.noteEl.setAttribute('value', 'Malapit na ito. Classroom muna.');
      return;
    }
    this.hide();
    this.el.sceneEl.emit('menu-select-location', { location: loc.id });
  },

  // Pataas/pababa gamit ang direksyon mula sa gamepad-input (stick, touchpad, o keyboard)
  tick: function (time) {
    this.time = time;
    // Inuulit bawat frame habang nakikita (magaan lang: 9 na object)
    if (this.screen !== 'hidden') {
      this.keepOnTop();
    }
    if (this.screen !== 'select') {
      return;
    }
    var input = this.data.player && this.data.player.components['gamepad-input'];
    if (!input) {
      return;
    }
    var y = input.getMove().y;

    if (Math.abs(y) < 0.5) {
      this.stickHeld = false;
      return;
    }
    if (this.stickHeld) {
      return;
    }
    this.stickHeld = true;

    var count = Math.min(this.locations.length, this.optionEls.length);
    this.selected = (this.selected + (y > 0 ? 1 : -1) + count) % count;
    this.noteEl.setAttribute('value', '');
    this.renderOptions();
    GameAudio.play('uiSelect');
  },

  // Nasa ibabaw ng lahat. Ibinabalik ang true kapag handa na ang panel at lahat ng text.
  keepOnTop: function () {
    var panelMesh = this.panelEl.getObject3D('mesh');
    if (!panelMesh) {
      return false;
    }
    var texts = [this.titleEl, this.bodyEl, this.noteEl, this.footerEl].concat(this.optionEls);
    var i;
    // Hintayin muna na handa ang lahat ng text bago baguhin ang kahit ano,
    // para hindi mauna ang panel at matakpan ang text
    for (i = 0; i < texts.length; i++) {
      if (!texts[i].getObject3D('text')) {
        return false;
      }
    }

    panelMesh.material.depthTest = false;
    panelMesh.renderOrder = 1600;
    for (i = 0; i < texts.length; i++) {
      texts[i].object3D.traverse(function (node) {
        if (node.material) {
          node.material.depthTest = false;
          node.renderOrder = 1601;
        }
      });
    }
    return true;
  }
});
