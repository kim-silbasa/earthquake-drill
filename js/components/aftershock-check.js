/*
  aftershock-check
  Ilagay sa #location-root, kasama ang earthquake.
  Tinitingnan kung tama ang ginawa ng player sa aftershock (tingnan ang earthquake.js):
    TAMA: naka-DROP sa loob ng "dropWithin" na segundo mula simula ng aftershock
          (o naka-DROP na noon pa), at hindi tumayo hanggang matapos ito.
    MALI: hindi nag-DROP, o tumayo habang yumayanig pa.
          -> 'mistake' (id: 'aftershock-no-drop', kind: 'rule') at danger warning (isang beses).
          Bilang 'rule', mawawala ang puntos ng "safe evacuation" sa scoring.

  Batayan: PHIVOLCS (ayon sa ulat ng GMA News): duck, cover, and hold ulit kapag may aftershock,
  at huwag tumakbo habang yumayanig. Pareho rin ang Ready.gov.
  TODO: i-verify sa opisyal na dokumento ng PHIVOLCS/NDRRMC.

  Hindi na tumitingin kapag nakarating na sa Safe Zone.
*/
AFRAME.registerComponent('aftershock-check', {
  schema: {
    location: { type: 'string', default: 'classroom' },
    player: { type: 'selector', default: '#rig' }
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.config = location && location.earthquake ? location.earthquake.aftershock : null;
    this.time = this.el.sceneEl.time || 0;
    this.checking = false;
    this.start = 0;
    this.droppedOnce = false;   // naka-DROP na ba (mula simula ng aftershock)
    this.failed = false;

    if (!this.config) {
      return;
    }

    var self = this;
    this.onAftershock = function (event) {
      if (event.detail.state === 'start') {
        self.checking = true;
        self.start = self.time;
        self.droppedOnce = self.isDropped();
      } else if (self.checking) {
        // Natapos ang aftershock: kung hindi man lang nag-DROP, mali
        if (!self.droppedOnce) {
          self.fail('Did not DROP during the aftershock.');
        }
        self.checking = false;
      }
    };
    this.onReached = function () {
      self.checking = false;
    };
    this.el.sceneEl.addEventListener('aftershock', this.onAftershock);
    this.el.sceneEl.addEventListener('safe-zone-reached', this.onReached);
  },

  remove: function () {
    if (this.onAftershock) {
      this.el.sceneEl.removeEventListener('aftershock', this.onAftershock);
      this.el.sceneEl.removeEventListener('safe-zone-reached', this.onReached);
    }
  },

  isDropped: function () {
    var actions = this.data.player && this.data.player.components['player-actions'];
    return actions ? actions.isDropped : false;
  },

  // summary = para sa result screen; message = babala ngayon (opsyonal)
  fail: function (summary, message) {
    if (this.failed) {
      return;   // isang beses lang
    }
    this.failed = true;
    this.checking = false;
    message = message || 'DROP! It is an aftershock!';
    console.log('[aftershock-check] ' + summary);
    this.el.sceneEl.emit('mistake', {
      id: 'aftershock-no-drop',
      kind: 'rule',
      message: message,
      summary: summary
    });
    this.el.sceneEl.emit('show-warning', { message: message, type: 'danger' });
  },

  tick: function (time) {
    this.time = time;
    if (!this.checking) {
      return;
    }
    if (this.isDropped()) {
      this.droppedOnce = true;
      return;
    }
    if (this.droppedOnce) {
      this.fail('Stood up during the aftershock.', 'Stay down until the aftershock stops!');
      return;
    }
    if ((time - this.start) / 1000 > this.config.dropWithin) {
      this.fail('Did not DROP during the aftershock.');
    }
  }
});
