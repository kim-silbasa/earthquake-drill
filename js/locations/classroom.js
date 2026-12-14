/*
  classroom.js
  Config ng Classroom (greybox: simpleng hugis lang, wala pang .glb).

  Sukat at direksyon (tingnan mula sa itaas):
    - Classroom: 8m (x: -4 hanggang 4) x 6m (z: -3 hanggang 3), 3m ang taas.
    - Harap ng klase (pisara) = z -3. Doon nakaharap ang player sa simula.
    - Bintana = pader sa kaliwa (x -4).
    - Dalawang pinto = pader sa kanan (x 4): pinto sa harap (z -2) at pinto sa likod (z 2).
    - Pasilyo = sa labas ng mga pinto (x 4 hanggang 6), may barandilya.
    - Nasa 2nd floor ang classroom; ang lupa ay nasa y -3.

  Bawat object:
    id        (opsyonal) pangalan, para mahanap sa susunod na milestone
    shape     'box' (default), 'cylinder', o 'triangle'
    position  [x, y, z] = GITNA ng object
    size      [lapad (x), taas (y), lalim (z)] para sa box
    radius, height   para sa cylinder
    vertices  para sa triangle (tatlong "x y z")
    rotation  (opsyonal) [x, y, z] sa degrees. Huwag gamitin sa solid na object.
    color     kulay
    shader    (opsyonal) 'flat' o 'standard'
    solid     true = hindi madadaanan ng player (collision)
    crouchPassable  true = madadaanan kapag naka-DROP (hal. ilalim ng mesa)
    shakes    true = yumayanig kapag lumilindol
    shakeAmount  (opsyonal) layo ng yanig sa metro (default: GAME_CONFIG.earthquake.objectShakeAmount)
    shakePhase   (opsyonal) parehong numero = sabay ang yanig (hal. upuan at sandalan nito)
*/
(function () {
  var objects = [];

  function add(obj) {
    objects.push(obj);
  }

  // ---------- Sahig, kisame, at pader ----------
  add({ id: 'floor', position: [0, -0.05, 0], size: [8, 0.1, 6], color: '#C8B79E' });
  add({ id: 'ceiling', position: [0, 3.05, 0], size: [8, 0.1, 6], color: '#F5F5F5' });

  add({ id: 'wall-front', position: [0, 1.5, -3.05], size: [8.2, 3, 0.1], color: '#E8E2B8', solid: true });
  add({ id: 'wall-back', position: [0, 1.5, 3.05], size: [8.2, 3, 0.1], color: '#E8E2B8', solid: true });
  add({ id: 'wall-window', position: [-4.05, 1.5, 0], size: [0.1, 3, 6], color: '#E8E2B8', solid: true });

  // Pader na may dalawang pinto (x 4). Bawat pinto: 1m ang lapad, 2.1m ang taas.
  add({ id: 'wall-door-a', position: [4.05, 1.5, -2.8], size: [0.1, 3, 0.6], color: '#E8E2B8', solid: true });
  add({ id: 'wall-door-b', position: [4.05, 1.5, 0], size: [0.1, 3, 3], color: '#E8E2B8', solid: true });
  add({ id: 'wall-door-c', position: [4.05, 1.5, 2.8], size: [0.1, 3, 0.6], color: '#E8E2B8', solid: true });
  add({ id: 'door-front-top', position: [4.05, 2.55, -2], size: [0.1, 0.9, 1], color: '#E8E2B8' });
  add({ id: 'door-back-top', position: [4.05, 2.55, 2], size: [0.1, 0.9, 1], color: '#E8E2B8' });

  // ---------- Pasilyo ----------
  add({ id: 'hall-floor', position: [5.05, -0.05, 0], size: [2.1, 0.1, 12], color: '#B0BEC5' });
  add({ id: 'hall-roof', position: [5.05, 3.05, 0], size: [2.1, 0.1, 12], color: '#ECEFF1' });
  add({ id: 'hall-railing', position: [6.05, 0.5, 0], size: [0.1, 1, 12], color: '#78909C', solid: true });
  // Pader ng katabing classroom (sa magkabilang dulo ng pasilyo)
  add({ id: 'hall-wall-north', position: [4.05, 1.5, -4.55], size: [0.1, 3, 2.9], color: '#D7CCC8', solid: true });
  add({ id: 'hall-wall-south', position: [4.05, 1.5, 4.55], size: [0.1, 3, 2.9], color: '#D7CCC8', solid: true });
  // Sarado muna ang dulo ng pasilyo. Sa M6, dito ilalagay ang hagdan.
  add({ id: 'hall-end-north', position: [5.05, 1.5, -6.05], size: [2.1, 3, 0.1], color: '#D7CCC8', solid: true });
  add({ id: 'hall-end-south', position: [5.05, 1.5, 6.05], size: [2.1, 3, 0.1], color: '#D7CCC8', solid: true });

  // Lupa sa ibaba (makikita mula sa barandilya)
  add({ id: 'ground', position: [0, -3.05, 0], size: [40, 0.1, 40], color: '#9CB37A' });

  // ---------- Harap ng klase ----------
  add({ id: 'blackboard', position: [0, 1.5, -2.97], size: [3, 1.2, 0.04], color: '#2E5E3E' });
  add({ id: 'clock', shape: 'cylinder', position: [0, 2.5, -2.97], radius: 0.18, height: 0.03,
        rotation: [90, 0, 0], color: '#FFFFFF', shakes: true, shakeAmount: 0.01 });
  add({ id: 'teacher-desk', position: [-2.2, 0.38, -2.1], size: [1.2, 0.75, 0.6], color: '#8D6E63',
        solid: true, shakes: true });

  // Bandila ng Pilipinas (pinasimple: asul, pula, at puting tatsulok)
  add({ id: 'flag-blue', position: [2.6, 2.05, -2.98], size: [0.9, 0.25, 0.02], color: '#0038A8' });
  add({ id: 'flag-red', position: [2.6, 1.8, -2.98], size: [0.9, 0.25, 0.02], color: '#CE1126' });
  add({ id: 'flag-white', shape: 'triangle', position: [2.15, 1.925, -2.965],
        vertices: ['0 0.25 0', '0 -0.25 0', '0.433 0 0'], color: '#FFFFFF' });

  // ---------- Mga armchair (12: 4 na hanay x 3 na hilera) ----------
  var columnsX = [-2.4, -0.8, 0.8, 2.4];
  var rowsZ = [-1.2, 0, 1.2];
  var c, r, x, z, n;
  for (r = 0; r < rowsZ.length; r++) {
    for (c = 0; c < columnsX.length; c++) {
      x = columnsX[c];
      z = rowsZ[r];
      n = r * columnsX.length + c + 1;
      // Parehong shakePhase (n) ang upuan at sandalan para sabay silang yumanig
      add({ id: 'armchair-' + n + '-seat', position: [x, 0.22, z], size: [0.45, 0.44, 0.45],
            color: '#A1887F', solid: true, shakes: true, shakePhase: n });
      add({ id: 'armchair-' + n + '-back', position: [x, 0.67, z + 0.2], size: [0.45, 0.46, 0.05],
            color: '#8D6E63', shakes: true, shakePhase: n });
    }
  }

  // ---------- Matibay na mesa (para sa Cover sa M4) ----------
  // TODO: i-verify sa PHIVOLCS/NDRRMC kung anong klaseng mesa ang ligtas pagtaguan.
  // Hindi madadaanan kapag nakatayo; makakapasok sa ilalim kapag naka-DROP (crouchPassable).
  // shakePhase 50 sa lahat ng bahagi para sabay ang yanig ng buong mesa
  add({ id: 'cover-table', position: [0, 0.73, 2.45], size: [1.4, 0.05, 0.8], color: '#5D4037',
        solid: true, crouchPassable: true, shakes: true, shakeAmount: 0.01, shakePhase: 50 });
  add({ id: 'cover-table-leg-1', position: [-0.65, 0.35, 2.1], size: [0.06, 0.7, 0.06], color: '#4E342E',
        shakes: true, shakeAmount: 0.01, shakePhase: 50 });
  add({ id: 'cover-table-leg-2', position: [0.65, 0.35, 2.1], size: [0.06, 0.7, 0.06], color: '#4E342E',
        shakes: true, shakeAmount: 0.01, shakePhase: 50 });
  add({ id: 'cover-table-leg-3', position: [-0.65, 0.35, 2.8], size: [0.06, 0.7, 0.06], color: '#4E342E',
        shakes: true, shakeAmount: 0.01, shakePhase: 50 });
  add({ id: 'cover-table-leg-4', position: [0.65, 0.35, 2.8], size: [0.06, 0.7, 0.06], color: '#4E342E',
        shakes: true, shakeAmount: 0.01, shakePhase: 50 });

  // ---------- Likod at gilid ----------
  add({ id: 'bookshelf', position: [-3.3, 0.9, 2.8], size: [1, 1.8, 0.35], color: '#6D4C41',
        solid: true, shakes: true, shakeAmount: 0.03 });
  add({ id: 'bulletin-board', position: [1.8, 1.6, 2.98], size: [1.6, 1, 0.03], color: '#C19A6B' });

  // Bintana at kurtina (sa pader sa kaliwa)
  add({ id: 'window-1', position: [-3.98, 1.7, -1.3], size: [0.04, 1.2, 1.6], color: '#B3E5FC',
        shakes: true, shakeAmount: 0.008 });
  add({ id: 'window-2', position: [-3.98, 1.7, 1.3], size: [0.04, 1.2, 1.6], color: '#B3E5FC',
        shakes: true, shakeAmount: 0.008 });
  add({ id: 'curtain-1', position: [-3.94, 1.75, -2.2], size: [0.03, 1.4, 0.4], color: '#5C6BC0',
        shakes: true, shakeAmount: 0.04 });
  add({ id: 'curtain-2', position: [-3.94, 1.75, 0.4], size: [0.03, 1.4, 0.4], color: '#5C6BC0',
        shakes: true, shakeAmount: 0.04 });

  // ---------- Kisame: ilaw at ceiling fan (nakabitin, kaya mas malaki ang ugoy) ----------
  add({ id: 'light-1', position: [-1.6, 2.97, -0.5], size: [0.1, 0.05, 1.2], color: '#FFFFFF', shader: 'flat',
        shakes: true, shakeAmount: 0.04 });
  add({ id: 'light-2', position: [1.6, 2.97, -0.5], size: [0.1, 0.05, 1.2], color: '#FFFFFF', shader: 'flat',
        shakes: true, shakeAmount: 0.04 });
  add({ id: 'fan-hub', shape: 'cylinder', position: [0, 2.9, 0.6], radius: 0.08, height: 0.2, color: '#9E9E9E',
        shakes: true, shakeAmount: 0.05, shakePhase: 60 });
  add({ id: 'fan-blade-1', position: [0, 2.8, 0.6], size: [1.1, 0.02, 0.12], color: '#BDBDBD',
        shakes: true, shakeAmount: 0.05, shakePhase: 60 });
  add({ id: 'fan-blade-2', position: [0, 2.8, 0.6], size: [1.1, 0.02, 0.12], rotation: [0, 90, 0], color: '#BDBDBD',
        shakes: true, shakeAmount: 0.05, shakePhase: 60 });

  LOCATIONS.classroom = {
    name: 'Classroom',
    // Simula ng player: sa pasilyo sa gitna ng mga armchair, nakaharap sa pisara
    playerStart: { x: 0, z: 0.6 },

    // Lindol (segundo). Ang normal na eksena ay 2 hanggang 3 minuto ayon sa PLAN.
    // Para sa mabilis na test, tingnan ang GAME_CONFIG.debug.calmDuration.
    earthquake: {
      calmDuration: 150,
      rampUp: 3,
      peakDuration: 20,
      rampDown: 5,
      // Pangalan ng tunog sa GAME_CONFIG.audio.sounds
      sounds: {
        calm: 'ambience',    // habang normal (loop)
        start: 'alarm',      // isang beses sa simula ng lindol
        loop: 'rumble'       // habang lumilindol (loop, sumusunod ang volume sa lakas)
      }
      // TODO: i-verify kung anong hudyat (bell, siren, o sigaw ng guro) ang ginagamit
      // ng school sa drill, at kung kailan ito tumutunog.
    },

    // Mga lugar na "Cover" (tingin mula sa itaas, x at z). Nasa cover ang player kapag
    // naka-DROP at nasa loob ng zone. safe: true = tamang taguan (para sa scoring sa M7).
    // TODO: i-verify sa PHIVOLCS/NDRRMC:
    //   - anong klaseng mesa ang ligtas pagtaguan
    //   - ano ang tamang gawin kapag walang malapit na mesa (hal. takpan ang ulo at leeg)
    //   - puwede bang lumipat papunta sa mesa habang lumilindol, at gaano kalayo
    coverZones: [
      { id: 'cover-table', safe: true, minX: -0.7, maxX: 0.7, minZ: 2.05, maxZ: 2.85 }
    ],

    objects: objects
  };
})();
