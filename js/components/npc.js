/*
  npc
  Ilagay sa #location-root, kasama ang location-loader at earthquake.
  Gumagawa ng mga simpleng tao (greybox: box lang) mula sa config ng lugar (LOCATIONS[name].npcs)
  at pinapagawa sila ng tamang aksyon kapag lumindol. Halimbawa sila para sa player.

  - Hindi sila solid (hindi haharang sa player) at walang epekto sa score.
  - Kapag nakayuko ('crouch'), nakapatong ang dalawang kamay sa ulo (Cover: tinatakpan ang
    ulo at leeg). Bumababa ulit ang braso kapag tumayo o umupo. (Tingnan ang COVER_UPPER.)
  - Lalabas lang sa mga mode na nasa npcs.modes (hal. ['training']).
  - Anak sila ng #location-root, kaya nabubura sila kapag nag-load ng ibang area.
    Kaya binubuo ulit sila sa bawat 'area-loaded':
      startArea ng lugar (hal. classroom)    -> sa start na puwesto
      area ng Safe Zone (hal. quadrangle)    -> sa safeSpot, kung tapos na ang lindol
    Kapag iisa lang ang area (hal. Outside), sa start lang sila binubuo at sila mismo ang
    naglalakad papunta sa Safe Zone.

  Bawat tao sa config:
    id, scale (1 = 1.6m ang taas), colors { shirt, pants, skin, hair }
    start     { x, z, pose }   pose: 'stand', 'sit' (nakaupo sa armchair), o 'crouch'
    safeSpot  { x, z }         puwesto sa Safe Zone pagkatapos ng lindol (kung ibang area)
    onCalm    [ utos... ]      (opsyonal) gagawin habang normal pa (hal. naglalakad)
    onShaking [ utos... ]      gagawin pagsimula ng lindol
    onAfter   [ utos... ]      gagawin pagkatapos ng lindol

  Mga utos (isa-isang ginagawa, sunod-sunod):
    { wait: 2 }          maghintay ng 2 segundo
    { pose: 'crouch' }   yumuko (o 'stand' = tumayo, 'sit' = umupo)
    { to: [x, z] }       pumunta sa puwestong ito (tuwid na linya)
    { hide: true }       mawala (hal. bumaba na sa hagdan)
    { repeat: true }     ulitin mula sa simula ang listahan (hal. paikot-ikot na lakad)
*/

// Katawan ng tao (greybox). Ginagamit ng 'npc' at ng 'rescuer' (js/components/rescuer.js).
var NpcBody = {
  // Mga bahagi ng katawan (para sa scale 1; ang 0 ng y ay ang paa)
  // [pangalan, kulay, lapad, taas, lalim, x, y]
  PARTS: [
    ['leftLeg', 'pants', 0.13, 0.8, 0.15, -0.09, 0.4],
    ['rightLeg', 'pants', 0.13, 0.8, 0.15, 0.09, 0.4],
    ['torso', 'shirt', 0.4, 0.55, 0.22, 0, 1.075],
    ['leftArm', 'shirt', 0.1, 0.55, 0.12, -0.26, 1.07],
    ['rightArm', 'shirt', 0.1, 0.55, 0.12, 0.26, 1.07],
    ['head', 'skin', 0.22, 0.24, 0.22, 0, 1.47],
    ['hair', 'hair', 0.23, 0.07, 0.23, 0, 1.58]
  ],

  // Gumawa ng katawan sa loob ng parentEl. config: { id, scale, colors }
  // Ibinabalik ang { root, parts } (parts.rightArm, parts.torso, ...)
  build: function (parentEl, config, idPrefix) {
    var root = document.createElement('a-entity');
    var s = config.scale || 1;
    var parts = {};
    var i, part, el;

    root.setAttribute('id', (idPrefix === undefined ? 'npc-' : idPrefix) + config.id);
    for (i = 0; i < this.PARTS.length; i++) {
      part = this.PARTS[i];
      el = document.createElement('a-entity');
      el.setAttribute('geometry', { primitive: 'box', width: part[2] * s, height: part[3] * s, depth: part[4] * s });
      el.setAttribute('material', { color: config.colors[part[1]], shader: GAME_CONFIG.graphics.shader });
      el.setAttribute('position', { x: part[5] * s, y: part[6] * s, z: 0 });
      root.appendChild(el);
      parts[part[0]] = el;
    }
    parentEl.appendChild(root);
    return { root: root, parts: parts };
  }
};

AFRAME.registerComponent('npc', {
  schema: {
    location: { type: 'string', default: 'classroom' }   // pangalan sa LOCATIONS
  },

  FULL_HEIGHT: 1.62,     // taas ng tao sa scale 1
  LEG_LENGTH: 0.8,       // haba ng binti sa scale 1
  SEAT_HEIGHT: 0.44,     // taas ng upuan ng armchair
  CROUCH_TOP: 0.62,      // taas ng ulo kapag nakayuko (mas mababa sa mesa, 0.7)
  POSE_SPEED: 3,         // metro bawat segundo ng pagbaba o pagtayo

  // Braso na may siko, para sa "Cover": kapag nakayuko, nakapatong ang mga kamay sa ulo
  // (tinatakpan ang ulo at leeg). Mga anggulo (degrees) ng kanang braso, tingin mula sa harap;
  // salamin (negative) ang sa kaliwa. 0 = nakababa.
  //   UPPER: balikat -> siko, pataas at palabas (nasa gilid ng ulo ang siko)
  //   FORE:  siko -> kamay, pabalik papunta sa ibabaw ng ulo
  // TODO: i-verify sa PHIVOLCS/NDRRMC: sa ilalim ng mesa, dapat bang isang kamay ang nakahawak
  //   sa paa ng mesa (Hold On) at isa ang nasa ulo? Ngayon, dalawang kamay ang nasa ulo.
  ARM_UPPER: 0.28,       // haba ng upper arm (scale 1)
  ARM_FORE: 0.27,        // haba ng forearm (scale 1); 0.28 + 0.27 = 0.55, gaya ng dating braso
  COVER_UPPER: 160,
  COVER_FORE: 110,
  ARM_SPEED: 2.5,        // bilis ng pagtaas o pagbaba ng braso (0 hanggang 1 bawat segundo)

  init: function () {
    this.people = [];
    this.phase = 'calm';
    var location = LOCATIONS[this.data.location];
    this.config = location ? location.npcs : null;
    // Saang area nagsisimula ang mga NPC, at saang area ang Safe Zone
    this.startArea = location ? location.startArea : null;
    this.safeArea = location && location.safeZone ? location.safeZone.area : null;

    if (!this.config) {
      return;
    }
    if (this.config.modes && this.config.modes.indexOf(GAME_CONFIG.session.mode) === -1) {
      console.log('[npc] No NPCs in mode "' + GAME_CONFIG.session.mode + '".');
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

    var p;
    for (i = 0; i < list.length; i++) {
      person = list[i];
      if (areaName === this.startArea) {
        p = this.createPerson(person, person.start.x, person.start.z, person.start.pose);
        // Habang normal pa ang eksena: simulan ang onCalm (hal. paglalakad)
        if (this.phase === 'calm') {
          this.startList(p, person.onCalm);
        }
        this.people.push(p);
      } else if (areaName === this.safeArea && this.phase === 'after' && person.safeSpot) {
        // Nauna na silang lumikas: nakatayo na sa Safe Zone
        this.people.push(this.createPerson(person, person.safeSpot.x, person.safeSpot.z, 'stand'));
      }
    }
  },

  // Palitan ang listahan ng utos ng isang tao (kopya, para hindi magalaw ang config)
  startList: function (person, list) {
    person.list = list || [];
    person.queue = person.list.slice();
    person.command = null;
  },

  createPerson: function (config, x, z, pose) {
    var made = NpcBody.build(this.el, config);
    var root = made.root;

    var person = {
      config: config,
      el: root,
      x: x,
      z: z,
      pose: pose,
      y: 0,
      arms: this.buildArms(root, made.parts, config),
      cover: pose === 'crouch' ? 1 : 0,   // 0 = nakababa ang braso, 1 = nasa ulo
      list: [],          // ang buong listahan ngayon (para sa repeat)
      queue: [],         // mga utos na gagawin pa
      command: null,     // utos na ginagawa ngayon
      commandTime: 0     // segundo mula simula ng utos
    };
    person.y = this.poseY(person, pose);
    root.object3D.position.set(x, person.y, z);
    this.applyArms(person);
    return person;
  },

  // Palitan ang tuwid na braso ng braso na may siko (pivot sa balikat at sa siko).
  // Ibinabalik ang [{ side, upper, fore }] (side: 1 = kanan, -1 = kaliwa).
  buildArms: function (root, parts, config) {
    var s = config.scale || 1;
    var shader = GAME_CONFIG.graphics.shader;
    var arms = [];
    var sides = [['leftArm', -1], ['rightArm', 1]];
    var i, upper, elbow;
    for (i = 0; i < sides.length; i++) {
      parts[sides[i][0]].setAttribute('visible', false);

      upper = document.createElement('a-entity');      // pivot sa balikat
      upper.setAttribute('position', { x: 0.26 * s * sides[i][1], y: 1.345 * s, z: 0 });
      root.appendChild(upper);
      this.addArmBox(upper, s, this.ARM_UPPER, config.colors.shirt, shader);

      elbow = document.createElement('a-entity');      // pivot sa siko
      elbow.setAttribute('position', { x: 0, y: -this.ARM_UPPER * s, z: 0 });
      upper.appendChild(elbow);
      this.addArmBox(elbow, s, this.ARM_FORE, config.colors.skin, shader);

      arms.push({ side: sides[i][1], upper: upper, fore: elbow });
    }
    return arms;
  },

  // Box na nakababa mula sa pivot (kaya umiikot ito sa dulo, hindi sa gitna)
  addArmBox: function (pivot, s, length, color, shader) {
    var box = document.createElement('a-entity');
    box.setAttribute('geometry', { primitive: 'box', width: 0.1 * s, height: length * s, depth: 0.12 * s });
    box.setAttribute('material', { color: color, shader: shader });
    box.setAttribute('position', { x: 0, y: -length * s / 2, z: 0 });
    pivot.appendChild(box);
  },

  // Iikot ang braso ayon sa person.cover (0 hanggang 1)
  applyArms: function (person) {
    var toRad = Math.PI / 180;
    var i, arm;
    for (i = 0; i < person.arms.length; i++) {
      arm = person.arms[i];
      if (!arm.upper.object3D) {
        continue;   // hindi pa handa ang entity
      }
      arm.upper.object3D.rotation.z = arm.side * this.COVER_UPPER * person.cover * toRad;
      arm.fore.object3D.rotation.z = arm.side * this.COVER_FORE * person.cover * toRad;
    }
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
      // Kapag walang listahan para sa yugtong ito, ituloy lang ang ginagawa
      // (hal. naglalakad pa papunta sa Safe Zone nang matapos ang lindol)
      if (person.config[key]) {
        this.startList(person, person.config[key]);
      }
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

    // Unti-unting pagtaas ng braso sa ulo (kapag nakayuko) o pagbaba (kapag hindi)
    if (person.arms) {
      var targetCover = person.pose === 'crouch' ? 1 : 0;
      var armStep = this.ARM_SPEED * dt;
      if (person.cover !== targetCover) {
        if (Math.abs(targetCover - person.cover) <= armStep) {
          person.cover = targetCover;
        } else {
          person.cover += targetCover > person.cover ? armStep : -armStep;
        }
        this.applyArms(person);
      }
    }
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
    if (command.repeat) {
      // Ulitin ang listahan mula sa simula (ang "guard" sa updatePerson ang pumipigil
      // sa walang-katapusang ikot sa iisang frame)
      person.queue = person.list.slice();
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
    console.warn('[npc] Unknown command:', command);
    return true;
  }
});
