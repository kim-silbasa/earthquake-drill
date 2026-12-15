/*
  flicker
  Ilagay sa #location-root, kasama ang location-loader.
  Pinakukurap ang mga ilaw (object sa config ng area) habang lumilindol.
  Kulay lang ng object ang nagbabago (maliwanag <-> madilim); walang bagong ilaw, kaya magaan sa Go.

  Config sa LOCATIONS[name].flicker (listahan):
    { ids: ['light-1'], phase: 'shaking', until: 8, offColor: '#5A5A5A', endColor: '#5A5A5A' }
      ids        mga object na kukurap (sabay-sabay)
      phase      kailan kukurap (yugto ng lindol)
      until      (opsyonal) titigil pagkalipas ng ilang segundo mula simula ng yugto
                 (hal. nahulog ang ilaw sa 8 s)
      offColor   kulay kapag "patay"
      endColor   (opsyonal) kulay pagkatapos tumigil; kapag wala, babalik sa orihinal na kulay

  PARA SA COMFORT AT KALIGTASAN (photosensitivity):
  - Mabagal ang kurap: hindi bababa sa ON_MIN + OFF_MIN segundo bawat ikot (mga 1.7 beses bawat
    segundo, mas mababa sa 3 na itinuturing na delikado).
  - Ang ilaw lang ang dumidilim, hindi ang buong kwarto.
  - Walang flicker kapag GAME_CONFIG.earthquake.comfortMode: true.
*/
AFRAME.registerComponent('flicker', {
  schema: {
    location: { type: 'string', default: 'classroom' }
  },

  ON_MIN: 0.4,    // segundo na nakabukas (pinakamaikli)
  ON_MAX: 1.2,    // segundo na nakabukas (pinakamahaba)
  OFF_MIN: 0.2,   // segundo na patay (pinakamaikli)
  OFF_MAX: 0.4,   // segundo na patay (pinakamahaba)

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.list = (location && location.flicker) || [];
    this.phase = 'waiting';
    this.time = this.el.sceneEl.time || 0;
    this.phaseStart = this.time;
    this.state = [];     // bawat entry: { running, isOn, nextSwitch, original }
    var i;
    for (i = 0; i < this.list.length; i++) {
      this.state.push({ running: false, done: false, isOn: true, nextSwitch: 0, original: {} });
    }
    if (GAME_CONFIG.earthquake.comfortMode) {
      console.log('[flicker] Comfort mode: no flicker.');
      this.list = [];
    }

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

  // Palitan ang kulay ng lahat ng object sa entry. color null = orihinal na kulay.
  setColor: function (entry, st, color) {
    var i, el, material;
    for (i = 0; i < entry.ids.length; i++) {
      el = document.getElementById(entry.ids[i]);
      if (!el) {
        continue;   // wala sa naka-load na area
      }
      if (st.original[entry.ids[i]] === undefined) {
        material = el.getAttribute('material');
        st.original[entry.ids[i]] = material ? material.color : '#FFFFFF';
      }
      el.setAttribute('material', 'color', color || st.original[entry.ids[i]]);
    }
  },

  randomBetween: function (min, max) {
    return min + Math.random() * (max - min);
  },

  tick: function (time) {
    this.time = time;
    var i, entry, st, elapsed, active;
    for (i = 0; i < this.list.length; i++) {
      entry = this.list[i];
      st = this.state[i];
      if (st.done) {
        continue;
      }
      elapsed = (time - this.phaseStart) / 1000;
      active = this.phase === entry.phase && (entry.until === undefined || elapsed < entry.until);

      if (active && !st.running) {
        // Simula ng kurap
        st.running = true;
        st.isOn = true;
        st.nextSwitch = time + this.randomBetween(this.OFF_MIN, this.ON_MAX) * 1000;
      } else if (!active && st.running) {
        // Tapos na: ilagay sa huling kulay, at huwag nang ulitin
        st.running = false;
        st.done = true;
        this.setColor(entry, st, entry.endColor || null);
        continue;
      }

      if (st.running && time >= st.nextSwitch) {
        st.isOn = !st.isOn;
        this.setColor(entry, st, st.isOn ? null : entry.offColor);
        st.nextSwitch = time + (st.isOn ?
          this.randomBetween(this.ON_MIN, this.ON_MAX) :
          this.randomBetween(this.OFF_MIN, this.OFF_MAX)) * 1000;
      }
    }
  }
});
