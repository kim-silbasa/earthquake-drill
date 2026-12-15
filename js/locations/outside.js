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
  // Pader na hollow block (2.2m ang taas)
  add({ id: 'block-wall', position: [-9.5, 1.1, -9], size: [11, 2.2, 0.2], color: '#B0A999',
        solid: true, shakes: true, shakeAmount: 0.01 });

  // ---------- Plaza (open area) at Safe Zone (timog-kanan) ----------
  add({ id: 'plaza', position: [7, 0.015, -11], size: [12, 0.03, 8], color: '#CFC8B8' });
  add({ id: 'safe-zone-floor', position: [7, 0.035, -11], size: [6, 0.02, 6], color: '#43A047', shader: 'flat' });
  add({ id: 'safe-zone-post', position: [7, 0.9, -14.35], size: [0.1, 1.8, 0.1], color: '#5D4037' });
  add({ id: 'safe-zone-board', position: [7, 2.2, -14.3], size: [3.2, 0.9, 0.08], color: '#1B5E20' });
  add({ id: 'safe-zone-text', shape: 'text', text: 'EVACUATION AREA\nLIGTAS NA LUGAR',
        position: [7, 2.2, -14.25], width: 3, wrapCount: 16, color: '#FFFFFF' });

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
      calmDuration: 150,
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

    // Mga hazard: sa O2 pa
    hazards: [],

    // PANSAMANTALANG scoring (O1): pagdating sa Safe Zone lang ang may puntos.
    // Papalitan ito ng tamang criteria sa O3. Ang 0 na puntos ay nilalaktawan ng scoring.js.
    scoring: {
      points: {
        firstAction: 0,
        cover: 0,
        holdUntilEnd: 0,
        safeEvacuation: 100,
        reactionSpeed: 0
      },
      reaction: { fullSeconds: 3, halfSeconds: 6 },
      hazardPenalty: 5,
      timeLimit: 180,
      resultDelay: 2.5,
      messages: {
        notReached: 'Did not reach the open area in time.'
      },
      feedback: [
        { minPercent: 90, message: 'Excellent! You are ready for an earthquake.' },
        { minPercent: 60, message: 'Good job, but some things need work.' },
        { minPercent: 0, message: 'Try again. Go to an open area, away from danger.' }
      ]
    },

    // Safe Zone: ang plaza (open area)
    // TODO: i-verify sa PHIVOLCS/NDRRMC na tama ang pumunta sa open area HABANG lumilindol pa.
    safeZone: {
      area: 'street',
      minX: 4, maxX: 10, minZ: -14, maxZ: -8,
      message: 'You reached the open area!',
      sound: 'safeZone',
      mistakeDuringQuake: false
    },

    // Mga warning (kumpleto sa O3)
    // TODO: i-verify sa PHIVOLCS/NDRRMC ang tamang unang aksyon sa labas
    //   (lumayo agad, o mag-DROP muna at takpan ang ulo?).
    warnings: [
      { trigger: { type: 'phase', phase: 'shaking', delay: 0 }, type: 'danger',
        message: 'EARTHQUAKE! Move away from the building!' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 6 }, type: 'hint',
        message: 'Go to the open area (green).' },

      { trigger: { type: 'phase', phase: 'after', delay: 1 }, type: 'hint',
        message: 'The shaking stopped. Stay in the open area.' }
    ]
  };
})();
