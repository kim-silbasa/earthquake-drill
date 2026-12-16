/*
  menu
  Ilagay sa isang entity sa loob ng camera (hal. 1.5 m sa harap).
  Tatlong screen:
    start   instructions at controller check. DROP o START = magpatuloy.
    select  Location Select (4 na scene). Pataas/pababa (stick, touchpad, W/S, arrows) = pumili,
            DROP o START = piliin. Ang listahan ay nasa GAME_CONFIG.menu.locations.
            Hanggang 4 na pagpipilian ang kasya; dagdagan ang optionEls kung lalampas.
    mode    pagkatapos pumili ng lugar: Training o Test (GAME_CONFIG.menu.modes).
            "Comfort mode": ON/OFF. Kapag ON, walang camera shake at walang kumukurap na ilaw
            (para sa madaling mahilo). Binabago nito ang GAME_CONFIG.earthquake.comfortMode,
            at naaalala habang bukas ang page.
            Pabalik sa Location Select: piliin ang "Back to locations" (gumagana sa lahat ng
            controller, pati Go) o pindutin ang HOLD (O / E).

  Gamit (mula sa main.js):
    menu.showStart(), menu.showSelect(), menu.hide()
  Ipinapadala:
    'menu-select-location' sa scene ({ location: 'classroom', mode: 'training' })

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
    this.options = [];         // ang listahang nakikita ngayon (mga lugar o mga mode)
    this.chosenLocation = null;   // ang napiling lugar (habang pumipili ng mode)

    this.buildDisplay();

    var self = this;
    this.onConfirm = function () { self.confirm(); };
    this.onBack = function () { self.back(); };
    this.onGamepadChanged = function () { self.updateControllerLine(); };
    this.el.sceneEl.addEventListener('action-hold-start', this.onBack);
    this.el.sceneEl.addEventListener('action-drop', this.onConfirm);
    this.el.sceneEl.addEventListener('action-start', this.onConfirm);
    this.el.sceneEl.addEventListener('gamepad-changed', this.onGamepadChanged);
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('action-hold-start', this.onBack);
    this.el.sceneEl.removeEventListener('action-drop', this.onConfirm);
    this.el.sceneEl.removeEventListener('action-start', this.onConfirm);
    this.el.sceneEl.removeEventListener('gamepad-changed', this.onGamepadChanged);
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
    this.panelEl.setAttribute('height', 1.5);
    // Buo (hindi transparent) ang panel para laging nauuna itong i-render bago ang text
    this.panelEl.setAttribute('material', { color: '#0D47A1', opacity: 1, shader: 'flat' });
    this.el.appendChild(this.panelEl);

    // Mula itaas pababa (ang panel ay mula y 0.75 hanggang -0.75):
    //   title (isang linya) -> guhit -> body o mga option -> note -> footer
    this.titleEl = this.makeText(0.62, 1.5, 28, '#FFFFFF');

    // Manipis na guhit sa ilalim ng title
    this.dividerEl = document.createElement('a-plane');
    this.dividerEl.setAttribute('width', 1.3);
    this.dividerEl.setAttribute('height', 0.008);
    this.dividerEl.setAttribute('material', { color: '#64B5F6', shader: 'flat' });
    this.dividerEl.setAttribute('position', { x: 0, y: 0.53, z: 0.005 });
    this.panelEl.appendChild(this.dividerEl);

    // Body: nagsisimula sa ilalim ng guhit at bumababa (hindi na tatakpan ng title)
    this.bodyEl = this.makeText(0.46, 1.4, 36, '#E3F2FD', 'top');
    // Isang linya bawat lugar (4 na scene), maluwag ang pagitan
    this.optionEls = [
      this.makeText(0.36, 1.45, 28, '#FFFFFF'),
      this.makeText(0.2, 1.45, 28, '#FFFFFF'),
      this.makeText(0.04, 1.45, 28, '#FFFFFF'),
      this.makeText(-0.12, 1.45, 28, '#FFFFFF')
    ];
    this.noteEl = this.makeText(-0.45, 1.45, 34, '#FFCC80');
    this.footerEl = this.makeText(-0.63, 1.4, 36, '#BBDEFB');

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
    this.titleEl.setAttribute('value', 'EARTHQUAKE DRILL TRAINING');
    this.bodyEl.setAttribute('value', this.startBodyText());
    this.bodyEl.setAttribute('visible', true);
    this.setOptionsVisible(false);
    this.footerEl.setAttribute('value', 'Press X to continue.');
    this.open('start');
    this.updateControllerLine();   // pagkatapos ng open(), kasi binubura ng open() ang note
  },

  showSelect: function () {
    this.showOptions('select', 'Choose a location', GAME_CONFIG.menu.locations, 'Up/down: choose    X: next');
    this.selected = this.firstEnabled();
    // Pagbalik mula sa mode screen: naka-select pa rin ang dating napiling lugar
    var i;
    for (i = 0; i < this.options.length; i++) {
      if (this.options[i].id === this.chosenLocation) {
        this.selected = i;
      }
    }
    this.renderOptions();
  },

  showMode: function () {
    // Mga mode, tapos Comfort mode, tapos "Back" sa dulo (4 na linya ang kasya)
    var options = GAME_CONFIG.menu.modes.concat([
      { id: 'comfort', label: this.comfortLabel(), enabled: true },
      { id: 'back', label: 'Back to locations', enabled: true }
    ]);
    this.showOptions('mode', 'Choose a mode', options, 'X: choose    O: back');
    // Simulan sa huling ginamit na mode
    var i;
    for (i = 0; i < this.options.length; i++) {
      if (this.options[i].id === GAME_CONFIG.session.mode) {
        this.selected = i;
      }
    }
    this.renderOptions();
  },

  // Screen na may listahan ng pagpipilian (lugar o mode)
  showOptions: function (screen, title, options, footer) {
    this.titleEl.setAttribute('value', title);
    this.bodyEl.setAttribute('visible', false);
    this.setOptionsVisible(true);
    this.options = options;
    this.selected = 0;
    this.footerEl.setAttribute('value', footer);
    this.open(screen);
  },

  hide: function () {
    this.screen = 'hidden';
    this.el.setAttribute('visible', false);
  },

  firstEnabled: function () {
    var i;
    for (i = 0; i < this.options.length; i++) {
      if (this.options[i].enabled) {
        return i;
      }
    }
    return 0;
  },

  // Ang controls sa Start screen. Kapag VR controller (Quest/emulator) ang gamit,
  // ipakita ang mga button nito; kung hindi, ang PS4 at keyboard.
  startBodyText: function () {
    var input = this.data.player && this.data.player.components['gamepad-input'];
    var usingVr = input && input.activeId === 'VR controller';
    var controls = usingVr ?
      'Thumbstick: walk\n' +
      'Trigger / A / X: DROP (down or up)\n' +
      'Hold grip: HOLD ON\n' +
      'Hold B / Y: quit to menu\n\n' :
      'Left stick / WASD: walk\n' +
      'X / Space: DROP (down or up)\n' +
      'Hold O / E: HOLD ON\n' +
      'Hold Options / Enter: quit to menu\n\n' +
      'On laptop: click the screen first for sound.\n\n';
    return controls + 'Participant: ' + GAME_CONFIG.session.userId;
  },

  updateControllerLine: function () {
    if (this.screen !== 'start') {
      return;
    }
    var input = this.data.player && this.data.player.components['gamepad-input'];
    var id = input ? input.activeId : null;
    // Palitan din ang listahan ng controls kung VR controller na ang gamit
    this.bodyEl.setAttribute('value', this.startBodyText());
    this.noteEl.setAttribute('value', id ?
      'Controller: ' + id.substring(0, 30) :
      'No controller. Press any button.');
  },

  renderOptions: function () {
    var i, loc, label;
    for (i = 0; i < this.optionEls.length; i++) {
      loc = this.options[i];
      if (!loc) {
        this.optionEls[i].setAttribute('value', '');
        continue;
      }
      label = loc.label + (loc.enabled ? '' : ' (Coming soon)');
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

    var option = this.options[this.selected];
    if (!option.enabled) {
      this.noteEl.setAttribute('value', 'Coming soon. Choose another location.');
      return;
    }

    if (this.screen === 'select') {
      // Napili ang lugar; susunod ang mode
      this.chosenLocation = option.id;
      this.showMode();
      return;
    }

    // screen === 'mode'
    if (option.id === 'back') {
      this.showSelect();
      return;
    }
    if (option.id === 'comfort') {
      this.toggleComfort(option);
      return;
    }
    this.hide();
    this.el.sceneEl.emit('menu-select-location', { location: this.chosenLocation, mode: option.id });
  },

  comfortLabel: function () {
    return 'Comfort mode: ' + (GAME_CONFIG.earthquake.comfortMode ? 'ON' : 'OFF');
  },

  // Buksan o patayin ang Comfort mode. Mananatili sa mode screen.
  toggleComfort: function (option) {
    var settings = GAME_CONFIG.earthquake;
    settings.comfortMode = !settings.comfortMode;
    option.label = this.comfortLabel();
    this.renderOptions();
    this.noteEl.setAttribute('value', settings.comfortMode ?
      'No camera shake or light flicker.' :
      'Camera shake and flicker are on.');
    console.log('[menu] Comfort mode: ' + (settings.comfortMode ? 'ON' : 'OFF'));
  },

  // HOLD (O / E): bumalik sa Location Select mula sa mode screen
  back: function () {
    if (this.screen !== 'mode' || this.time < this.acceptAfter) {
      return;
    }
    GameAudio.play('uiSelect');
    this.showSelect();
  },

  // Pataas/pababa gamit ang direksyon mula sa gamepad-input (stick, touchpad, o keyboard)
  tick: function (time) {
    this.time = time;
    // Inuulit bawat frame habang nakikita (magaan lang: 9 na object)
    if (this.screen !== 'hidden') {
      this.keepOnTop();
    }
    if (this.screen !== 'select' && this.screen !== 'mode') {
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

    var count = Math.min(this.options.length, this.optionEls.length);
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
    var dividerMesh = this.dividerEl.getObject3D('mesh');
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
    if (dividerMesh) {
      dividerMesh.material.depthTest = false;
      dividerMesh.renderOrder = 1601;
    }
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
