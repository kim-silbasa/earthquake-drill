/*
  fps-counter
  Ilagay sa isang <a-text>. Ipinapakita ang FPS (frames per second) bawat segundo.
  Para makita ang bilis ng scene sa loob ng VR, kung saan walang console.
*/
AFRAME.registerComponent('fps-counter', {
  init: function () {
    this.frames = 0;
    this.lastTime = 0;
  },

  tick: function (time) {
    this.frames++;
    if (!this.lastTime) {
      this.lastTime = time;
      return;
    }

    var elapsed = time - this.lastTime;
    if (elapsed >= 1000) {
      var fps = Math.round(this.frames * 1000 / elapsed);
      this.el.setAttribute('value', 'FPS: ' + fps);
      this.frames = 0;
      this.lastTime = time;
    }
  }
});
