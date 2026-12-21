/*
  outside.js
  Config ng "Outside (street)": kalye sa harap ng school (greybox: simpleng hugis lang).
  Parehong format ng object gaya ng classroom.js (tingnan ang paliwanag doon).

  Iisang AREA lang ('street'), walang hagdan o fade.

  Sukat at direksyon (tingnan mula sa itaas, mga 30m x 28m):
    - x: -15 hanggang 15 (kaliwa -> kanan), z: -17 hanggang 11
    - Hilaga (z +6 hanggang +10): GUSALI ng school (2 palapag) at isang tindahan.
    - Bangketa sa harap ng gusali (z 3.5 hanggang 6). Dito nagsisimula ang player,
      nakaharap sa -z (papunta sa kalye at sa plaza).
    - 3 poste na may kable sa gilid ng bangketa (z 3.3).
    - Kalye (z -3 hanggang 3.5), at bangketa sa kabila (z -5 hanggang -3).
    - Timog-kaliwa: puno at pader na hollow block.
    - Timog-kanan: PLAZA (open area) na may Safe Zone. Malayo sa gusali, poste, puno, at pader.

  Mga ruta (para sa O2, kapag may hazard na):
    - Ligtas: tumawid agad palayo sa gusali at poste, diretso sa plaza.
    - Delikado: dumikit sa gusali (bintana at karatula), at dumaan malapit sa puno at pader.

  TODO: i-verify sa PHIVOLCS/NDRRMC ang tamang gawin kapag nasa labas habang lumilindol
  (tingnan ang "Listahan ng i-verify (Labas ng building)" sa ROADMAP.md).
*/
(function () {

  var street = [];
  function add(obj) {
    street.push(obj);
  }

  // ---------- Lupa, kalye, at bangketa ----------
  add({ id: 'ground', position: [0, -0.05, -3], size: [32, 0.1, 28], color: '#8DAA6B' });
  add({ id: 'street-road', position: [0, 0.005, 0.25], size: [30, 0.01, 6.5], color: '#4A4A4A', shader: 'flat' });
  add({ id: 'sidewalk-north', position: [0, 0.02, 4.75], size: [30, 0.04, 2.5], color: '#BDBDBD' });
  add({ id: 'sidewalk-south', position: [0, 0.02, -4], size: [30, 0.04, 2], color: '#BDBDBD' });

  // Puting guhit sa gitna ng kalye
  var dashX = [-12, -6, 0, 6, 12];
  var i;
  for (i = 0; i < dashX.length; i++) {
    add({ id: 'road-line-' + (i + 1), position: [dashX[i], 0.012, 0.25], size: [2.5, 0.01, 0.15],
          color: '#FFFFFF', shader: 'flat' });
  }

  // ---------- Gusali ng school (2 palapag, 6m ang taas) ----------
  add({ id: 'school-building', position: [-4, 3, 8], size: [20, 6, 4], color: '#E8E2B8', solid: true });
  add({ id: 'school-floor-line', position: [-4, 3, 5.97], size: [20, 0.15, 0.06], color: '#BCAAA4' });
  add({ id: 'school-door', position: [-4, 1.2, 5.97], size: [1.6, 2.4, 0.04], color: '#5D4037' });

  // Mga bintana (2 hilera). Gagamitin ng hazard na "bubog" sa O2.
  var windowX = [-12, -8, 0, 4];
  var windowY = [1.6, 4.4];
  var r, n = 0;
  for (r = 0; r < windowY.length; r++) {
    for (i = 0; i < windowX.length; i++) {
      n++;
      add({ id: 'school-window-' + n, position: [windowX[i], windowY[r], 5.97], size: [1.6, 1.2, 0.04],
            color: '#B3E5FC', shakes: true, shakeAmount: 0.008 });
    }
  }

  // Karatula ng school (bilingual). Nakaharap sa kalye (-z), kaya naka-rotate ng 180.
  add({ id: 'school-sign', position: [-4, 5.4, 5.94], size: [4, 0.7, 0.06], color: '#1A237E',
        shakes: true, shakeAmount: 0.02 });
  add({ id: 'school-sign-text', shape: 'text', text: 'SCHOOL / PAARALAN', position: [-4, 5.4, 5.9],
        rotation: [0, 180, 0], width: 3.6, wrapCount: 18, color: '#FFFFFF' });

  // ---------- Tindahan sa tabi ng school (1 palapag) ----------
  add({ id: 'store-building', position: [11, 1.75, 8.5], size: [6, 3.5, 3], color: '#FFE0B2', solid: true });
  add({ id: 'store-window', position: [11, 1.3, 6.97], size: [3, 1.4, 0.04], color: '#B3E5FC',
        shakes: true, shakeAmount: 0.008 });
  // Karatula ng tindahan. Gagamitin ng hazard na "nahuhulog na karatula" sa O2.
  add({ id: 'store-sign', position: [11, 3.0, 6.9], size: [4, 0.6, 0.1], color: '#C62828',
        shakes: true, shakeAmount: 0.03 });
  add({ id: 'store-sign-text', shape: 'text', text: 'STORE / TINDAHAN', position: [11, 3.0, 6.84],
        rotation: [0, 180, 0], width: 3.6, wrapCount: 18, color: '#FFFFFF' });

  // ---------- Mga poste ng kuryente at kable (gilid ng bangketa) ----------
  // Poste: 7m ang taas. Gagamitin ng hazard na "natutumbang poste" sa O2.
  var postX = [-10, -2, 6];
  for (i = 0; i < postX.length; i++) {
    add({ id: 'post-' + (i + 1), shape: 'cylinder', position: [postX[i], 3.5, 3.3], radius: 0.13, height: 7,
          color: '#9E9E9E', solid: true, shakes: true, shakeAmount: 0.03, shakePhase: 70 + i });
    add({ id: 'post-' + (i + 1) + '-arm', position: [postX[i], 6.7, 3.3], size: [1.2, 0.1, 0.1],
          color: '#757575', shakes: true, shakeAmount: 0.03, shakePhase: 70 + i });
  }
  // Mga kable sa pagitan ng mga poste (manipis na box)
  var wireY = [6.6, 6.3];
  for (r = 0; r < wireY.length; r++) {
    add({ id: 'wire-a-' + (r + 1), position: [-6, wireY[r], 3.3], size: [8, 0.03, 0.03], color: '#212121',
          shakes: true, shakeAmount: 0.06, shakePhase: 80 });
    add({ id: 'wire-b-' + (r + 1), position: [2, wireY[r], 3.3], size: [8, 0.03, 0.03], color: '#212121',
          shakes: true, shakeAmount: 0.06, shakePhase: 81 });
  }

  // ---------- Puno at pader (timog-kaliwa) ----------
  add({ id: 'tree-trunk', shape: 'cylinder', position: [-7, 1.5, -6.5], radius: 0.25, height: 3,
        color: '#6D4C41', solid: true, shakes: true, shakeAmount: 0.01, shakePhase: 90 });
  add({ id: 'tree-leaves', shape: 'cylinder', position: [-7, 3.8, -6.5], radius: 1.6, height: 2.2,
        color: '#4E7D3A', shakes: true, shakeAmount: 0.05, shakePhase: 90 });
  // Sanga na mahuhulog (hazard)
  add({ id: 'tree-branch', position: [-5.8, 3.0, -6.0], size: [1.8, 0.15, 0.15], color: '#5D4037',
        shakes: true, shakeAmount: 0.06, shakePhase: 90 });
  // Pader na hollow block (2.2m ang taas)
  add({ id: 'block-wall', position: [-9.5, 1.1, -9], size: [11, 2.2, 0.2], color: '#B0A999',
        solid: true, shakes: true, shakeAmount: 0.01 });

  // ---------- Plaza (open area) at Safe Zone (timog-kanan) ----------
  add({ id: 'plaza', position: [7, 0.015, -11], size: [12, 0.03, 8], color: '#CFC8B8' });
  // Nakatago ang marker ng Safe Zone hanggang lumitaw ito (tingnan ang safeZone.activate).
  // Bago iyon, ordinaryong plaza (open area) lang ito.
  add({ id: 'safe-zone-floor', position: [7, 0.035, -11], size: [6, 0.02, 6], color: '#43A047', shader: 'flat', hidden: true });
  add({ id: 'safe-zone-post', position: [7, 0.9, -14.35], size: [0.1, 1.8, 0.1], color: '#5D4037', hidden: true });
  add({ id: 'safe-zone-board', position: [7, 2.2, -14.3], size: [3.2, 0.9, 0.08], color: '#1B5E20', hidden: true });
  add({ id: 'safe-zone-text', shape: 'text', text: 'EVACUATION AREA\nLIGTAS NA LUGAR',
        position: [7, 2.2, -14.25], width: 3, wrapCount: 16, color: '#FFFFFF', hidden: true });

  // ---------- Mga nakatagong hazard (lalabas habang lumilindol) ----------
  // Bubog sa bangketa sa harap ng school (mula sa mga bintana)
  add({ id: 'school-glass-floor', position: [-4, 0.045, 5.35], size: [20, 0.01, 1.2], color: '#E1F5FE',
        shader: 'flat', hidden: true });
  // Kableng nahulog sa gilid ng kalye (sa pagitan ng post-1 at post-2)
  add({ id: 'wire-down-a', position: [-6, 0.03, 3.1], size: [8, 0.04, 0.05], color: '#212121', hidden: true });

  // ---------- Bakod sa paligid (para hindi lumabas sa mapa) ----------
  add({ id: 'fence-west', position: [-15, 0.5, -3], size: [0.1, 1, 28], color: '#8D8D8D', solid: true });
  add({ id: 'fence-east', position: [15, 0.5, -3], size: [0.1, 1, 28], color: '#8D8D8D', solid: true });
  add({ id: 'fence-south', position: [0, 0.5, -17], size: [30, 1, 0.1], color: '#8D8D8D', solid: true });
  add({ id: 'fence-north', position: [0, 0.5, 11], size: [30, 1, 0.1], color: '#8D8D8D', solid: true });

  // =====================================================================
  // CONFIG NG LUGAR
  // =====================================================================
  LOCATIONS.outside = {
    name: 'Outside (street)',
    startArea: 'street',

    areas: {
      street: {
        objects: street,
        // Simula ng player: sa bangketa sa harap ng pinto ng school, nakaharap sa kalye
        playerStart: { x: -4, z: 4.8 },
        exits: []
      }
    },

    // Lindol (segundo). Pareho muna sa Classroom.
    earthquake: {
      calmDuration: 120,          // 2 minuto (desisyon ng team, 2026-12-22)
      rampUp: 3,
      peakDuration: 20,
      rampDown: 5,
      sounds: {
        // Opsyonal: idagdag ang 'streetAmbience' sa GAME_CONFIG.audio.sounds kapag
        // nailagay na ang assets/audio/street-ambience.mp3. Habang wala, tahimik lang.
        calm: 'streetAmbience',
        start: 'alarm',
        loop: 'rumble'
      }
      // TODO: i-verify kung may alarm/siren sa labas, o ang yanig lang ang hudyat.
    },

    // Walang mesa sa labas
    coverZones: [],

    // Mga hazard habang lumilindol (parehong format ng classroom.js; tingnan ang hazard.js).
    // at = segundo mula simula ng lindol. Lindol: 0-3s ramp up, 3-23s peak, 23-28s ramp down.
    // TODO: i-verify sa PHIVOLCS/NDRRMC kung tama at makatotohanan ang mga hazard na ito.
    hazards: [
      {
        // Bumabagsak na bubog mula sa mga bintana ng school, sa bangketa sa harap
        id: 'school-glass', area: 'street', at: 8, sound: 'glassBreak',
        hide: ['school-window-1', 'school-window-2', 'school-window-3', 'school-window-4',
               'school-window-5', 'school-window-6', 'school-window-7', 'school-window-8'],
        show: ['school-glass-floor'],
        hitZone: { minX: -14, maxX: 6, minZ: 4.6, maxZ: 6 },
        hitMessage: 'You were hit by glass from the windows!',
        afterZone: { minX: -14, maxX: 6, minZ: 4.6, maxZ: 6 },
        zoneMessage: 'Broken glass! Stay away from the building.',
        zoneSummary: 'Walked over broken glass by the building.'
      },
      {
        // Nahuhulog na karatula ng tindahan
        id: 'store-sign', area: 'street', at: 12, sound: 'crash',
        fall: { object: 'store-sign', position: [11, 0.06, 6.3], rotation: [90, 0, 0], duration: 0.6 },
        hide: ['store-sign-text'],
        hitZone: { minX: 8.8, maxX: 13.2, minZ: 5.5, maxZ: 7 },
        hitMessage: 'A falling sign hit you!'
      },
      {
        // Natutumbang poste (post-1), pahiga sa kalye
        id: 'falling-post', area: 'street', at: 16, sound: 'crash',
        fall: { object: 'post-1', position: [-10, 0.13, -0.2], rotation: [90, 0, 0], duration: 0.9 },
        hide: ['post-1-arm'],
        collider: { id: 'post-1', minX: -10.13, maxX: -9.87, minZ: -3.7, maxZ: 3.3 },
        hitZone: { minX: -10.8, maxX: -9.2, minZ: -3.7, maxZ: 3.6 },
        hitMessage: 'The falling post hit you!'
      },
      {
        // Kasabay ng poste: nahuhulog ang kable sa pagitan ng post-1 at post-2
        id: 'fallen-wires', area: 'street', at: 16.3,
        hide: ['wire-a-1', 'wire-a-2'],
        show: ['wire-down-a'],
        hitZone: { minX: -10.3, maxX: -1.7, minZ: 2.6, maxZ: 4.0 },
        hitMessage: 'You were hit by falling wires!',
        afterZone: { minX: -10.3, maxX: -1.7, minZ: 2.6, maxZ: 4.0 },
        zoneMessage: 'Fallen wires! Stay away!',
        zoneSummary: 'Walked near fallen electric wires.'
      },
      {
        // Gumuguhong pader na hollow block (bumabagsak pa-hilaga, papunta sa puno)
        id: 'wall-collapse', area: 'street', at: 20, sound: 'crash',
        fall: { object: 'block-wall', position: [-9.5, 0.1, -7.9], rotation: [90, 0, 0], duration: 0.7 },
        collider: { id: 'block-wall', minX: -15, maxX: -4, minZ: -9, maxZ: -6.8 },
        hitZone: { minX: -15, maxX: -4, minZ: -9.1, maxZ: -6.6 },
        hitMessage: 'The collapsing wall hit you!'
      },
      {
        // Nahuhulog na sanga ng puno
        id: 'tree-branch', area: 'street', at: 22, sound: 'crash',
        fall: { object: 'tree-branch', position: [-5.6, 0.08, -5.4], rotation: [0, 30, 0], duration: 0.5 },
        hitZone: { minX: -8.8, maxX: -5.2, minZ: -8.3, maxZ: -4.7 },
        hitMessage: 'A falling branch hit you!'
      }
    ],

    // Mga lugar na bawal lapitan habang lumilindol (tingnan ang js/components/danger-zones.js).
    // Kapag pumasok ang player: pulang warning, at itatala bilang pagkakamali (isang beses bawat zone).
    // after = ilang segundo mula simula ng lindol bago bantayan (oras para makalayo).
    // TODO: i-verify sa PHIVOLCS/NDRRMC kung gaano kalayo dapat sa gusali, poste, puno, at pader.
    dangerZones: [
      { id: 'near-building', area: 'street', after: 5, minX: -14.5, maxX: 14.5, minZ: 3.8, maxZ: 7,
        message: 'Move away from the building!',
        summary: 'Stayed near the building during the earthquake.' },
      { id: 'near-post-1', area: 'street', after: 3, minX: -11.5, maxX: -8.5, minZ: 1.8, maxZ: 4.8,
        message: 'Stay away from the post and wires!',
        summary: 'Went near an electric post.' },
      { id: 'near-post-2', area: 'street', after: 3, minX: -3.5, maxX: -0.5, minZ: 1.8, maxZ: 4.8,
        message: 'Stay away from the post and wires!',
        summary: 'Went near an electric post.' },
      { id: 'near-post-3', area: 'street', after: 3, minX: 4.5, maxX: 7.5, minZ: 1.8, maxZ: 4.8,
        message: 'Stay away from the post and wires!',
        summary: 'Went near an electric post.' },
      { id: 'near-tree', area: 'street', after: 0, minX: -9, maxX: -5, minZ: -8.5, maxZ: -4.5,
        message: 'Stay away from the tree!',
        summary: 'Went near a tree.' },
      { id: 'near-wall', area: 'street', after: 0, minX: -15, maxX: -4, minZ: -10.5, maxZ: -6.5,
        message: 'Stay away from the wall!',
        summary: 'Went near a concrete wall.' }
    ],

    // Mga NPC: 3 tao sa kalye na gumagawa ng tamang aksyon (halimbawa para sa player).
    // Tingnan ang js/components/npc.js. Iisa lang ang area, kaya sila mismo ang naglalakad
    // papunta sa plaza at doon na nananatili (walang onAfter = itutuloy ang ginagawa).
    // Ang mga ruta ay umiiwas sa lahat ng dangerZones at hazard sa itaas.
    // Naglalakad sila papunta sa open area habang lumilindol (tugma sa PHIVOLCS ayon sa mga ulat).
    // TODO: i-verify: mag-DROP ba sila pagdating sa open area? (tingnan ang warnings sa ibaba)
    npcs: {
      modes: ['training'],     // sa Training mode lang lalabas
      walkSpeed: 1.0,
      crouchSpeed: 0.5,
      people: [
        {
          // Estudyante na naghihintay sa labas ng school (kaliwa ng player)
          id: 'student', scale: 0.9,
          colors: { shirt: '#FFFFFF', pants: '#1A237E', skin: '#B97A57', hair: '#212121' },
          start: { x: -8, z: 5.0, pose: 'stand' },
          // Lalayo sa gusali (sa pagitan ng post-1 at post-2), tatawid, at pupunta sa plaza
          onShaking: [
            { wait: 0.5 }, { to: [-6.5, 1.0] }, { to: [-3, -3] }, { to: [7.2, -13.2] }
          ]
        },
        {
          // Mamimili sa harap ng tindahan (naglalakad nang pabalik-balik)
          id: 'shopper', scale: 1.0,
          colors: { shirt: '#AD1457', pants: '#5D4037', skin: '#D2A07A', hair: '#3E2723' },
          start: { x: 11, z: 5.0, pose: 'stand' },
          onCalm: [
            { to: [12.5, 5.0] }, { wait: 3 }, { to: [9.5, 5.0] }, { wait: 3 }, { repeat: true }
          ],
          // Lalayo sa tindahan (malayo sa post-3), tatawid, at pupunta sa plaza
          onShaking: [
            { wait: 1 }, { to: [11, 1.0] }, { to: [8.5, -10] }, { to: [8.5, -12.5] }
          ]
        },
        {
          // Taong naglalakad sa bangketa sa kabila ng kalye (malayo sa puno)
          id: 'walker', scale: 1.0,
          colors: { shirt: '#1565C0', pants: '#424242', skin: '#C68E6A', hair: '#212121' },
          start: { x: 2, z: -4.2, pose: 'stand' },
          onCalm: [
            { to: [10, -4.2] }, { wait: 2 }, { to: [-2, -4.2] }, { wait: 2 }, { repeat: true }
          ],
          onShaking: [
            { wait: 1.5 }, { to: [6, -12.8] }
          ]
        }
      ]
    },

    // Scoring sa labas (inaprubahan ng team). Listahan ng criteria (tingnan ang scoring.js).
    // Ang mga danger zone at hazard ay may sariling mensahe na sa result screen, kaya
    // walang dagdag na mensahe ang "avoidMistakes" dito.
    // TODO: i-verify sa PHIVOLCS/NDRRMC ang mga tamang aksyon na binibigyan ng puntos.
    scoring: {
      criteria: [
        // Lumayo agad sa gusali (hindi naabutan ng bubog o nahulog na karatula)
        { id: 'leftBuilding', type: 'avoidMistakes', points: 20,
          ids: ['near-building', 'school-glass-hit', 'school-glass-zone', 'store-sign-hit'] },
        // Hindi lumapit sa poste, kable, puno, at pader
        { id: 'avoidedHazards', type: 'avoidMistakes', points: 30,
          ids: ['near-post-1', 'near-post-2', 'near-post-3', 'near-tree', 'near-wall',
                'falling-post-hit', 'fallen-wires-hit', 'fallen-wires-zone',
                'wall-collapse-hit', 'tree-branch-hit'] },
        // Nakarating sa open area
        { type: 'reachSafeZone', points: 30, message: 'Did not reach the open area in time.' },
        // Bilis ng pagdating sa open area mula simula ng lindol.
        // Mga 14 s ang pinakamaikling lakad mula sa simula; 28 s = tapos na ang lindol.
        { type: 'reachSpeed', points: 10, fullSeconds: 20, halfSeconds: 28 },
        // Nanatili sa open area hanggang matapos ang lindol
        { type: 'stayInZone', points: 10, leftMessage: 'Left the open area while it was still shaking.' }
      ],
      // Isang tip sa result screen: ang unang tugma mula sa itaas (pinakamahalagang aral muna).
      // Galing lang sa mga warning na nasa laro na. TODO: i-verify sa PHIVOLCS/NDRRMC kasama ng warnings.
      tips: [
        { criteria: 'leftBuilding', message: 'Tip: Move away from buildings and glass right away.' },
        { criteria: 'avoidedHazards', message: 'Tip: Stay away from posts, wires, trees, and walls.' },
        { criteria: 'reachSafeZone', message: 'Tip: Go to an open area, away from buildings.' },
        { criteria: 'stayInZone', message: 'Tip: Stay in the open area until the shaking stops.' },
        { criteria: 'reachSpeed', message: 'Tip: Go to the open area right away.' }
      ],
      perfectTip: 'Tip: Try Test mode next (no hints).',
      // Walang dagdag na bawas: kasama na sa criteria sa itaas ang mga hazard at danger zone
      hazardPenalty: 0,
      dangerPenalty: 0,
      timeLimit: 180,
      resultDelay: 2.5,
      feedback: [
        { minPercent: 90, message: 'Excellent! You are ready for an earthquake.' },
        { minPercent: 60, message: 'Good job, but some things need work.' },
        { minPercent: 0, message: 'Try again. Go to an open area, away from danger.' }
      ]
    },

    // Safe Zone: ang plaza (open area)
    // Pagpunta sa open area HABANG lumilindol: tugma sa payo ng PHIVOLCS ayon sa mga ulat
    //   (Inquirer, Rappler): "move in an open area and stay away from trees, power lines,
    //   posts, and concrete structures". Pareho rin ang CDC at ShakeOut.
    // TODO: i-verify: kunin ang opisyal na PHIVOLCS/NDRRMC na dokumento para i-cite sa papel.
    safeZone: {
      area: 'street',
      minX: 4, maxX: 10, minZ: -14, maxZ: -8,
      message: 'You reached the Safe Zone!',
      sound: 'safeZone',
      mistakeDuringQuake: false,
      // Lilitaw ang Safe Zone kasabay ng warning na "Go to the Safe Zone" (after, delay 1).
      // Habang lumilindol, open area pa lang ang plaza (may puntos pa rin ang pagpunta rito).
      activate: { phase: 'after', delay: 1 },
      markerIds: ['safe-zone-floor', 'safe-zone-post', 'safe-zone-board', 'safe-zone-text'],
      // Rescuer sa kaliwang gilid ng Safe Zone (galing dito ang player mula sa kalye)
      rescuer: {
        id: 'rescuer', position: [2.6, -9.5], scale: 1.05,
        message: 'SAFE ZONE HERE!\nDITO!',
        colors: { shirt: '#FF6D00', pants: '#263238', skin: '#C68E6A', hair: '#212121' },
        stripeColor: '#FFEB3B'
      }
    },

    // Mga warning at hint (maikli: 1 hanggang 2 linya, hanggang 44 na character)
    // Unang aksyon sa labas: lumayo sa gusali (at salamin), poste, kable, puno, at pader, at
    //   pumunta sa open area. Tugma sa payo ng PHIVOLCS ayon sa mga ulat (tingnan ang safeZone).
    // TODO: i-verify: mag-DROP at takpan ba ang ulo pagdating sa open area? (Sinasabi ito ng
    //   CDC at ShakeOut, pero hindi ng PHIVOLCS sa mga nakitang ulat.) Kailangan ang opisyal na source.
    // modes: ['training'] = hint na hindi lalabas sa Test mode. Ang walang modes ay lalabas
    //   sa lahat ng mode (ang unang alert at ang "pumunta na sa Safe Zone").
    warnings: [
      { trigger: { type: 'phase', phase: 'shaking', delay: 0 }, type: 'danger',
        message: 'EARTHQUAKE! Move away from the building!', audio: 'voEarthquakeOutside' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 6 }, type: 'hint',
        modes: ['training'], message: 'Go to an open area, away from buildings.', audio: 'voOpenArea' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 11 }, type: 'danger',
        modes: ['training'], message: 'Stay away from posts, trees, and walls!', audio: 'voPostsTrees' },

      { trigger: { type: 'phase', phase: 'after', delay: 1 }, type: 'hint',
        message: 'The shaking stopped. Go to the Safe Zone.', audio: 'voGoSafeZone' },

      { trigger: { type: 'phase', phase: 'after', delay: 6 }, type: 'hint',
        modes: ['training'], message: 'Watch out for fallen wires and debris.', audio: 'voWires' }
    ]
  };
})();
