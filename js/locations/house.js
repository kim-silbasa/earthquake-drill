/*
  house.js
  Config ng House (greybox: simpleng hugis lang). Parehong format ng object gaya ng
  classroom.js (tingnan ang paliwanag doon).
  Walang kusina (desisyon ng team): sala at bedroom lang.

  May dalawang AREA. Isa lang ang naka-load kada pagkakataon; "fade" ang paglipat (pinto).
    1. house  : loob ng bahay (sala at bedroom), isang palapag
    2. street : harap ng bahay at kalye, kung nasaan ang Safe Zone (covered court)

  Sukat at direksyon ng bahay (tingnan mula sa itaas):
    - Loob: 10m (x: -5 hanggang 5) x 7m (z: -3.5 hanggang 3.5), 2.8m ang taas.
    - Kanluran (x -5 hanggang 1): SALA. May TV, sofa, display cabinet na may salamin,
      bintana, at matibay na dining table (Cover). Dito nagsisimula ang player,
      nakaharap sa -z (sa TV).
    - Silangan (x 1 hanggang 5): BEDROOM. May kama, matangkad na aparador, bintana, at
      matibay na study desk (Cover). Pinto sa pagitan ng sala at bedroom: z -0.5 hanggang 0.5.
    - Pinto sa harap: pader sa timog (z 3.5), x -3.5 hanggang -2.5, papunta sa kalye.

  Batayan ng tamang gawin sa bahay (tingnan ang "Listahan ng i-verify (House)" sa ROADMAP.md):
    - Duck, Cover, and Hold sa ilalim ng matibay na mesa (PHIVOLCS, NDRRMC)
    - Lumayo sa bintana, salamin, at mabibigat na bagay (OCD)
    - Pagkatapos ng lindol: pinakaligtas at pinakamabilis na daan palabas (PHIVOLCS, ayon sa ulat)
*/
(function () {

  // =====================================================================
  // AREA 1: LOOB NG BAHAY
  // =====================================================================
  var house = [];
  function add(obj) {
    house.push(obj);
  }

  // ---------- Sahig, kisame, at pader ----------
  add({ id: 'floor', position: [0, -0.05, 0], size: [10, 0.1, 7], color: '#C8B79E' });
  add({ id: 'ceiling', position: [0, 2.85, 0], size: [10, 0.1, 7], color: '#F5F5F5' });

  add({ id: 'wall-north', position: [0, 1.4, -3.55], size: [10.2, 2.8, 0.1], color: '#F0E6D2', solid: true });
  add({ id: 'wall-west', position: [-5.05, 1.4, 0], size: [0.1, 2.8, 7], color: '#F0E6D2', solid: true });
  add({ id: 'wall-east', position: [5.05, 1.4, 0], size: [0.1, 2.8, 7], color: '#F0E6D2', solid: true });
  // Pader sa timog, may pinto sa harap (x -3.5 hanggang -2.5, 2.2m ang taas)
  add({ id: 'wall-south-a', position: [-4.25, 1.4, 3.55], size: [1.5, 2.8, 0.1], color: '#F0E6D2', solid: true });
  add({ id: 'wall-south-b', position: [1.25, 1.4, 3.55], size: [7.5, 2.8, 0.1], color: '#F0E6D2', solid: true });
  add({ id: 'wall-south-top', position: [-3, 2.5, 3.55], size: [1, 0.6, 0.1], color: '#F0E6D2' });
  // Pader sa pagitan ng sala at bedroom (x 1), may pinto (z -0.5 hanggang 0.5)
  add({ id: 'wall-mid-a', position: [1, 1.4, -2], size: [0.1, 2.8, 3], color: '#E8DCC0', solid: true });
  add({ id: 'wall-mid-b', position: [1, 1.4, 2], size: [0.1, 2.8, 3], color: '#E8DCC0', solid: true });
  add({ id: 'wall-mid-top', position: [1, 2.5, 0], size: [0.1, 0.6, 1], color: '#E8DCC0' });

  // Sahig sa labas ng pinto sa harap (dito ang "exit")
  add({ id: 'doorstep', position: [-3, -0.05, 4.1], size: [1.2, 0.1, 1.1], color: '#9E9E9E' });

  // ---------- Sala ----------
  // TV sa patungan (matutumba sa H2)
  add({ id: 'tv-stand', position: [-1, 0.3, -3.2], size: [1.4, 0.6, 0.5], color: '#6D4C41', solid: true, shakes: true });
  add({ id: 'tv', position: [-1, 0.95, -3.25], size: [1.1, 0.65, 0.08], color: '#212121',
        shakes: true, shakeAmount: 0.02 });
  // Bintana sa pader sa hilaga (mababasag sa H2)
  add({ id: 'window-living', position: [-3, 1.5, -3.48], size: [1.6, 1.1, 0.04], color: '#B3E5FC',
        shakes: true, shakeAmount: 0.008 });
  // Display cabinet na may salamin, sa sulok (matutumba sa H2)
  add({ id: 'display-cabinet', position: [-4.4, 0.9, -3.2], size: [1.0, 1.8, 0.45], color: '#8D6E63',
        solid: true, shakes: true, shakeAmount: 0.025 });
  add({ id: 'display-cabinet-glass', position: [-4.4, 1.0, -2.97], size: [0.9, 1.4, 0.02], color: '#E1F5FE',
        shakes: true, shakeAmount: 0.025 });
  // Sofa at mababang center table (HINDI ligtas na taguan: mababa)
  add({ id: 'sofa', position: [-4.5, 0.25, 0.3], size: [0.9, 0.5, 2.2], color: '#5C6BC0', solid: true });
  add({ id: 'sofa-back', position: [-4.85, 0.7, 0.3], size: [0.2, 0.6, 2.2], color: '#3F51B5', solid: true });
  add({ id: 'center-table', position: [-3.3, 0.2, 0.3], size: [0.6, 0.4, 1.0], color: '#A1887F', solid: true });
  // Larawan sa pader sa itaas ng sofa (mahuhulog sa H2)
  add({ id: 'picture-frame', position: [-4.98, 1.9, 0.3], size: [0.04, 0.6, 0.9], color: '#FFB74D',
        shakes: true, shakeAmount: 0.03 });

  // Matibay na mesa (para sa Cover). Parehong sukat ng mesa sa Classroom.
  // TODO: i-verify sa PHIVOLCS/NDRRMC kung anong klaseng mesa sa bahay ang ligtas pagtaguan.
  function addTable(id, x, z, w, d, phase) {
    add({ id: id, position: [x, 0.73, z], size: [w, 0.05, d], color: '#5D4037',
          solid: true, crouchPassable: true, shakes: true, shakeAmount: 0.01, shakePhase: phase });
    var lx = w / 2 - 0.05, lz = d / 2 - 0.05;
    var legs = [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]];
    var k;
    for (k = 0; k < legs.length; k++) {
      add({ id: id + '-leg-' + (k + 1), position: [x + legs[k][0], 0.35, z + legs[k][1]],
            size: [0.06, 0.7, 0.06], color: '#4E342E', shakes: true, shakeAmount: 0.01, shakePhase: phase });
    }
  }
  addTable('dining-table', -1.5, 2.2, 1.4, 0.8, 130);

  // Ilaw sa kisame ng sala (kukurap sa H3)
  add({ id: 'light-living', position: [-2, 2.77, 0], size: [0.6, 0.05, 0.6], color: '#FFFFFF', shader: 'flat',
        shakes: true, shakeAmount: 0.03 });

  // ---------- Bedroom ----------
  add({ id: 'bed', position: [3.8, 0.25, 2.3], size: [1.4, 0.5, 2.0], color: '#ECEFF1', solid: true });
  add({ id: 'bed-blanket', position: [3.8, 0.52, 2.0], size: [1.42, 0.05, 1.3], color: '#26A69A' });
  add({ id: 'pillow', position: [3.8, 0.56, 3.0], size: [1.0, 0.12, 0.35], color: '#FFFFFF' });
  // Matangkad na aparador (matutumba sa H2)
  add({ id: 'wardrobe', position: [4.6, 1.0, -0.6], size: [0.7, 2.0, 1.2], color: '#795548',
        solid: true, shakes: true, shakeAmount: 0.025 });
  // Bintana sa pader sa silangan (mababasag sa H2)
  add({ id: 'window-bedroom', position: [4.98, 1.5, -2.3], size: [0.04, 1.1, 1.2], color: '#B3E5FC',
        shakes: true, shakeAmount: 0.008 });
  // Matibay na study desk (para sa Cover), sa pader sa hilaga
  addTable('study-desk', 2.6, -2.9, 1.2, 0.7, 131);
  // Ilaw sa kisame ng bedroom
  add({ id: 'light-bedroom', position: [3, 2.77, 0.5], size: [0.6, 0.05, 0.6], color: '#FFFFFF', shader: 'flat',
        shakes: true, shakeAmount: 0.03 });

  // =====================================================================
  // AREA 2: KALYE SA HARAP NG BAHAY
  // Harap ng bahay sa likod (z 4 hanggang 5). Nakaharap ang player sa -z, papunta sa court.
  // =====================================================================
  var street = [];
  function addStreet(obj) {
    street.push(obj);
  }
  var i;

  addStreet({ id: 'street-ground', position: [0, -0.05, -6], size: [26, 0.1, 24], color: '#8DAA6B' });
  addStreet({ id: 'street-road', position: [0, 0.005, -1.5], size: [26, 0.01, 4], color: '#4A4A4A', shader: 'flat' });
  // Harap ng bahay ng player, at bahay ng kapitbahay
  addStreet({ id: 'house-facade', position: [-2, 1.5, 4.5], size: [12, 3, 1], color: '#F0E6D2', solid: true });
  addStreet({ id: 'house-door', position: [-3, 1.1, 3.98], size: [1, 2.2, 0.05], color: '#6D4C41' });
  addStreet({ id: 'house-roof', position: [-2, 3.2, 4.5], size: [12.4, 0.4, 1.4], color: '#B71C1C' });
  addStreet({ id: 'neighbor-house', position: [9, 1.5, 6], size: [6, 3, 4], color: '#FFE0B2', solid: true });

  // Mga poste ng kuryente at kable (gilid ng kalye). Malayo sa court.
  var postX = [-7, 6];
  for (i = 0; i < postX.length; i++) {
    addStreet({ id: 'post-' + (i + 1), shape: 'cylinder', position: [postX[i], 3.5, 1.2], radius: 0.13, height: 7,
                color: '#9E9E9E', solid: true, shakes: true, shakeAmount: 0.03, shakePhase: 140 + i });
  }
  addStreet({ id: 'wire-1', position: [-0.5, 6.6, 1.2], size: [13, 0.03, 0.03], color: '#212121',
              shakes: true, shakeAmount: 0.06, shakePhase: 142 });

  // Covered court (open area). Ang Safe Zone ay nasa gitna.
  addStreet({ id: 'court-floor', position: [2, 0.01, -11], size: [10, 0.02, 9], color: '#B0855A', shader: 'flat' });
  addStreet({ id: 'court-line', position: [2, 0.025, -11], size: [10, 0.01, 0.08], color: '#FFFFFF', shader: 'flat' });

  // Bakod sa paligid (para hindi lumabas sa mapa)
  addStreet({ id: 'fence-west', position: [-13, 0.5, -6], size: [0.1, 1, 24], color: '#8D8D8D', solid: true });
  addStreet({ id: 'fence-east', position: [13, 0.5, -6], size: [0.1, 1, 24], color: '#8D8D8D', solid: true });
  addStreet({ id: 'fence-south', position: [0, 0.5, -18], size: [26, 1, 0.1], color: '#8D8D8D', solid: true });

  // Safe Zone: berdeng sahig at karatula. Nakatago hanggang lumitaw ang Safe Zone.
  addStreet({ id: 'safe-zone-floor', position: [2, 0.03, -10], size: [6, 0.02, 6], color: '#43A047', shader: 'flat', hidden: true });
  addStreet({ id: 'safe-zone-post', position: [2, 0.9, -13.35], size: [0.1, 1.8, 0.1], color: '#5D4037', hidden: true });
  addStreet({ id: 'safe-zone-board', position: [2, 2.2, -13.3], size: [3.2, 0.9, 0.08], color: '#1B5E20', hidden: true });
  addStreet({ id: 'safe-zone-text', shape: 'text', text: 'EVACUATION AREA\nLIGTAS NA LUGAR',
              position: [2, 2.2, -13.25], width: 3, wrapCount: 16, color: '#FFFFFF', hidden: true });

  // =====================================================================
  // CONFIG NG LUGAR
  // (H1: layout at basic na takbo. Ang hazards, NPC, at arrow ay sa H2 hanggang H4.)
  // =====================================================================
  LOCATIONS.house = {
    name: 'House',
    startArea: 'house',

    areas: {
      house: {
        objects: house,
        // Simula ng player: sa gitna ng sala, nakaharap sa TV
        playerStart: { x: -1.5, z: 0.3 },
        // Loob ng bahay. Paglabas dito habang lumilindol = pagkakamali.
        room: { minX: -5, maxX: 5, minZ: -3.5, maxZ: 3.5 },
        // Pinto sa harap. Gumagana lang kapag lumilindol na o tapos na.
        exits: [
          { id: 'front-door', minX: -3.5, maxX: -2.5, minZ: 3.7, maxZ: 4.6, to: 'street',
            spawn: { x: -3, z: 3.2 },
            quakeMistake: {
              id: 'exit-during-quake',
              message: 'Do not go outside while it is shaking!',
              summary: 'Went outside during the earthquake.'
            } }
        ]
      },
      street: {
        objects: street,
        playerStart: { x: -3, z: 3.2 },
        exits: []
      }
    },

    // Lindol (segundo). Pareho muna sa Classroom.
    earthquake: {
      calmDuration: 150,
      rampUp: 3,
      peakDuration: 20,
      rampDown: 5,
      sounds: {
        // Opsyonal: idagdag ang 'houseAmbience' sa GAME_CONFIG.audio.sounds kapag may
        // assets/audio/house-ambience.mp3 na. Habang wala, tahimik lang.
        calm: 'houseAmbience',
        start: 'alarm',
        loop: 'rumble'
      }
      // TODO: i-verify: may alarm ba sa bahay? (Baka ang yanig lang ang hudyat.)
    },

    // Mga matibay na mesa (Cover): dining table sa sala, study desk sa bedroom
    coverZones: [
      { id: 'dining-table', area: 'house', safe: true, minX: -2.2, maxX: -0.8, minZ: 1.8, maxZ: 2.6 },
      { id: 'study-desk', area: 'house', safe: true, minX: 2.0, maxX: 3.2, minZ: -3.25, maxZ: -2.55 }
    ],

    // Scoring: pareho muna sa Classroom (aayusin sa H3).
    scoring: {
      criteria: [
        { type: 'drop', points: 20, message: 'Did not DROP during the earthquake.' },
        { type: 'cover', points: 30, message: 'Did not take cover under a sturdy table.' },
        { type: 'holdUntilEnd', points: 20, message: 'Did not hold on until the shaking stopped.',
          stoodUpMessage: 'Stood up while it was still shaking.' },
        { type: 'safeEvacuation', points: 20, message: 'Did not reach the Safe Zone in time.' },
        { type: 'reactionSpeed', points: 10, fullSeconds: 3, halfSeconds: 6 }
      ],
      tips: [
        { criteria: 'drop', message: 'Tip: DROP as soon as the shaking starts.' },
        { criteria: 'cover', message: 'Tip: Take cover under a sturdy table.' },
        { criteria: 'holdUntilEnd', message: 'Tip: Hold on to the table until the shaking stops.' },
        { mistakes: ['left-room-during-quake', 'exit-during-quake'],
          message: 'Tip: Stay inside until the shaking stops.' },
        { criteria: 'safeEvacuation', message: 'Tip: When the shaking stops, go outside.' }
      ],
      perfectTip: 'Tip: Try Test mode next (no hints).',
      hazardPenalty: 5,
      timeLimit: 180,
      resultDelay: 2.5,
      feedback: [
        { minPercent: 90, message: 'Excellent! You are ready for an earthquake.' },
        { minPercent: 60, message: 'Good job, but some things need work.' },
        { minPercent: 0, message: 'Try again. Review Drop, Cover, Hold On.' }
      ]
    },

    // Safe Zone sa covered court (open area), malayo sa mga bahay, poste, at kable.
    safeZone: {
      area: 'street',
      minX: -1, maxX: 5, minZ: -13, maxZ: -7,
      message: 'You reached the safe area!',
      sound: 'safeZone',
      mistakeDuringQuake: true,
      activate: { phase: 'after', delay: 1 },
      markerIds: ['safe-zone-floor', 'safe-zone-post', 'safe-zone-board', 'safe-zone-text'],
      // Barangay tanod sa kanang gilid ng Safe Zone
      rescuer: {
        id: 'rescuer', position: [6.5, -10], scale: 1.05,
        message: 'SAFE ZONE HERE!\nDITO!',
        colors: { shirt: '#FF6D00', pants: '#263238', skin: '#C68E6A', hair: '#212121' },
        stripeColor: '#FFEB3B'
      }
    },

    // Mga warning (basic muna; dadagdagan sa H2 at H3). Hanggang 44 na character.
    warnings: [
      { trigger: { type: 'phase', phase: 'shaking', delay: 0 }, type: 'danger',
        message: 'EARTHQUAKE! DROP, COVER, and HOLD ON!' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 4 }, type: 'hint', onlyIf: 'notDropped',
        modes: ['training'], message: 'Press X to DROP.' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 7 }, type: 'hint', onlyIf: 'notCovered',
        modes: ['training'], message: 'Take cover under a sturdy table.' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 15 }, type: 'hint', onlyIf: 'coveredNotHolding',
        modes: ['training'], message: 'Hold on to the table! (Hold O)' },

      { trigger: { type: 'phase', phase: 'after', delay: 1 }, type: 'hint',
        message: 'The shaking stopped. Go to the open court.' }
    ]
  };
})();
