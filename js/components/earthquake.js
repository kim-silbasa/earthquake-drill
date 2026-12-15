/*
  earthquake
  Ilagay sa #location-root, kasama ang location-loader (parehong pangalan ng lugar).
  Ang "engine" ng lindol. Pareho ito sa lahat ng lugar; ang tagal at mga tunog ay
  galing sa config ng lugar (LOCATIONS[name].earthquake).

  Mga yugto (phase):
    waiting  -> naghihintay ng START (kapag startOnLoad: false lang)
    calm     -> normal na eksena (agad pagka-load, kapag startOnLoad: true)
    shaking  -> lumilindol: ramp up, peak, ramp down
    after    -> tapos na ang lindol

  Ibinibigay sa iba:
    this.phase       kasalukuyang yugto
    this.intensity   lakas ng yanig ngayon, 0 hanggang 1
    'quake-phase'    event sa scene kapag nagbago ang yugto ({ phase: '...' })
*/
AFRAME.registerComponent('earthquake', {
  schema: {
    location: { type: 'string', default: 'classroom' },   // pangalan sa LOCATIONS
    startOnLoad: { type: 'boolean', default: true }       // true = magsisimula agad ang normal na eksena
  },

  init: function () {
    var locationName = this.data.location;
    var location = LOCATIONS[locationName];

    this.settings = location ? location.earthquake : null;
    this.phase = 'waiting';
    this.intensity = 0;
    // Oras ng huling frame (ms). Kunin ang kasalukuyang oras ng scene, kasi puwedeng
    // gawin ang component na ito sa gitna ng laro (bagong lugar mula sa menu).
    this.time = this.el.sceneEl.time || 0;
    this.phaseStart = 0;    // kailan nagsimula ang yugto (ms)

    if (!this.settings) {
      console.error('[earthquake] No "earthquake" in the config of ' + locationName);
      return;
    }

    var self = this;
    this.onStart = function () {
      if (self.phase === 'waiting') {
        self.setPhase('calm');
      }
    };
    this.el.sceneEl.addEventListener('action-start', this.onStart);

    if (this.data.startOnLoad) {
      this.setPhase('calm');
    }
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('action-start', this.onStart);
  },

  getCalmDuration: function () {
    var debugValue = GAME_CONFIG.debug.calmDuration;
    // Gagamitin lang ang debug na haba kapag naka-on ang debug mode
    if (GAME_CONFIG.debug.enabled && debugValue !== null && debugValue !== undefined) {
      return debugValue;
    }
    return this.settings.calmDuration;
  },

  setPhase: function (phase) {
    var sounds = this.settings.sounds;

    this.phase = phase;
    this.phaseStart = this.time;
    console.log('[earthquake] Phase: ' + phase);

    if (phase === 'calm') {
      GameAudio.play(sounds.calm);
    } else if (phase === 'shaking') {
      GameAudio.stop(sounds.calm);
      GameAudio.play(sounds.start);
      GameAudio.setVolume(sounds.loop, 0);
      GameAudio.play(sounds.loop);
    } else if (phase === 'after') {
      GameAudio.stop(sounds.loop);
    }

    this.el.sceneEl.emit('quake-phase', { phase: phase });
  },

  tick: function (time) {
    this.time = time;
    if (!this.settings) {
      return;
    }

    var elapsed = (time - this.phaseStart) / 1000;   // segundo mula simula ng yugto

    if (this.phase === 'calm' && elapsed >= this.getCalmDuration()) {
      this.setPhase('shaking');
      return;
    }

    if (this.phase === 'shaking') {
      var s = this.settings;
      if (elapsed >= s.rampUp + s.peakDuration + s.rampDown) {
        this.intensity = 0;
        this.setPhase('after');
        return;
      }
      this.intensity = this.computeIntensity(elapsed);
      GameAudio.setVolume(s.sounds.loop, this.intensity);
    }
  },

  // Lakas ng yanig (0 hanggang 1) ayon sa segundo mula simula ng lindol
  computeIntensity: function (t) {
    var s = this.settings;
    if (t < s.rampUp) {
      return t / s.rampUp;                                       // ramp up
    }
    if (t < s.rampUp + s.peakDuration) {
      return 1;                                                  // peak
    }
    return 1 - (t - s.rampUp - s.peakDuration) / s.rampDown;     // ramp down
  }
});
