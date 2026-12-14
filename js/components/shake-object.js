/*
  shake-object
  Inilalagay ng location-loader sa mga object na may "shakes: true" sa config.
  Pinapayanig ang object ayon sa intensity ng lindol.

  - amount: layo ng yanig sa metro, sa pinakamalakas na lindol
  - phase:  numero para magkasabay ang mga bahagi ng iisang gamit (hal. upuan at sandalan).
            -1 = random (bawat object ay may sariling galaw)

  Paalala: hindi gumagalaw ang collision. Maliit lang naman ang yanig.
*/
AFRAME.registerComponent('shake-object', {
  schema: {
    amount: { type: 'number', default: 0.02 },
    phase: { type: 'number', default: -1 }
  },

  init: function () {
    this.quakeEl = document.querySelector('[earthquake]');
    this.base = null;      // orihinal na posisyon (kukunin sa unang frame)
    this.moved = false;
    this.seed = this.data.phase >= 0 ? this.data.phase : Math.random() * 100;
  },

  tick: function (time) {
    var pos = this.el.object3D.position;
    if (!this.base) {
      this.base = pos.clone();
    }

    var quake = this.quakeEl && this.quakeEl.components.earthquake;
    var intensity = quake ? quake.intensity : 0;

    if (intensity <= 0) {
      if (this.moved) {
        pos.copy(this.base);   // ibalik sa orihinal na puwesto
        this.moved = false;
      }
      return;
    }

    var a = this.data.amount * intensity;
    var t = time / 1000;
    var s = this.seed;
    pos.set(
      this.base.x + a * Math.sin(t * 9 + s),
      this.base.y + a * 0.3 * Math.sin(t * 11 + s * 2.3),
      this.base.z + a * Math.sin(t * 7.3 + s * 1.7)
    );
    this.moved = true;
  }
});
