/*
  classroom.js
  Config ng Classroom (greybox: simpleng hugis lang, wala pang .glb).

  May dalawang AREA. Isa lang ang naka-load kada pagkakataon; "fade" ang paglipat (hagdan).
    1. classroom  : ang kwarto at ang pasilyo sa 2nd floor
    2. quadrangle : open area sa ibaba, kung nasaan ang Safe Zone

  Sukat at direksyon ng classroom (tingnan mula sa itaas):
    - Kwarto: 8m (x: -4 hanggang 4) x 6m (z: -3 hanggang 3), 3m ang taas.
    - Harap ng klase (pisara) = z -3. Doon nakaharap ang player sa simula.
    - Bintana = pader sa kaliwa (x -4).
    - Dalawang pinto = pader sa kanan (x 4): pinto sa harap (z -2) at pinto sa likod (z 2).
    - Pasilyo = sa labas ng mga pinto (x 4 hanggang 6), may barandilya.
      May hagdan sa magkabilang dulo: hilaga (z -6) at timog (z 6).
    - Ligtas na ruta: pinto sa likod -> pasilyo pa-timog -> hagdan sa timog.
      May hazard na ruta: pinto sa harap (haharangan ng bookshelf) -> pasilyo pa-hilaga (may debris).

  Bawat object:
    id        (opsyonal) pangalan, para mahanap ng ibang component (hal. hazard)
    shape     'box' (default), 'cylinder', 'triangle', o 'text'
    position  [x, y, z] = GITNA ng object
    size      [lapad (x), taas (y), lalim (z)] para sa box
    radius, height   para sa cylinder
    vertices  para sa triangle (tatlong "x y z")
    text, width, wrapCount   para sa text (karatula)
    rotation  (opsyonal) [x, y, z] sa degrees. Huwag gamitin sa solid na object.
    color     kulay
    shader    (opsyonal) 'flat' o 'standard'
    hidden    true = nakatago sa simula (ipapakita ng hazard, hal. bubog sa sahig)
    solid     true = hindi madadaanan ng player (collision)
    crouchPassable  true = madadaanan kapag naka-DROP (hal. ilalim ng mesa)
    shakes    true = yumayanig kapag lumilindol
    shakeAmount  (opsyonal) layo ng yanig sa metro (default: GAME_CONFIG.earthquake.objectShakeAmount)
    shakePhase   (opsyonal) parehong numero = sabay ang yanig (hal. upuan at sandalan nito)
*/
(function () {

  // =====================================================================
  // AREA 1: CLASSROOM AT PASILYO
  // =====================================================================
  var room = [];
  function add(obj) {
    room.push(obj);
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
  add({ id: 'hall-end-north', position: [5.05, 1.5, -6.05], size: [2.1, 3, 0.1], color: '#D7CCC8', solid: true });
  add({ id: 'hall-end-south', position: [5.05, 1.5, 6.05], size: [2.1, 3, 0.1], color: '#D7CCC8', solid: true });

  // Hagdan (palatandaan lang; fade ang paglipat sa quadrangle)
  add({ id: 'stairs-north-floor', position: [5.05, 0.01, -5.7], size: [1.9, 0.02, 0.6], color: '#455A64', shader: 'flat' });
  add({ id: 'stairs-south-floor', position: [5.05, 0.01, 5.7], size: [1.9, 0.02, 0.6], color: '#455A64', shader: 'flat' });
  // Bilingual na karatula (English / Tagalog)
  add({ id: 'stairs-north-sign', shape: 'text', text: 'STAIRS\nHAGDAN', position: [5.05, 2.2, -5.99],
        width: 3, color: '#263238' });
  add({ id: 'stairs-south-sign', shape: 'text', text: 'STAIRS\nHAGDAN', position: [5.05, 2.2, 5.99],
        rotation: [0, 180, 0], width: 3, color: '#263238' });

  // Lupa sa ibaba (makikita mula sa barandilya)
  add({ id: 'ground', position: [0, -3.05, 0], size: [40, 0.1, 40], color: '#9CB37A' });

  // ---------- Harap ng klase ----------
  add({ id: 'blackboard', position: [0, 1.5, -2.97], size: [3, 1.2, 0.04], color: '#2E5E3E' });
  add({ id: 'clock', shape: 'cylinder', position: [0, 2.5, -2.97], radius: 0.18, height: 0.03,
        rotation: [90, 0, 0], color: '#FFFFFF', shakes: true, shakeAmount: 0.01 });
  add({ id: 'teacher-desk', position: [-2.2, 0.38, -2.1], size: [1.2, 0.75, 0.6], color: '#8D6E63',
        solid: true, shakes: true });

  // Bandila ng Pilipinas (pinasimple: asul, pula, at puting tatsulok), sa itaas ng mesa ng guro
  add({ id: 'flag-blue', position: [-2.6, 2.05, -2.98], size: [0.9, 0.25, 0.02], color: '#0038A8' });
  add({ id: 'flag-red', position: [-2.6, 1.8, -2.98], size: [0.9, 0.25, 0.02], color: '#CE1126' });
  add({ id: 'flag-white', shape: 'triangle', position: [-3.05, 1.925, -2.965],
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

  // ---------- Matitibay na mesa (para sa Cover) ----------
  // TODO: i-verify sa PHIVOLCS/NDRRMC kung anong klaseng mesa ang ligtas pagtaguan.
  // Bawat mesa: 1.4m x 0.8m, 0.73m ang taas. Hindi madadaanan kapag nakatayo;
  // makakapasok sa ilalim kapag naka-DROP (crouchPassable).
  // Parehong shakePhase sa lahat ng bahagi para sabay ang yanig ng buong mesa.
  function addTable(id, x, z, phase) {
    add({ id: id, position: [x, 0.73, z], size: [1.4, 0.05, 0.8], color: '#5D4037',
          solid: true, crouchPassable: true, shakes: true, shakeAmount: 0.01, shakePhase: phase });
    var legs = [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]];
    var i;
    for (i = 0; i < legs.length; i++) {
      add({ id: id + '-leg-' + (i + 1), position: [x + legs[i][0], 0.35, z + legs[i][1]],
            size: [0.06, 0.7, 0.06], color: '#4E342E', shakes: true, shakeAmount: 0.01, shakePhase: phase });
    }
  }
  addTable('cover-table', 0, 2.45, 50);          // sa likod, gitna
  addTable('cover-table-front', 0, -2.2, 51);    // sa harap, malapit sa pisara (guro at 1 estudyante)
  addTable('cover-table-back', 2.2, 2.45, 52);   // sa likod, kanan (1 estudyante)

  // ---------- Bookshelf (sa sulok malapit sa pinto sa harap; matutumba) ----------
  add({ id: 'bookshelf', position: [3.4, 0.9, -2.8], size: [1, 1.8, 0.35], color: '#6D4C41',
        solid: true, shakes: true, shakeAmount: 0.03 });
  add({ id: 'bulletin-board', position: [1.8, 1.6, 2.98], size: [1.6, 1, 0.03], color: '#C19A6B' });

  // ---------- Bintana at kurtina (sa pader sa kaliwa) ----------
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

  // ---------- Mga nakatagong hazard (lalabas habang lumilindol) ----------
  add({ id: 'glass-1', position: [-3.65, 0.01, -1.3], size: [0.6, 0.02, 1.6], color: '#E1F5FE', shader: 'flat', hidden: true });
  add({ id: 'glass-2', position: [-3.65, 0.01, 1.3], size: [0.6, 0.02, 1.6], color: '#E1F5FE', shader: 'flat', hidden: true });
  add({ id: 'hall-debris-1', position: [4.8, 0.15, -4.6], size: [0.9, 0.3, 0.7], color: '#9E9E9E', hidden: true });
  add({ id: 'hall-debris-2', position: [5.5, 0.1, -4.2], size: [0.6, 0.2, 0.5], color: '#BDBDBD', hidden: true });

  // =====================================================================
  // AREA 2: QUADRANGLE (open area sa ibaba)
  // Gusali sa likod (z 4 hanggang 5). Nakaharap ang player sa -z, papunta sa Safe Zone.
  // =====================================================================
  var quad = [];
  function addQuad(obj) {
    quad.push(obj);
  }

  addQuad({ id: 'quad-ground', position: [0, -0.05, -6], size: [26, 0.1, 26], color: '#BDB59A' });
  addQuad({ id: 'quad-building', position: [0, 3, 4.5], size: [24, 6, 1], color: '#E8E2B8', solid: true });
  addQuad({ id: 'quad-stairs-north', position: [-5, 1.1, 3.98], size: [1.6, 2.2, 0.05], color: '#37474F' });
  addQuad({ id: 'quad-stairs-south', position: [5, 1.1, 3.98], size: [1.6, 2.2, 0.05], color: '#37474F' });

  // Bakod sa paligid (para hindi lumabas sa mapa)
  addQuad({ id: 'quad-fence-left', position: [-12, 0.5, -7], size: [0.1, 1, 22], color: '#8D8D8D', solid: true });
  addQuad({ id: 'quad-fence-right', position: [12, 0.5, -7], size: [0.1, 1, 22], color: '#8D8D8D', solid: true });
  addQuad({ id: 'quad-fence-front', position: [0, 0.5, -18], size: [24, 1, 0.1], color: '#8D8D8D', solid: true });

  // Safe Zone: berdeng sahig at karatula.
  // Nakatago hanggang lumitaw ang Safe Zone (tingnan ang safeZone.activate sa ibaba).
  addQuad({ id: 'safe-zone-floor', position: [0, 0.01, -10], size: [6, 0.02, 6], color: '#43A047', shader: 'flat', hidden: true });
  addQuad({ id: 'safe-zone-post', position: [0, 0.9, -13.35], size: [0.1, 1.8, 0.1], color: '#5D4037', hidden: true });
  addQuad({ id: 'safe-zone-board', position: [0, 2.2, -13.3], size: [3.2, 0.9, 0.08], color: '#1B5E20', hidden: true });
  addQuad({ id: 'safe-zone-text', shape: 'text', text: 'EVACUATION AREA\nLIGTAS NA LUGAR',
            position: [0, 2.2, -13.25], width: 3, wrapCount: 16, color: '#FFFFFF', hidden: true });

  // =====================================================================
  // CONFIG NG LUGAR
  // =====================================================================
  LOCATIONS.classroom = {
    name: 'Classroom',
    startArea: 'classroom',

    areas: {
      classroom: {
        objects: room,
        // Simula ng player: sa pasilyo sa gitna ng mga armchair, nakaharap sa pisara
        playerStart: { x: 0, z: 0.6 },
        // Loob ng kwarto. Paglabas dito habang lumilindol = pagkakamali.
        // TODO: i-verify sa PHIVOLCS/NDRRMC na huwag lumabas habang lumilindol pa.
        room: { minX: -4, maxX: 4, minZ: -3, maxZ: 3 },
        // Mga hagdan. Gumagana lang kapag lumilindol na o tapos na (hindi sa normal na eksena).
        exits: [
          { id: 'stairs-north', minX: 4.1, maxX: 6, minZ: -6, maxZ: -5.4, to: 'quadrangle', spawn: { x: -5, z: 2.5 } },
          { id: 'stairs-south', minX: 4.1, maxX: 6, minZ: 5.4, maxZ: 6, to: 'quadrangle', spawn: { x: 5, z: 2.5 } }
        ]
      },
      quadrangle: {
        objects: quad,
        playerStart: { x: 0, z: 2.5 },
        exits: []
      }
    },

    // Lindol (segundo). Ang normal na eksena ay 2 hanggang 3 minuto ayon sa PLAN.
    // Para sa mabilis na test, tingnan ang GAME_CONFIG.debug.calmDuration.
    earthquake: {
      calmDuration: 120,          // 2 minuto (desisyon ng team, 2026-12-22)
      rampUp: 3,
      peakDuration: 20,
      rampDown: 5,
      // Pangalan ng tunog sa GAME_CONFIG.audio.sounds
      sounds: {
        calm: 'ambience',    // habang normal (loop)
        start: 'alarm',      // isang beses sa simula ng lindol
        loop: 'rumble'       // habang lumilindol (loop, sumusunod ang volume sa lakas)
      },
      // TODO: i-verify kung anong hudyat (bell, siren, o sigaw ng guro) ang ginagamit
      // ng school sa drill, at kung kailan ito tumutunog.

      // Aftershock habang naglalakad papunta sa quadrangle (tingnan ang earthquake.js at
      // aftershock-check.js). Tamang gawin: DROP, COVER, and HOLD ON ulit; huwag tumakbo.
      // Batayan: PHIVOLCS (ayon sa GMA News) at Ready.gov.
      // TODO: i-verify sa opisyal na dokumento ng PHIVOLCS/NDRRMC.
      aftershock: {
        enabled: true,
        at: 10,              // segundo pagkatapos ng lindol (pagkatapos ng warning sa 6 s)
        rampUp: 1,
        peakDuration: 4,
        rampDown: 1,
        intensity: 0.5,      // kalahati ng lakas ng lindol
        dropWithin: 3,       // segundo para mag-DROP
        message: 'AFTERSHOCK! DROP, COVER, and HOLD ON!',
        audio: 'voAftershock'   // voice-over (assets/audio/vo/)
      }
    },

    // Mga lugar na "Cover" (tingin mula sa itaas, x at z). Nasa cover ang player kapag
    // naka-DROP at nasa loob ng zone. safe: true = tamang taguan (para sa scoring sa M7).
    // TODO: i-verify sa PHIVOLCS/NDRRMC:
    //   - anong klaseng mesa ang ligtas pagtaguan
    //   - ano ang tamang gawin kapag walang malapit na mesa (hal. takpan ang ulo at leeg)
    //   - puwede bang lumipat papunta sa mesa habang lumilindol, at gaano kalayo
    coverZones: [
      { id: 'cover-table', area: 'classroom', safe: true, minX: -0.7, maxX: 0.7, minZ: 2.05, maxZ: 2.85 },
      { id: 'cover-table-front', area: 'classroom', safe: true, minX: -0.7, maxX: 0.7, minZ: -2.6, maxZ: -1.8 },
      { id: 'cover-table-back', area: 'classroom', safe: true, minX: 1.5, maxX: 2.9, minZ: 2.05, maxZ: 2.85 }
    ],

    // Mga NPC: 1 guro at 2 estudyante na gumagawa ng tamang aksyon (halimbawa para sa player).
    // Tingnan ang js/components/npc.js para sa format.
    // Hindi sila solid (hindi haharang sa player), at walang epekto sa score.
    // TODO: i-verify sa PHIVOLCS/NDRRMC (o sa DepEd school drill):
    //   - nagtatago rin ba ang guro, o nagbibigay muna ng utos?
    //   - puwede bang dalawang tao sa iisang mesa?
    //   - ilang segundo ang hihintayin pagkatapos ng lindol bago lumikas (aftershock)?
    //   - tinatakpan ba ang ulo (kamay o bag) habang lumalabas? (ngayon: nasa ulo lang ang
    //     kamay kapag nakayuko; tingnan ang npc.js)
    npcs: {
      modes: ['training'],     // sa Training mode lang lalabas
      walkSpeed: 1.0,          // metro bawat segundo, nakatayo
      crouchSpeed: 0.5,        // metro bawat segundo, nakayuko
      people: [
        {
          id: 'teacher', scale: 1.05,
          colors: { shirt: '#FAFAFA', pants: '#37474F', skin: '#C68E6A', hair: '#212121' },
          start: { x: -1.1, z: -2.2, pose: 'stand' },       // nakatayo sa harap, malapit sa pisara
          // Puwesto sa Safe Zone (quadrangle): sa kanang bahagi sa likod, malayo sa
          // dinadaanan ng player (pumapasok ang player mula sa z -7)
          safeSpot: { x: 2.0, z: -12.2 },
          // Sa simula ng lindol: yuyuko at magtatago sa mesa sa harap
          onShaking: [
            { wait: 0.5 }, { pose: 'crouch' }, { to: [-0.3, -2.2] }
          ],
          // Pagkatapos ng lindol: lalabas sa ilalim ng mesa, tatayo, at mangunguna
          // papunta sa pinto sa likod, pasilyo pa-timog, at hagdan sa timog (ligtas na ruta).
          // Sa aftershock (10 hanggang 16 s pagkatapos): yuyuko sa kinatatayuan hanggang tumigil.
          // Tantiyado ang oras ng bawat utos para tumapat sa aftershock (walkSpeed 1.0).
          onAfter: [
            { wait: 3 }, { to: [-0.3, -1.6] }, { pose: 'stand' }, { wait: 0.4 },
            { to: [0, -1.6] }, { to: [0, 1.7] }, { to: [1.8, 1.7] },
            { pose: 'crouch' }, { wait: 6.3 }, { pose: 'stand' },      // aftershock
            { to: [3.4, 1.7] }, { to: [3.6, 2.0] },
            { to: [4.6, 2.0] }, { to: [5.0, 2.5] }, { to: [5.05, 5.6] }, { hide: true }
          ]
        },
        {
          id: 'student-1', scale: 0.9,
          colors: { shirt: '#FFFFFF', pants: '#1A237E', skin: '#B97A57', hair: '#3E2723' },
          start: { x: -0.8, z: -1.2, pose: 'sit' },         // nakaupo sa armchair sa unang hilera
          safeSpot: { x: 1.3, z: -11.7 },
          // Kasama ng guro sa mesa sa harap
          onShaking: [
            { wait: 0.8 }, { pose: 'crouch' }, { to: [-0.8, -1.65] }, { to: [0, -1.65] }, { to: [0.3, -2.2] }
          ],
          onAfter: [
            { wait: 4.5 }, { to: [0.3, -1.6] }, { pose: 'stand' }, { wait: 0.4 },
            { to: [0, -1.6] }, { to: [0, 1.7] },
            { pose: 'crouch' }, { wait: 6.6 }, { pose: 'stand' },      // aftershock
            { to: [3.4, 1.7] }, { to: [3.6, 2.0] },
            { to: [4.6, 2.0] }, { to: [5.0, 2.5] }, { to: [5.05, 5.6] }, { hide: true }
          ]
        },
        {
          id: 'student-2', scale: 0.9,
          colors: { shirt: '#FFFFFF', pants: '#1A237E', skin: '#D2A07A', hair: '#000000' },
          start: { x: 2.4, z: 1.2, pose: 'sit' },           // nakaupo sa armchair sa likod-kanan
          safeSpot: { x: 2.5, z: -11.5 },
          // Sa mesa sa likod-kanan
          onShaking: [
            { wait: 1 }, { pose: 'crouch' }, { to: [1.6, 1.2] }, { to: [1.6, 1.75] }, { to: [2.2, 2.45] }
          ],
          // Susunod sa guro (aalis pagkadaan ng guro at ng kasama). Nasa ilalim pa ng mesa
          // habang may aftershock (10 hanggang 16 s), kaya doon na lang mananatili hanggang tumigil.
          onAfter: [
            { wait: 19 }, { to: [2.2, 1.75] }, { pose: 'stand' }, { wait: 0.4 },
            { to: [3.4, 1.75] }, { to: [3.6, 2.0] },
            { to: [4.6, 2.0] }, { to: [5.0, 2.5] }, { to: [5.05, 5.6] }, { hide: true }
          ]
        }
      ]
    },

    // Kumukurap na ilaw habang lumilindol (tingnan ang js/components/flicker.js).
    // Ang light-1 ay titigil sa 8 s (nahulog, tingnan ang 'falling-light') at mananatiling patay.
    flicker: [
      { ids: ['light-1'], phase: 'shaking', until: 8, offColor: '#5A5A5A', endColor: '#5A5A5A' },
      { ids: ['light-2'], phase: 'shaking', offColor: '#5A5A5A' }
    ],

    // Mga hazard habang lumilindol (tingnan ang js/components/hazard.js para sa format).
    // at = segundo mula simula ng lindol. Lindol: 0-3s ramp up, 3-23s peak, 23-28s ramp down.
    hazards: [
      {
        id: 'falling-light', area: 'classroom', at: 8, sound: 'crash',
        fall: { object: 'light-1', position: [-1.6, 0.03, -0.5], rotation: [0, 25, 0], duration: 0.5 },
        hitZone: { minX: -2.1, maxX: -1.1, minZ: -1.2, maxZ: 0.2 },
        hitMessage: 'You were hit by a falling light!',
        afterZone: { minX: -1.8, maxX: -1.4, minZ: -1.1, maxZ: 0.1 },
        zoneMessage: 'Avoid the broken light on the floor!',
        zoneSummary: 'Walked over the broken light.'
      },
      {
        id: 'broken-windows', area: 'classroom', at: 12, sound: 'glassBreak',
        hide: ['window-1', 'window-2'],
        show: ['glass-1', 'glass-2'],
        hitZone: { minX: -4, maxX: -3.2, minZ: -2.2, maxZ: 2.2 },
        hitMessage: 'You were hit by glass from the window!',
        afterZone: { minX: -4, maxX: -3.3, minZ: -2.1, maxZ: 2.1 },
        zoneMessage: 'Broken glass! Stay away from windows.',
        zoneSummary: 'Walked over broken glass by the window.'
      },
      {
        // Natumbang bookshelf: haharangan ang pinto sa harap
        id: 'fallen-bookshelf', area: 'classroom', at: 18, sound: 'crash',
        fall: { object: 'bookshelf', position: [3.4, 0.175, -1.9], rotation: [90, 0, 0], duration: 0.6 },
        collider: { id: 'bookshelf', minX: 2.9, maxX: 3.9, minZ: -2.8, maxZ: -1.0 },
        hitZone: { minX: 2.9, maxX: 3.9, minZ: -2.8, maxZ: -0.9 },
        hitMessage: 'The falling bookshelf hit you!'
      },
      {
        // Debris sa pasilyo pa-hilaga (ang ruta na may hazard)
        id: 'hall-debris', area: 'classroom', at: 20, sound: 'crash',
        show: ['hall-debris-1', 'hall-debris-2'],
        hitZone: { minX: 4.1, maxX: 6, minZ: -5, maxZ: -3.8 },
        hitMessage: 'You were hit by falling debris!',
        afterZone: { minX: 4.1, maxX: 6, minZ: -5, maxZ: -3.8 },
        zoneMessage: 'Debris here! Use another way.',
        zoneSummary: 'Walked through debris in the hallway.'
      }
    ],

    // Scoring (PLAN.md Section 12). Baguhin ang mga numero kapag na-validate na sa client.
    // Listahan ng criteria (tingnan ang js/components/scoring.js para sa lahat ng type).
    scoring: {
      criteria: [
        // Nag-DROP habang lumilindol
        { type: 'drop', points: 20, message: 'Did not DROP during the earthquake.' },
        // Nagtago sa ilalim ng ligtas na cover (matibay na mesa)
        { type: 'cover', points: 30, message: 'Did not take cover under a sturdy table.' },
        // Naka-HOLD hanggang matapos ang lindol, hindi tumayo
        { type: 'holdUntilEnd', points: 20, message: 'Did not hold on until the shaking stopped.',
          stoodUpMessage: 'Stood up while it was still shaking.' },
        // Nakarating sa Safe Zone nang walang hazard o nilabag na patakaran
        { type: 'safeEvacuation', points: 20, message: 'Did not reach the Safe Zone in time.' },
        // Mabilis na DROP: buo kung <= fullSeconds, kalahati kung <= halfSeconds
        { type: 'reactionSpeed', points: 10, fullSeconds: 3, halfSeconds: 6 }
      ],
      // Isang tip sa result screen: ang unang tugma mula sa itaas (pinakamahalagang aral muna).
      // Galing lang sa mga warning na nasa laro na. TODO: i-verify sa PHIVOLCS/NDRRMC kasama ng warnings.
      tips: [
        { criteria: 'drop', message: 'Tip: DROP as soon as the shaking starts.' },
        { criteria: 'cover', message: 'Tip: Take cover under a sturdy table.' },
        { criteria: 'holdUntilEnd', message: 'Tip: Hold on to the table until the shaking stops.' },
        { mistakes: ['left-room-during-quake', 'stairs-during-quake', 'safe-zone-during-quake'],
          message: 'Tip: Do not leave the room while it is still shaking.' },
        { mistakes: ['broken-windows-hit', 'broken-windows-zone'],
          message: 'Tip: Stay away from windows and glass.' },
        { mistakes: ['falling-light-hit', 'falling-light-zone', 'fallen-bookshelf-hit', 'hall-debris-hit', 'hall-debris-zone'],
          message: 'Tip: Avoid broken glass and fallen objects.' },
        { mistakes: ['aftershock-no-drop'],
          message: 'Tip: DROP, COVER, and HOLD ON in aftershocks too.' },
        { criteria: 'safeEvacuation', message: 'Tip: When the shaking stops, go to the quadrangle.' },
        { criteria: 'reactionSpeed', message: 'Tip: DROP right away when the shaking starts.' }
      ],
      perfectTip: 'Tip: Try Test mode next (no hints).',
      hazardPenalty: 5,       // bawas bawat hazard na tinamaan o dinaanan
      timeLimit: 180,         // segundo mula simula ng lindol bago "Hindi ka pa nakarating..."
      resultDelay: 2.5,       // segundo bago lumabas ang result pagdating sa Safe Zone
      // Feedback ayon sa porsyento ng score (unang tugma mula sa itaas)
      feedback: [
        { minPercent: 90, message: 'Excellent! You are ready for an earthquake.' },
        { minPercent: 60, message: 'Good job, but some things need work.' },
        { minPercent: 0, message: 'Try again. Review Drop, Cover, Hold On.' }
      ]
    },

    // Safe Zone (PLAN Section 5)
    // TODO: i-verify kung pagkakamali ang pumasok sa open area habang lumilindol pa
    // (sa classroom scenario, pagkakamali na rin ang paglabas ng kwarto habang lumilindol).
    safeZone: {
      area: 'quadrangle',
      minX: -3, maxX: 3, minZ: -13, maxZ: -7,
      message: 'You reached the safe area!',
      sound: 'safeZone',
      mistakeDuringQuake: true,
      // Lilitaw ang Safe Zone kasabay ng warning na "Go to the quadrangle" (after, delay 1)
      activate: { phase: 'after', delay: 1 },
      markerIds: ['safe-zone-floor', 'safe-zone-post', 'safe-zone-board', 'safe-zone-text'],
      // Rescuer sa kanang gilid ng Safe Zone (labas ng berdeng sahig)
      rescuer: {
        id: 'rescuer', position: [3.9, -9], scale: 1.05,
        message: 'SAFE ZONE HERE!\nDITO!',
        colors: { shirt: '#FF6D00', pants: '#263238', skin: '#C68E6A', hair: '#212121' },
        stripeColor: '#FFEB3B'
      }
    },

    // Mga arrow sa sahig papunta sa Safe Zone (tingnan ang js/components/route-guide.js).
    // Training mode lang. Lalabas kasabay ng Safe Zone (pagkatapos ng lindol).
    // Ang ruta ay ang ligtas na daan na ginagamit din ng NPC: pinto sa likod,
    // pasilyo pa-timog, hagdan sa timog (iniiwasan ang bookshelf at debris sa hilaga).
    routeGuide: {
      modes: ['training'],
      spacing: 1.2,
      color: '#FFD600',
      paths: [
        { area: 'classroom',
          points: [[0, -1.6], [0, 1.7], [3.4, 1.7], [3.6, 2.0], [4.6, 2.0], [5.05, 2.5], [5.05, 5.3]] },
        // Sa quadrangle: mula sa alinmang hagdan papunta sa Safe Zone
        { area: 'quadrangle', points: [[5, 2.0], [1.8, -6.6]] },
        { area: 'quadrangle', points: [[-5, 2.0], [-1.8, -6.6]] }
      ]
    },

    // Mga warning at hint (tingnan ang js/components/warning.js para sa format).
    // Galing sa PLAN.md Section 7. Maikli dapat: 1 hanggang 2 linya.
    // TODO: i-verify ang bawat mensahe sa PHIVOLCS/NDRRMC, lalo na kung
    //   "Drop, Cover, Hold On" o "Duck, Cover, and Hold" ang tamang tawag.
    // modes: ['training'] = hint na hindi lalabas sa Test mode. Ang walang modes ay lalabas
    //   sa lahat ng mode (ang unang alert at ang "pumunta na sa Safe Zone").
    warnings: [
      { trigger: { type: 'phase', phase: 'shaking', delay: 0 }, type: 'danger',
        message: 'EARTHQUAKE! DROP, COVER, and HOLD ON!', audio: 'voEarthquake' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 4 }, type: 'hint', onlyIf: 'notDropped',
        modes: ['training'], message: 'Press X to DROP.', audio: 'voDrop' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 7 }, type: 'hint', onlyIf: 'notCovered',
        modes: ['training'], message: 'Take cover under a sturdy table.', audio: 'voTakeCover' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 11 }, type: 'danger',
        modes: ['training'], message: 'Stay away from windows and glass!', audio: 'voWindowsGlass' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 15 }, type: 'danger', onlyIf: 'notCovered',
        modes: ['training'], message: 'Cover your head and neck!', audio: 'voCoverHead' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 15 }, type: 'hint', onlyIf: 'coveredNotHolding',
        modes: ['training'], message: 'Hold on to the table! (Hold O)', audio: 'voHoldOn' },

      // TODO: i-verify kung ano ang tamang gawin pagkatapos ng lindol (hal. hintayin
      // ang guro, mag-ingat sa aftershock) bago lumabas papunta sa quadrangle.
      { trigger: { type: 'phase', phase: 'after', delay: 1 }, type: 'hint',
        message: 'The shaking stopped. Go to the quadrangle.', audio: 'voGoQuadrangle' },

      { trigger: { type: 'phase', phase: 'after', delay: 6 }, type: 'hint',
        modes: ['training'], message: 'Avoid broken glass and fallen objects.', audio: 'voDebris' }
    ]
  };
})();
