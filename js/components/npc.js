/*
  npc
  Ilagay sa #location-root, kasama ang location-loader at earthquake.
  Gumagawa ng mga simpleng tao (greybox: box lang) mula sa config ng lugar (LOCATIONS[name].npcs)
  at pinapagawa sila ng tamang aksyon kapag lumindol. Halimbawa sila para sa player.

  - Hindi sila solid (hindi haharang sa player) at walang epekto sa score.
  - Lalabas lang sa mga mode na nasa npcs.modes (hal. ['training']).
  - Anak sila ng #location-root, kaya nabubura sila kapag nag-load ng ibang area.
    Kaya binubuo ulit sila sa bawat 'area-loaded':
      classroom  -> sa start na puwesto
      quadrangle -> sa safeSpot (Safe Zone), kung tapos na ang lindol

  Bawat tao sa config:
    id, scale (1 = 1.6m ang taas), colors { shirt, pants, skin, hair }
    start     { x, z, pose }   pose: 'stand', 'sit' (nakaupo sa armchair), o 'crouch'
    safeSpot  { x, z }         puwesto sa quadrangle pagkatapos ng lindol
    onShaking [ utos... ]      gagawin pagsimula ng lindol
    onAfter   [ utos... ]      gagawin pagkatapos ng lindol

  Mga utos (isa-isang ginagawa, sunod-sunod):
    { wait: 2 }          maghintay ng 2 segundo
    { pose: 'crouch' }   yumuko (o 'stand' = tumayo, 'sit' = umupo)
    { to: [x, z] }       pumunta sa puwestong ito (tuwid na linya)
    { hide: true }       mawala (hal. bumaba na sa hagdan)
*/
AFRAME.registerComponent('npc', {
  schema: {
    location: { type: 'string', default: 'classroom' }   // pangalan sa LOCATIONS
  },

  // Mga bahagi ng katawan (para sa scale 1; ang 0 ng y ay ang paa)
  // [kulay, lapad, taas, lalim, x, y]
  BODY_PARTS: [
    ['pants', 0.13, 0.8, 0.15, -0.09, 0.4],    // kaliwang binti
    ['pants', 0.13, 0.8, 0.15, 0.09, 0.4],     // kanang binti
    ['shirt', 0.4, 0.55, 0.22, 0, 1.075],      // katawan
    ['shirt', 0.1, 0.55, 0.12, -0.26, 1.07],   // kaliwang braso
    ['shirt', 0.1, 0.55, 0.12, 0.26, 1.07],    // kanang braso
    ['skin', 0.22, 0.24, 0.22, 0, 1.47],       // ulo
    ['hair', 0.23, 0.07, 0.23, 0, 1.58]        // buhok
  ],
  FULL_HEIGHT: 1.62,     // taas ng tao sa scale 1
  LEG_LENGTH: 0.8,       // haba ng binti sa scale 1
  SEAT_HEIGHT: 0.44,     // taas ng upuan ng armchair
  CROUCH_TOP: 0.62,      // taas ng ulo kapag nakayuko (mas mababa sa mesa, 0.7)
  POSE_SPEED: 3,         // metro bawat segundo ng pagbaba o pagtayo

  init: function () {
    this.people = [];
    this.phase = 'calm';
    this.config = LOCATIONS[this.data.location] ? LOCATIONS[this.data.location].npcs : null;

    if (!this.config) {
      return;
    }
    if (this.config.modes && this.config.modes.indexOf(GAME_CONFIG.session.mode) === -1) {
      console.log('[npc] Walang NPC sa mode na "' + GAME_CONFIG.session.mode + '".');
      this.config = null;
      return;
    }

    var self = this;
    this.onPhase = function (event) { self.setPhase(event.detail.phase); };
    this.onAreaLoaded = function (event) { self.build(event.detail.area); };
    this.el.sceneEl.addEventListener('quake-phase', this.onPhase);
    this.el.sceneEl.addEventListener('area-loaded', this.onAreaLoaded);

    // Na-load na ang unang area bago pa ang component na ito, kaya buuin agad
    var loader = this.el.components['location-loader'];
    if (loader && loader.currentArea) {
      this.build(loader.currentArea);
    }
  },

  remove: function () {
    if (this.onPhase) {
      this.el.sceneEl.removeEventListener('quake-phase', this.onPhase);
      this.el.sceneEl.removeEventListener('area-loaded', this.onAreaLoaded);
    }
  },

  // ---------- Pagbuo ----------

  build: function (areaName) {
    var list = this.config.people;
    var i, person;
    this.people = [];   // ang mga lumang entity ay binura na ng location-loader

    for (i = 0; i < list.length; i++) {
      person = list[i];
      if (areaName === 'classroom') {
        this.people.push(this.createPerson(person, person.start.x, person.start.z, person.start.pose));
      } else if (areaName === 'quadrangle' && this.phase === 'after' && person.safeSpot) {
        // Nauna na silang lumikas: nakatayo na sa Safe Zone
        this.people.push(this.createPerson(person, person.safeSpot.x, person.safeSpot.z, 'stand'));
      }
    }
  },

  createPerson: function (config, x, z, pose) {
    var root = document.createElement('a-entity');
    var s = config.scale || 1;
    var i, part, el;

    root.setAttribute('id', 'npc-' + config.id);
    for (i = 0; i < this.BODY_PARTS.length; i++) {
      part = this.BODY_PARTS[i];
      el = document.createElement('a-entity');
      el.setAttribute('geometry', { primitive: 'box', width: part[1] * s, height: part[2] * s, depth: part[3] * s });
      el.setAttribute('material', { color: config.colors[part[0]], shader: GAME_CONFIG.graphics.shader });
      el.setAttribute('position', { x: part[4] * s, y: part[5] * s, z: 0 });
      root.appendChild(el);
    }
    this.el.appendChild(root);

    var person = {
      config: config,
      el: root,
      x: x,
      z: z,
      pose: pose,
      y: 0,
      queue: [],         // mga utos na gagawin pa
      command: null,     // utos na ginagawa ngayon
      commandTime: 0     // segundo mula simula ng utos
    };
    person.y = this.poseY(person, pose);
    root.object3D.position.set(x, person.y, z);
    return person;
  },

  // Taas ng "paa" ng tao para sa bawat pose. Bumababa sa sahig ang katawan kapag
  // nakaupo o nakayuko; natatakpan ng sahig ang bahaging nasa ilalim nito.
  poseY: function (person, pose) {
    var s = person.config.scale || 1;
    if (pose === 'sit') {
      return this.SEAT_HEIGHT - this.LEG_LENGTH * s;
    }
    if (pose === 'crouch') {
      return this.CROUCH_TOP - this.FULL_HEIGHT * s;
    }
    return 0;
  },

  // ---------- Mga yugto ng lindol ----------

  setPhase: function (phase) {
    this.phase = phase;
    var key = phase === 'shaking' ? 'onShaking' : (phase === 'after' ? 'onAfter' : null);
    if (!key) {
      return;
    }
    var i, person;
    for (i = 0; i < this.people.length; i++) {
      person = this.people[i];
      person.queue = (person.config[key] || []).slice();   // kopya, para hindi magalaw ang config
      person.command = null;
    }
  },

  // ---------- Bawat frame ----------

  tick: function (time, timeDelta) {
    if (!this.config || !timeDelta) {
      return;
    }
    var dt = Math.min(timeDelta / 1000, 0.1);   // segundo; limitado kapag naantala ang frame
    var i;
    for (i = 0; i < this.people.length; i++) {
      this.updatePerson(this.people[i], dt);
    }
  },

  updatePerson: function (person, dt) {
    // Gawin ang mga utos, isa-isa. Puwedeng matapos ang ilan sa iisang frame (hal. pose).
    var guard = 0;
    while (guard < 10) {
      guard++;
      if (!person.command) {
        if (person.queue.length === 0) {
          break;
        }
        person.command = person.queue.shift();
        person.commandTime = 0;
      }
      if (!this.runCommand(person, person.command, dt)) {
        break;   // hindi pa tapos; ituloy sa susunod na frame
      }
      person.command = null;
      dt = 0;    // nagamit na ang oras ng frame na ito
    }

    // Unti-unting pagbaba o pagtayo
    var targetY = this.poseY(person, person.pose);
    var step = this.POSE_SPEED * dt;
    if (Math.abs(targetY - person.y) <= step) {
      person.y = targetY;
    } else {
      person.y += targetY > person.y ? step : -step;
    }
    person.el.object3D.position.set(person.x, person.y, person.z);
  },

  // Ibinabalik ang true kapag tapos na ang utos
  runCommand: function (person, command, dt) {
    if (command.wait !== undefined) {
      person.commandTime += dt;
      return person.commandTime >= command.wait;
    }
    if (command.pose) {
      person.pose = command.pose;
      return true;
    }
    if (command.hide) {
      person.el.setAttribute('visible', false);
      return true;
    }
    if (command.to) {
      var speed = person.pose === 'stand' ? this.config.walkSpeed : this.config.crouchSpeed;
      var dx = command.to[0] - person.x;
      var dz = command.to[1] - person.z;
      var distance = Math.sqrt(dx * dx + dz * dz);
      var step = speed * dt;
      if (distance <= step) {
        person.x = command.to[0];
        person.z = command.to[1];
        return true;
      }
      person.x += dx / distance * step;
      person.z += dz / distance * step;
      return false;
    }
    console.warn('[npc] Hindi kilalang utos:', command);
    return true;
  }
});
