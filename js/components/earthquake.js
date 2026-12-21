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

  AFTERSHOCK (opsyonal, earthquake.aftershock sa config ng lugar):
    { enabled, at, rampUp, peakDuration, rampDown, intensity, message, dropWithin }
    - Nangyayari sa loob ng 'after' na yugto (HINDI bagong yugto, para hindi masira ang
      Safe Zone, NPC, warning, at scoring na umaasa sa mga yugto).
    - at = segundo pagkatapos ng lindol. intensity = lakas kumpara sa lindol (0.5 = kalahati).
    - 'aftershock' event sa scene: { state: 'start' } at { state: 'end' }.
    - Hindi na mangyayari kapag nakarating na sa Safe Zone; tumitigil agad kapag tapos na ang laro.
    - Ang pag-check kung nag-DROP ang player ay nasa js/components/aftershock-check.js.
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

    // Aftershock: 'none' (hindi pa), 'running' (yumayanig), 'done' (tapos o kinansela)
    this.aftershock = this.settings.aftershock;
    this.aftershockState = this.aftershock && this.aftershock.enabled !== false ? 'none' : 'done';
    this.aftershockStart = 0;

    var self = this;
    this.onStart = function () {
      if (self.phase === 'waiting') {
        self.setPhase('calm');
      }
    };
    // Nakarating na sa Safe Zone: wala nang aftershock (malapit nang matapos ang laro)
    this.onReached = function () {
      if (self.aftershockState === 'none') {
        self.aftershockState = 'done';
      }
    };
    // Tapos na ang laro: itigil agad ang aftershock (para hindi yumanig ang result screen)
    this.onEnded = function () {
      if (self.aftershockState === 'running') {
        self.endAftershock();
      }
      self.aftershockState = 'done';
    };
    this.el.sceneEl.addEventListener('action-start', this.onStart);
    this.el.sceneEl.addEventListener('safe-zone-reached', this.onReached);
    this.el.sceneEl.addEventListener('scenario-ended', this.onEnded);

    if (this.data.startOnLoad) {
      this.setPhase('calm');
    }
  },

  remove: function () {
    this.el.sceneEl.removeEventListener('action-start', this.onStart);
    this.el.sceneEl.removeEventListener('safe-zone-reached', this.onReached);
    this.el.sceneEl.removeEventListener('scenario-ended', this.onEnded);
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
      this.intensity = this.computeIntensity(elapsed, s);
      GameAudio.setVolume(s.sounds.loop, this.intensity);
      return;
    }

    if (this.phase === 'after' && this.aftershockState !== 'done') {
      this.updateAftershock(time, elapsed);
    }
  },

  updateAftershock: function (time, elapsedAfter) {
    var a = this.aftershock;
    var sounds = this.settings.sounds;

    if (this.aftershockState === 'none') {
      if (elapsedAfter < a.at) {
        return;
      }
      // Simula ng aftershock
      this.aftershockState = 'running';
      this.aftershockStart = time;
      console.log('[earthquake] Aftershock!');
      GameAudio.setVolume(sounds.loop, 0);
      GameAudio.play(sounds.loop);
      this.el.sceneEl.emit('aftershock', { state: 'start' });
      if (a.message) {
        // always: lalabas din sa Test mode (gaya ng unang alert ng lindol)
        // audio: opsyonal na voice-over (hal. 'voAftershock'); beep kapag wala
        this.el.sceneEl.emit('show-warning', { message: a.message, type: 'danger', always: true, audio: a.audio });
      }
    }

    var t = (time - this.aftershockStart) / 1000;
    if (t >= a.rampUp + a.peakDuration + a.rampDown) {
      this.endAftershock();
      return;
    }
    this.intensity = a.intensity * this.computeIntensity(t, a);
    GameAudio.setVolume(sounds.loop, this.intensity);
  },

  endAftershock: function () {
    this.aftershockState = 'done';
    this.intensity = 0;
    GameAudio.stop(this.settings.sounds.loop);
    console.log('[earthquake] Aftershock is over.');
    this.el.sceneEl.emit('aftershock', { state: 'end' });
  },

  // Lakas ng yanig (0 hanggang 1) ayon sa segundo mula simula ng yanig.
  // s = { rampUp, peakDuration, rampDown } (ang lindol o ang aftershock)
  computeIntensity: function (t, s) {
    if (t < s.rampUp) {
      return t / s.rampUp;                                       // ramp up
    }
    if (t < s.rampUp + s.peakDuration) {
      return 1;                                                  // peak
    }
    return 1 - (t - s.rampUp - s.peakDuration) / s.rampDown;     // ramp down
  }
});
