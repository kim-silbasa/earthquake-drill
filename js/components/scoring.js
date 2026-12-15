/*
  scoring
  Ilagay sa #location-root. Kinokolekta ang lahat ng nangyari at kinukuwenta ang score
  ayon sa LOCATIONS[name].scoring (PLAN.md Section 12).

  Pinakikinggan:
    'quake-phase'        para sa timer (nagsisimula sa lindol)
    'player-report'      mula sa player-actions (DROP, COVER, HOLD)
    'mistake'            mula sa hazard, area-exits, safe-zone ({ id, kind, summary })
    'safe-zone-reached'  katapusan (humihinto ang timer)
  Kapag lumampas sa timeLimit: tapos din, pero hindi nakarating sa Safe Zone.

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

    var self = this;
    var scene = this.el.sceneEl;
    this.handlers = {
      'quake-phase': function (event) {
        if (event.detail.phase === 'shaking') {
          self.quakeStart = self.time;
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
      date: new Date().toISOString()
    };

    console.log('[scoring] Breakdown:', JSON.stringify(result.breakdown));
    console.log('[scoring] Session record:', JSON.stringify(record, null, 2));
    this.el.sceneEl.emit('scenario-ended', { result: result, record: record });
  },

  compute: function (reached) {
    var s = this.settings;
    var p = s.points;
    var r = this.report || {};
    var breakdown = {};
    var mistakes = [];
    var i, m;

    // Paalala: kapag 0 ang puntos ng isang criteria sa config, nilalaktawan ito
    // (walang puntos at walang mensahe ng pagkakamali). Hal. sa labas ng building,
    // walang mesa kaya 0 ang cover at hold.

    // 1. Tamang unang aksyon: nag-DROP habang lumilindol
    breakdown.firstAction = 0;
    if (p.firstAction) {
      breakdown.firstAction = r.dropTime !== null && r.dropTime !== undefined ? p.firstAction : 0;
      if (!breakdown.firstAction) {
        mistakes.push(s.messages.noDrop);
      }
    }

    // 2. Tamang posisyon o takip: nasa ilalim ng ligtas na cover
    breakdown.cover = 0;
    if (p.cover) {
      breakdown.cover = r.coverSafe === true ? p.cover : 0;
      if (!breakdown.cover) {
        mistakes.push(s.messages.noCover);
      }
    }

    // 3. Tamang pagtuloy: naka-HOLD pa nang matapos ang lindol at hindi tumayo habang lumilindol
    breakdown.holdUntilEnd = 0;
    if (p.holdUntilEnd) {
      breakdown.holdUntilEnd = r.heldUntilEnd && !r.stoodUpDuringQuake ? p.holdUntilEnd : 0;
      if (!r.heldUntilEnd) {
        mistakes.push(s.messages.notHeld);
      }
      if (r.stoodUpDuringQuake) {
        mistakes.push(s.messages.stoodUp);
      }
    }

    // Mga pagkakamali mula sa events (hazard at mga patakaran)
    // kind: 'hazard' (tinamaan o dumaan sa hazard), 'danger' (lumapit sa danger zone),
    // o 'rule' (nilabag na patakaran, hal. lumabas habang lumilindol)
    var hazardCount = 0;
    var dangerCount = 0;
    var ruleCount = 0;
    for (i = 0; i < this.mistakes.length; i++) {
      m = this.mistakes[i];
      mistakes.push(m.summary);
      if (m.kind === 'hazard') {
        hazardCount++;
      } else if (m.kind === 'danger') {
        dangerCount++;
      } else {
        ruleCount++;
      }
    }

    // 4. Ligtas na paglikas: nakarating, walang tinamaang hazard, walang nilabag na patakaran
    breakdown.safeEvacuation = reached && hazardCount === 0 && ruleCount === 0 ? p.safeEvacuation : 0;
    if (!reached) {
      mistakes.push(s.messages.notReached);
    }

    // 5. Bilis ng reaksyon (segundo hanggang unang DROP)
    breakdown.reactionSpeed = 0;
    if (p.reactionSpeed && r.dropTime !== null && r.dropTime !== undefined) {
      if (r.dropTime <= s.reaction.fullSeconds) {
        breakdown.reactionSpeed = p.reactionSpeed;
      } else if (r.dropTime <= s.reaction.halfSeconds) {
        breakdown.reactionSpeed = Math.round(p.reactionSpeed / 2);
      }
    }

    // Bawas sa bawat hazard
    breakdown.hazardPenalty = -hazardCount * s.hazardPenalty;
    // Bawas sa bawat danger zone (kung walang dangerPenalty sa config, pareho sa hazardPenalty)
    breakdown.dangerPenalty = -dangerCount * (s.dangerPenalty !== undefined ? s.dangerPenalty : s.hazardPenalty);

    var score = 0;
    var key;
    for (key in breakdown) {
      score += breakdown[key];
    }
    score = Math.max(0, score);

    var maxScore = p.firstAction + p.cover + p.holdUntilEnd + p.safeEvacuation + p.reactionSpeed;
    var endTime = this.reachedTime !== null ? this.reachedTime : this.time;

    return {
      reached: reached,
      score: score,
      maxScore: maxScore,
      timeSeconds: Math.round((endTime - this.quakeStart) / 1000),
      mistakes: mistakes,
      breakdown: breakdown,
      feedback: this.getFeedback(score, maxScore)
    };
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
