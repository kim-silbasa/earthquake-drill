/*
  scoring
  Ilagay sa #location-root. Kinokolekta ang lahat ng nangyari at kinukuwenta ang score
  ayon sa LOCATIONS[name].scoring (PLAN.md Section 12).

  Pinakikinggan:
    'quake-phase'        para sa timer (nagsisimula sa lindol)
    'player-report'      mula sa player-actions (DROP, COVER, HOLD)
    'mistake'            mula sa hazard, danger-zones, area-exits, safe-zone ({ id, kind, summary })
    'safe-zone-entered'  unang pagpasok sa Safe Zone habang o pagkatapos ng lindol (para sa bilis)
    'safe-zone-left'     paglabas sa Safe Zone habang lumilindol pa
    'safe-zone-reached'  katapusan (humihinto ang timer)
  Kapag lumampas sa timeLimit: tapos din, pero hindi nakarating sa Safe Zone.

  Ang score ay galing sa LISTAHAN NG CRITERIA sa config (scoring.criteria). Bawat isa:
    { type, points, ...dagdag na setting }
  Mga type:
    drop            nag-DROP habang lumilindol                       message
    cover           nagtago sa ilalim ng ligtas na cover               message
    holdUntilEnd    naka-HOLD hanggang matapos, hindi tumayo           message, stoodUpMessage
    safeEvacuation  nakarating, walang hazard o nilabag na patakaran   message (kapag hindi nakarating)
    reactionSpeed   bilis ng unang DROP                                fullSeconds, halfSeconds
    avoidMistakes   walang pagkakamali na may id na nasa listahan      ids, message (opsyonal)
    reachSafeZone   nakarating sa Safe Zone (kahit may pagkakamali)    message (kapag hindi nakarating)
    reachSpeed      bilis ng pagpasok sa Safe Zone mula simula ng lindol  fullSeconds, halfSeconds
    stayInZone      pumasok habang lumilindol at hindi umalis           leftMessage (opsyonal)
  Kapag 0 ang points, nilalaktawan ang criteria.

  TIPS (scoring.tips): isang tip lang ang ipapakita sa result screen, ang UNANG tugma sa listahan
  (kaya ilagay sa itaas ang pinakamahalagang aral). Bawat isa:
    { criteria: 'drop', message }          kapag hindi buo ang puntos ng criteria (id o type)
    { mistakes: ['id', ...], message }     kapag may pagkakamali na may ganitong id
  scoring.perfectTip: (opsyonal) kapag walang tugma at Training mode, hal. "Try Test mode next".
  Ang mga tip ay galing lang sa mga safety message na nasa laro na (walang bagong safety step).

  Ipinapadala:
    'scenario-ended' sa scene: { result, record }
      result = para sa result screen (score, oras, mga pagkakamali, feedback)
      record = session record para sa database sa susunod (console lang muna)
*/
AFRAME.registerComponent('scoring', {
  schema: {
    location: { type: 'string', default: 'classroom' }
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.settings = location ? location.scoring : null;
    this.time = this.el.sceneEl.time || 0;
    this.quakeStart = null;
    this.reachedTime = null;   // kailan nakarating sa Safe Zone (ms)
    this.report = null;        // mula sa player-actions
    this.mistakes = [];        // mula sa 'mistake' events: { id, kind, summary }
    this.ended = false;
    this.phase = 'waiting';
    this.enteredTime = null;          // unang pagpasok sa Safe Zone mula simula ng lindol (ms)
    this.enteredDuringQuake = false;  // pumasok habang lumilindol pa
    this.leftDuringQuake = false;     // umalis sa Safe Zone habang lumilindol pa

    var self = this;
    var scene = this.el.sceneEl;
    this.handlers = {
      'quake-phase': function (event) {
        self.phase = event.detail.phase;
        if (event.detail.phase === 'shaking') {
          self.quakeStart = self.time;
        }
      },
      'safe-zone-entered': function () {
        // Binibilang lang kapag nagsimula na ang lindol
        if (self.quakeStart !== null && self.enteredTime === null) {
          self.enteredTime = self.time;
          self.enteredDuringQuake = self.phase === 'shaking';
        }
      },
      'safe-zone-left': function () {
        if (self.phase === 'shaking' && self.enteredTime !== null) {
          self.leftDuringQuake = true;
        }
      },
      'player-report': function (event) {
        self.report = event.detail.report;
      },
      'mistake': function (event) {
        self.mistakes.push({
          id: event.detail.id,
          kind: event.detail.kind || 'rule',
          summary: event.detail.summary || event.detail.message
        });
      },
      'safe-zone-reached': function () {
        if (self.reachedTime === null) {
          self.reachedTime = self.time;
          // Maghintay nang kaunti para mabasa ang "Nakarating ka sa ligtas na lugar!"
          self.endAt = self.time + self.settings.resultDelay * 1000;
        }
      }
    };
    var name;
    for (name in this.handlers) {
      scene.addEventListener(name, this.handlers[name]);
    }
  },

  remove: function () {
    var name;
    for (name in this.handlers) {
      this.el.sceneEl.removeEventListener(name, this.handlers[name]);
    }
  },

  tick: function (time) {
    this.time = time;
    if (this.ended || !this.settings || this.quakeStart === null) {
      return;
    }
    // Nakarating na, at tapos na ang paghihintay
    if (this.reachedTime !== null && time >= this.endAt) {
      this.finish(true);
      return;
    }
    // Lumampas sa takdang oras
    if (this.reachedTime === null && (time - this.quakeStart) / 1000 >= this.settings.timeLimit) {
      this.finish(false);
    }
  },

  finish: function (reached) {
    this.ended = true;
    var result = this.compute(reached);
    var session = GAME_CONFIG.session;
    var record = {
      userId: session.userId,
      location: this.data.location,
      mode: session.mode,
      score: result.score,
      maxScore: result.maxScore,
      timeSeconds: result.timeSeconds,
      reachedSafeZone: reached,
      mistakes: result.mistakes,
      comfortMode: GAME_CONFIG.earthquake.comfortMode === true,   // pinili sa menu
      date: new Date().toISOString()
    };

    console.log('[scoring] Breakdown:', JSON.stringify(result.breakdown));
    console.log('[scoring] Session record:', JSON.stringify(record, null, 2));
    this.el.sceneEl.emit('scenario-ended', { result: result, record: record });
  },

  compute: function (reached) {
    var s = this.settings;
    var r = this.report || {};
    var breakdown = {};
    var mistakes = [];        // mensahe mula sa criteria (lalabas muna)
    var lateMistakes = [];    // "hindi nakarating" (lalabas sa dulo ng listahan)
    var maxScore = 0;
    var fullPoints = {};      // buong puntos ng bawat criteria (para sa tips)
    var i, m, c, key, result;

    // Bilangin ang mga pagkakamali mula sa events.
    // kind: 'hazard' (tinamaan o dumaan sa hazard), 'danger' (lumapit sa danger zone),
    // o 'rule' (nilabag na patakaran, hal. lumabas habang lumilindol)
    var counts = { hazard: 0, danger: 0, rule: 0 };
    for (i = 0; i < this.mistakes.length; i++) {
      m = this.mistakes[i];
      if (m.kind === 'hazard' || m.kind === 'danger') {
        counts[m.kind]++;
      } else {
        counts.rule++;
      }
    }

    // Isa-isahin ang criteria sa config
    for (i = 0; i < s.criteria.length; i++) {
      c = s.criteria[i];
      if (!c.points) {
        continue;    // 0 ang puntos: nilalaktawan
      }
      key = c.id || c.type;
      maxScore += c.points;
      fullPoints[key] = c.points;
      result = this.checkCriteria(c, r, reached, counts);
      breakdown[key] = result.points;
      mistakes = mistakes.concat(result.mistakes || []);
      lateMistakes = lateMistakes.concat(result.late || []);
    }

    // Mga pagkakamali mula sa events (nasa gitna ng listahan)
    for (i = 0; i < this.mistakes.length; i++) {
      mistakes.push(this.mistakes[i].summary);
    }
    mistakes = mistakes.concat(lateMistakes);

    // Bawas sa bawat hazard at danger zone
    breakdown.hazardPenalty = -counts.hazard * (s.hazardPenalty || 0);
    breakdown.dangerPenalty = -counts.danger * (s.dangerPenalty || 0);

    var score = 0;
    for (key in breakdown) {
      score += breakdown[key];
    }
    score = Math.max(0, score);

    var endTime = this.reachedTime !== null ? this.reachedTime : this.time;

    return {
      reached: reached,
      score: score,
      maxScore: maxScore,
      timeSeconds: Math.round((endTime - this.quakeStart) / 1000),
      mistakes: mistakes,
      breakdown: breakdown,
      feedback: this.getFeedback(score, maxScore),
      tip: this.getTip(breakdown, fullPoints)
    };
  },

  // Ang unang tip na tugma (tingnan ang TIPS sa itaas). '' kapag wala.
  getTip: function (breakdown, fullPoints) {
    var tips = this.settings.tips || [];
    var i, j, k, t;
    for (i = 0; i < tips.length; i++) {
      t = tips[i];
      // Hindi buo ang puntos ng criteria
      if (t.criteria && fullPoints[t.criteria] !== undefined && breakdown[t.criteria] < fullPoints[t.criteria]) {
        return t.message;
      }
      // May pagkakamali na may ganitong id
      if (t.mistakes) {
        for (j = 0; j < this.mistakes.length; j++) {
          for (k = 0; k < t.mistakes.length; k++) {
            if (this.mistakes[j].id === t.mistakes[k]) {
              return t.message;
            }
          }
        }
      }
    }
    if (this.settings.perfectTip && GAME_CONFIG.session.mode === 'training') {
      return this.settings.perfectTip;
    }
    return '';
  },

  // Puntos ayon sa bilis: buo kung <= fullSeconds, kalahati kung <= halfSeconds, wala kung lampas
  speedPoints: function (seconds, c) {
    if (seconds === null || seconds === undefined) {
      return 0;
    }
    if (seconds <= c.fullSeconds) {
      return c.points;
    }
    if (seconds <= c.halfSeconds) {
      return Math.round(c.points / 2);
    }
    return 0;
  },

  // Isang criteria. Ibinabalik: { points, mistakes: [...] (opsyonal), late: [...] (opsyonal) }
  // "late" = mga mensaheng ilalagay sa dulo ng listahan (hal. hindi nakarating).
  checkCriteria: function (c, r, reached, counts) {
    var hasDrop = r.dropTime !== null && r.dropTime !== undefined;
    var ok, i, j;

    if (c.type === 'drop') {
      // Nag-DROP habang lumilindol
      return hasDrop ? { points: c.points } : { points: 0, mistakes: [c.message] };
    }
    if (c.type === 'cover') {
      // Nasa ilalim ng ligtas na cover
      return r.coverSafe === true ? { points: c.points } : { points: 0, mistakes: [c.message] };
    }
    if (c.type === 'holdUntilEnd') {
      // Naka-HOLD pa nang matapos ang lindol at hindi tumayo habang lumilindol
      ok = r.heldUntilEnd && !r.stoodUpDuringQuake;
      var holdMistakes = [];
      if (!r.heldUntilEnd) {
        holdMistakes.push(c.message);
      }
      if (r.stoodUpDuringQuake) {
        holdMistakes.push(c.stoodUpMessage);
      }
      return { points: ok ? c.points : 0, mistakes: holdMistakes };
    }
    if (c.type === 'safeEvacuation') {
      // Nakarating, walang tinamaang hazard, at walang nilabag na patakaran
      ok = reached && counts.hazard === 0 && counts.rule === 0;
      return { points: ok ? c.points : 0, late: reached ? [] : [c.message] };
    }
    if (c.type === 'reactionSpeed') {
      // Bilis ng unang DROP (segundo mula simula ng lindol)
      return { points: this.speedPoints(hasDrop ? r.dropTime : null, c) };
    }
    if (c.type === 'avoidMistakes') {
      // Walang pagkakamali na may id na nasa listahan (hal. lumapit sa poste)
      for (i = 0; i < this.mistakes.length; i++) {
        for (j = 0; j < c.ids.length; j++) {
          if (this.mistakes[i].id === c.ids[j]) {
            return { points: 0, mistakes: c.message ? [c.message] : [] };
          }
        }
      }
      return { points: c.points };
    }
    if (c.type === 'reachSafeZone') {
      // Nakarating sa Safe Zone (kahit may pagkakamali sa daan)
      return reached ? { points: c.points } : { points: 0, late: [c.message] };
    }
    if (c.type === 'reachSpeed') {
      // Bilis ng unang pagpasok sa Safe Zone mula simula ng lindol
      var seconds = this.enteredTime !== null ? (this.enteredTime - this.quakeStart) / 1000 : null;
      return { points: reached ? this.speedPoints(seconds, c) : 0 };
    }
    if (c.type === 'stayInZone') {
      // Pumasok habang lumilindol at hindi umalis hanggang matapos
      if (this.leftDuringQuake) {
        return { points: 0, mistakes: c.leftMessage ? [c.leftMessage] : [] };
      }
      return { points: reached && this.enteredDuringQuake ? c.points : 0 };
    }
    console.warn('[scoring] Unknown criteria type: ' + c.type);
    return { points: 0 };
  },

  getFeedback: function (score, maxScore) {
    var list = this.settings.feedback;
    var percent = maxScore > 0 ? (score / maxScore) * 100 : 0;
    var i;
    for (i = 0; i < list.length; i++) {
      if (percent >= list[i].minPercent) {
        return list[i].message;
      }
    }
    return '';
  }
});
