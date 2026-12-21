/*
  audio.js
  Simpleng tagapamahala ng tunog: GameAudio.play('alarm'), GameAudio.stop('rumble'),
  GameAudio.setVolume('rumble', 0.5).

  Gumagamit ng HTML <audio> (hindi Web Audio), kasi "stream" ito: hindi binubuksan
  nang buo sa memory ang malaking file. Mas ligtas ito sa Oculus Go.

  Opsyonal ang audio: kapag wala o sira ang file, may babala sa console pero tuloy ang laro.
  Paalala: hindi papayagan ng browser ang tunog hangga't hindi pa nagki-click o
  pumipindot ng keyboard ang user sa page (hal. ang "Enter VR" button ay sapat na).
*/
var GameAudio = (function () {
  var sounds = {};      // pangalan -> { el: <audio>, settings: config }

  function load() {
    var list = GAME_CONFIG.audio.sounds;
    var name;
    for (name in list) {
      sounds[name] = createSound(name, list[name]);
    }
  }

  function createSound(name, settings) {
    var el = new Audio();
    el.src = GAME_CONFIG.audio.folder + settings.file;
    el.loop = !!settings.loop;
    el.preload = 'auto';
    el.volume = settings.volume;
    var sound = { el: el, settings: settings, failed: false };
    el.addEventListener('error', function () {
      sound.failed = true;
      console.warn('[audio] Could not load "' + settings.file + '". The game continues without this sound.');
    });
    return sound;
  }

  // true kung may ganitong tunog at hindi pumalya ang pag-load (hal. voice-over na wala pang file)
  function isAvailable(name) {
    var sound = sounds[name];
    return !!sound && !sound.failed;
  }

  function play(name) {
    var sound = sounds[name];
    if (!sound) {
      return;
    }
    if (!sound.settings.loop) {
      sound.el.currentTime = 0;     // ulitin mula simula ang maiikling tunog
    }
    var promise = sound.el.play();
    if (promise && promise.catch) {
      promise.catch(function (error) {
        console.warn('[audio] Could not play "' + name + '" (' + error.name + '). ' +
          'Click or press a key on the page first.');
      });
    }
  }

  function stop(name) {
    var sound = sounds[name];
    if (!sound) {
      return;
    }
    sound.el.pause();
    sound.el.currentTime = 0;
  }

  // amount: 0 hanggang 1, iminu-multiply sa volume sa config
  function setVolume(name, amount) {
    var sound = sounds[name];
    if (!sound) {
      return;
    }
    if (amount < 0) { amount = 0; }
    if (amount > 1) { amount = 1; }
    sound.el.volume = sound.settings.volume * amount;
  }

  // Patigilin ang lahat (hal. kapag umalis sa lugar)
  function stopAll() {
    var name;
    for (name in sounds) {
      stop(name);
    }
  }

  load();

  return {
    play: play,
    stop: stop,
    stopAll: stopAll,
    setVolume: setVolume,
    isAvailable: isAvailable
  };
})();
