/*
  fade-screen
  Ilagay sa isang <a-plane> sa loob ng camera, malapit sa mata (hal. z -0.15).
  Itim na tabing para sa paglipat ng area (hal. hagdan papunta sa quadrangle).

  Gamit:
    fadeScreen.fadeTo(1, 0.4, callback)   // dumilim sa loob ng 0.4 s, tapos tawagin ang callback
    fadeScreen.fadeTo(0, 0.4)             // lumiwanag ulit
*/
AFRAME.registerComponent('fade-screen', {
  init: function () {
    this.opacity = 0;
    this.from = 0;
    this.to = 0;
    this.start = 0;
    this.duration = 0;
    this.callback = null;
    this.time = 0;
    this.active = false;

    this.el.setAttribute('material', { color: '#000000', shader: 'flat', transparent: true, opacity: 0 });
    this.el.setAttribute('visible', false);

    // Laging nasa ibabaw ng lahat (hindi natatakpan)
    var self = this;
    this.el.addEventListener('loaded', function () { self.keepOnTop(); });
  },

  keepOnTop: function () {
    var mesh = this.el.getObject3D('mesh');
    if (mesh) {
      mesh.material.depthTest = false;
      mesh.renderOrder = 2000;
    }
  },

  fadeTo: function (opacity, seconds, callback) {
    this.from = this.opacity;
    this.to = opacity;
    this.start = this.time;
    this.duration = seconds * 1000;
    this.callback = callback || null;
    this.active = true;
    this.el.setAttribute('visible', true);
    this.keepOnTop();
  },

  tick: function (time) {
    this.time = time;
    if (!this.active) {
      return;
    }

    var t = this.duration > 0 ? Math.min((time - this.start) / this.duration, 1) : 1;
    this.opacity = this.from + (this.to - this.from) * t;
    this.el.setAttribute('material', 'opacity', this.opacity);

    if (t >= 1) {
      this.active = false;
      if (this.opacity <= 0) {
        this.el.setAttribute('visible', false);
      }
      if (this.callback) {
        var cb = this.callback;
        this.callback = null;
        cb();
      }
    }
  }
});
