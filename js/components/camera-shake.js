/*
  camera-shake
  Ilagay sa entity na nasa PAGITAN ng rig at camera (#shake-holder).
  Bakit hindi sa camera mismo? Sa VR, ang headset ang nagtatakda ng posisyon ng camera,
  kaya mao-override ang anumang galaw na ilalagay natin doon.

  - POSITION LANG, walang rotation (iwas hilo).
  - Lakas = GAME_CONFIG.earthquake.shakeIntensity x intensity ng lindol (0 hanggang 1).
  - Kapag comfortMode: true, walang camera shake.
*/
AFRAME.registerComponent('camera-shake', {
  init: function () {
    this.quakeEl = null;
    this.moved = false;
  },

  tick: function (time) {
    // Hanapin ulit kung napalitan ang lugar (bagong #location-root sa bawat laro)
    if (!this.quakeEl || !this.quakeEl.parentNode) {
      this.quakeEl = document.querySelector('[earthquake]');
    }
    var quake = this.quakeEl && this.quakeEl.components.earthquake;
    var settings = GAME_CONFIG.earthquake;
    var intensity = quake ? quake.intensity : 0;
    var pos = this.el.object3D.position;

    if (settings.comfortMode || intensity <= 0) {
      if (this.moved) {
        pos.set(0, 0, 0);      // ibalik sa gitna pagkatapos ng yanig
        this.moved = false;
      }
      return;
    }

    // Pinagsamang sine waves na magkakaiba ang bilis, para hindi halatang paulit-ulit
    var a = settings.shakeIntensity * intensity;
    var t = time / 1000;
    pos.set(
      a * (0.6 * Math.sin(t * 8.1) + 0.4 * Math.sin(t * 13.7)),
      a * 0.5 * Math.sin(t * 10.3 + 1.3),
      a * (0.6 * Math.sin(t * 7.3 + 2.1) + 0.4 * Math.sin(t * 12.9))
    );
    this.moved = true;
  }
});
