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

  // Ilaw sa kisame ng sala (kukurap habang lumilindol; tingnan ang "flicker" sa ibaba)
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

  // ---------- Mga nakatagong hazard (lalabas habang lumilindol) ----------
  add({ id: 'living-glass-floor', position: [-3, 0.01, -3.0], size: [1.8, 0.02, 0.9], color: '#E1F5FE',
        shader: 'flat', hidden: true });
  add({ id: 'cabinet-glass-floor', position: [-4.4, 0.01, -1.2], size: [1.0, 0.02, 0.5], color: '#E1F5FE',
        shader: 'flat', hidden: true });
  add({ id: 'bedroom-glass-floor', position: [4.6, 0.01, -2.3], size: [0.8, 0.02, 1.4], color: '#E1F5FE',
        shader: 'flat', hidden: true });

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
  // (H1 layout, H2 hazards, H3 warnings/aftershock/flicker, H4 NPC at arrow.)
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
      calmDuration: 120,          // 2 minuto (desisyon ng team, 2026-12-22)
      rampUp: 3,
      peakDuration: 20,
      rampDown: 5,
      sounds: {
        // Opsyonal: idagdag ang 'houseAmbience' sa GAME_CONFIG.audio.sounds kapag may
        // assets/audio/house-ambience.mp3 na. Habang wala, tahimik lang.
        calm: 'houseAmbience',
        start: 'alarm',
        loop: 'rumble'
      },
      // TODO: i-verify: may alarm ba sa bahay? (Baka ang yanig lang ang hudyat.)

      // Aftershock habang papalabas (tingnan ang earthquake.js at aftershock-check.js).
      // Sa 6 s, malamang nasa kalye na ang player (malapit ang pinto sa dining table).
      // Tamang gawin: DROP, COVER, and HOLD ON ulit; huwag tumakbo.
      // Batayan: PHIVOLCS (ayon sa GMA News), NDRRMC. TODO: i-verify sa opisyal na dokumento.
      aftershock: {
        enabled: true,
        at: 6,               // segundo pagkatapos ng lindol
        rampUp: 1,
        peakDuration: 4,
        rampDown: 1,
        intensity: 0.5,      // kalahati ng lakas ng lindol
        dropWithin: 3,       // segundo para mag-DROP
        message: 'AFTERSHOCK! DROP, COVER, and HOLD ON!',
        audio: 'voAftershock'   // voice-over (assets/audio/vo/)
      }
    },

    // Kumukurap na ilaw habang lumilindol (tingnan ang js/components/flicker.js).
    // Ang ilaw sa sala ay mamamatay sa 14 s at hindi na sisindi (nawalan ng kuryente sa sala).
    flicker: [
      { ids: ['light-living'], phase: 'shaking', until: 14, offColor: '#5A5A5A', endColor: '#5A5A5A' },
      { ids: ['light-bedroom'], phase: 'shaking', offColor: '#5A5A5A' }
    ],

    // Mga matibay na mesa (Cover): dining table sa sala, study desk sa bedroom
    coverZones: [
      { id: 'dining-table', area: 'house', safe: true, minX: -2.2, maxX: -0.8, minZ: 1.8, maxZ: 2.6 },
      { id: 'study-desk', area: 'house', safe: true, minX: 2.0, maxX: 3.2, minZ: -3.25, maxZ: -2.55 }
    ],

    // Mga hazard habang lumilindol (parehong format ng classroom.js; tingnan ang hazard.js).
    // at = segundo mula simula ng lindol. Lindol: 0-3s ramp up, 3-23s peak, 23-28s ramp down.
    // Batayan: lumayo sa bintana, salamin, at mabibigat na bagay (OCD); PHIVOLCS tungkol
    // sa pag-secure ng mabibigat na gamit sa bedroom (GMA News).
    // TODO: i-verify sa PHIVOLCS/NDRRMC kung makatotohanan ang mga hazard na ito.
    hazards: [
      {
        // Natutumbang TV, pasulong papunta sa sala
        id: 'falling-tv', area: 'house', at: 9, sound: 'crash',
        fall: { object: 'tv', position: [-1, 0.04, -2.6], rotation: [90, 0, 0], duration: 0.5 },
        hitZone: { minX: -1.7, maxX: -0.3, minZ: -3.0, maxZ: -2.2 },
        hitMessage: 'The falling TV hit you!'
      },
      {
        // Nababasag na bintana sa sala
        id: 'living-window', area: 'house', at: 12, sound: 'glassBreak',
        hide: ['window-living'],
        show: ['living-glass-floor'],
        hitZone: { minX: -4, maxX: -2, minZ: -3.5, maxZ: -2.5 },
        hitMessage: 'You were hit by glass from the window!',
        afterZone: { minX: -3.9, maxX: -2.1, minZ: -3.45, maxZ: -2.55 },
        zoneMessage: 'Broken glass! Stay away from windows.',
        zoneSummary: 'Walked over broken glass by the window.'
      },
      {
        // Natutumbang display cabinet na may salamin, pasulong
        id: 'falling-cabinet', area: 'house', at: 15, sound: 'crash',
        fall: { object: 'display-cabinet', position: [-4.4, 0.225, -2.4], rotation: [90, 0, 0], duration: 0.7 },
        hide: ['display-cabinet-glass'],
        show: ['cabinet-glass-floor'],
        collider: { id: 'display-cabinet', minX: -4.9, maxX: -3.9, minZ: -3.3, maxZ: -1.5 },
        hitZone: { minX: -5, maxX: -3.8, minZ: -3.5, maxZ: -1.3 },
        hitMessage: 'The falling cabinet hit you!',
        afterZone: { minX: -4.9, maxX: -3.9, minZ: -1.5, maxZ: -0.95 },
        zoneMessage: 'Broken glass! Watch your step.',
        zoneSummary: 'Walked over glass from the cabinet.'
      },
      {
        // Nahuhulog na larawan mula sa pader, sa sofa
        id: 'falling-picture', area: 'house', at: 18, sound: 'crash',
        fall: { object: 'picture-frame', position: [-4.5, 0.55, 0.3], rotation: [0, 0, 90], duration: 0.4 },
        hitZone: { minX: -5, maxX: -3.9, minZ: -0.3, maxZ: 0.9 },
        hitMessage: 'A falling picture frame hit you!'
      },
      {
        // Natutumbang aparador sa bedroom, pakanluran (papunta sa gitna ng kwarto)
        id: 'falling-wardrobe', area: 'house', at: 20, sound: 'crash',
        fall: { object: 'wardrobe', position: [3.95, 0.35, -0.6], rotation: [0, 0, 90], duration: 0.8 },
        collider: { id: 'wardrobe', minX: 2.95, maxX: 4.95, minZ: -1.2, maxZ: 0 },
        hitZone: { minX: 2.8, maxX: 5, minZ: -1.3, maxZ: 0.1 },
        hitMessage: 'The falling wardrobe hit you!'
      },
      {
        // Nababasag na bintana sa bedroom
        id: 'bedroom-window', area: 'house', at: 22, sound: 'glassBreak',
        hide: ['window-bedroom'],
        show: ['bedroom-glass-floor'],
        hitZone: { minX: 4, maxX: 5, minZ: -3.1, maxZ: -1.5 },
        hitMessage: 'You were hit by glass from the window!',
        afterZone: { minX: 4.2, maxX: 5, minZ: -3.0, maxZ: -1.6 },
        zoneMessage: 'Broken glass! Stay away from windows.',
        zoneSummary: 'Walked over broken glass by the window.'
      }
    ],

    // Mga lugar na bawal lapitan habang lumilindol (tingnan ang js/components/danger-zones.js).
    // after = ilang segundo mula simula ng lindol bago bantayan (oras para makalayo).
    // TODO: i-verify sa PHIVOLCS/NDRRMC kung gaano kalayo dapat sa bintana at mabibigat na gamit.
    dangerZones: [
      { id: 'near-window-living', area: 'house', after: 2, minX: -4, maxX: -2, minZ: -3.5, maxZ: -2.3,
        message: 'Stay away from windows!',
        summary: 'Went near a window during the earthquake.' },
      { id: 'near-window-bedroom', area: 'house', after: 2, minX: 4, maxX: 5, minZ: -3.5, maxZ: -1.5,
        message: 'Stay away from windows!',
        summary: 'Went near a window during the earthquake.' },
      { id: 'near-tv', area: 'house', after: 2, minX: -1.8, maxX: -0.2, minZ: -3.5, maxZ: -2.3,
        message: 'Stay away from heavy objects!',
        summary: 'Went near the TV during the earthquake.' },
      { id: 'near-cabinet', area: 'house', after: 2, minX: -5, maxX: -3.8, minZ: -3.5, maxZ: -1.3,
        message: 'Stay away from heavy objects!',
        summary: 'Went near the cabinet during the earthquake.' },
      { id: 'near-wardrobe', area: 'house', after: 2, minX: 2.8, maxX: 5, minZ: -1.4, maxZ: 0.2,
        message: 'Stay away from heavy objects!',
        summary: 'Went near the wardrobe during the earthquake.' }
    ],

    // Mga NPC: pamilya (magulang sa sala, anak sa bedroom) na gumagawa ng tamang aksyon.
    // Tingnan ang js/components/npc.js para sa format. Hindi solid, at walang epekto sa score.
    // - Habang lumilindol: yuyuko at magtatago sa ilalim ng pinakamalapit na matibay na mesa.
    //   Nasa dulo sila ng mesa, para may lugar pa ang player sa gitna.
    // - Pagkatapos: lalabas at lalakad papunta sa pinto sa harap, malayo sa bintana at mabibigat na gamit.
    // - Sa aftershock (6 hanggang 12 s pagkatapos): yuyuko ulit sa kinatatayuan hanggang tumigil.
    //   Tantiyado ang oras ng bawat utos para tumapat sa aftershock (walkSpeed 1.0, crouchSpeed 0.5).
    // TODO: i-verify sa PHIVOLCS/NDRRMC: tama bang yumuko lang sa kinatatayuan kapag
    //   aftershock habang naglalakad (walang malapit na mesa)?
    npcs: {
      modes: ['training'],
      walkSpeed: 1.0,
      crouchSpeed: 0.5,
      people: [
        {
          // Magulang na nag-aayos ng dining table
          id: 'parent', scale: 1.0,
          colors: { shirt: '#C2185B', pants: '#37474F', skin: '#C68E6A', hair: '#212121' },
          start: { x: -2.4, z: 1.5, pose: 'stand' },
          // Puwesto sa Safe Zone (court), sa likod, malayo sa dinadaanan ng player
          safeSpot: { x: 3.8, z: -12.0 },
          onCalm: [
            { to: [-2.4, 1.3] }, { wait: 3 }, { to: [-0.9, 1.3] }, { wait: 3 }, { repeat: true }
          ],
          onShaking: [
            { wait: 0.6 }, { pose: 'crouch' }, { to: [-2.05, 2.2] }
          ],
          onAfter: [
            { wait: 2 }, { to: [-2.05, 1.5] }, { pose: 'stand' }, { wait: 0.3 },
            { to: [-3, 1.2] }, { to: [-3, 2.6] },
            { pose: 'crouch' }, { wait: 6.3 }, { pose: 'stand' },      // aftershock
            { to: [-3, 4.3] }, { hide: true }
          ]
        },
        {
          // Anak na nag-aaral sa study desk sa bedroom
          id: 'child', scale: 0.7,
          colors: { shirt: '#FFA000', pants: '#1A237E', skin: '#D2A07A', hair: '#3E2723' },
          start: { x: 2.95, z: -2.2, pose: 'stand' },
          safeSpot: { x: 4.4, z: -11.4 },
          onShaking: [
            { wait: 0.8 }, { pose: 'crouch' }, { to: [3.05, -2.9] }
          ],
          onAfter: [
            { wait: 2.5 }, { to: [3.05, -2.1] }, { pose: 'stand' }, { wait: 0.3 },
            { to: [2.4, -2.1] }, { to: [2.4, -1.1] },
            { pose: 'crouch' }, { wait: 6.4 }, { pose: 'stand' },      // aftershock
            { to: [2.4, 0] }, { to: [0, 0] }, { to: [-3, 1.2] }, { to: [-3, 4.3] }, { hide: true }
          ]
        }
      ]
    },

    // Mga arrow sa sahig papunta sa Safe Zone (tingnan ang js/components/route-guide.js).
    // Training mode lang. Lalabas kasabay ng Safe Zone (pagkatapos ng lindol).
    // Ruta: mula sa dining table o sa study desk, papunta sa pinto sa harap, malayo sa
    // bintana, TV, cabinet, at aparador. Sa kalye: diretso sa court, malayo sa poste.
    routeGuide: {
      modes: ['training'],
      spacing: 1.2,
      color: '#FFD600',
      paths: [
        { area: 'house', points: [[-1.5, 1.4], [-3, 1.4], [-3, 3.6]] },
        { area: 'house', points: [[2.4, -2.0], [2.4, 0], [0, 0.2], [-2.6, 1.4]] },
        { area: 'street', points: [[-3, 2.4], [1.5, -6.6]] }
      ]
    },

    // Scoring (PLAN.md Section 12): parehong criteria at puntos ng Classroom, dahil pareho ang
    // tamang aksyon sa loob (Duck, Cover, and Hold, tapos lumikas sa open area).
    // Dagdag na bawas: hazard (5) at lapit sa bintana o mabibigat na gamit (5).
    // Ang paglabas habang lumilindol at ang hindi pag-DROP sa aftershock ay "rule", kaya
    // nawawala ang puntos ng safeEvacuation.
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
        { mistakes: ['near-window-living', 'near-window-bedroom', 'living-window-hit', 'living-window-zone',
                     'bedroom-window-hit', 'bedroom-window-zone', 'falling-cabinet-zone'],
          message: 'Tip: Stay away from windows and glass.' },
        { mistakes: ['near-tv', 'near-cabinet', 'near-wardrobe', 'falling-tv-hit', 'falling-cabinet-hit',
                     'falling-picture-hit', 'falling-wardrobe-hit'],
          message: 'Tip: Stay away from heavy objects that can fall.' },
        { mistakes: ['aftershock-no-drop'],
          message: 'Tip: DROP, COVER, and HOLD ON in aftershocks too.' },
        { criteria: 'safeEvacuation', message: 'Tip: When the shaking stops, go to an open area.' },
        { criteria: 'reactionSpeed', message: 'Tip: DROP right away when the shaking starts.' }
      ],
      perfectTip: 'Tip: Try Test mode next (no hints).',
      hazardPenalty: 5,       // bawas bawat hazard na tinamaan o dinaanan
      dangerPenalty: 5,       // bawas bawat lapit sa bintana o mabibigat na gamit habang lumilindol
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

    // Mga warning at hint (tingnan ang js/components/warning.js). Hanggang 44 na character.
    // modes: ['training'] = hint na hindi lalabas sa Test mode. Ang walang modes ay lalabas
    //   sa lahat ng mode (ang unang alert at ang "pumunta na sa Safe Zone").
    // Ang aftershock ay may sariling warning (sa earthquake.aftershock.message, 6 s pagkatapos).
    // TODO: i-verify ang bawat mensahe sa PHIVOLCS/NDRRMC.
    warnings: [
      { trigger: { type: 'phase', phase: 'shaking', delay: 0 }, type: 'danger',
        message: 'EARTHQUAKE! DROP, COVER, and HOLD ON!', audio: 'voEarthquake' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 4 }, type: 'hint', onlyIf: 'notDropped',
        modes: ['training'], message: 'Press X to DROP.', audio: 'voDrop' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 7 }, type: 'hint', onlyIf: 'notCovered',
        modes: ['training'], message: 'Take cover under a sturdy table.', audio: 'voTakeCover' },

      // Bago matumba ang TV (9 s) at mabasag ang bintana (12 s)
      { trigger: { type: 'phase', phase: 'shaking', delay: 5 }, type: 'danger',
        modes: ['training'], message: 'Stay away from windows and heavy objects!', audio: 'voWindowsHeavy' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 15 }, type: 'danger', onlyIf: 'notCovered',
        modes: ['training'], message: 'Cover your head and neck!', audio: 'voCoverHead' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 15 }, type: 'hint', onlyIf: 'coveredNotHolding',
        modes: ['training'], message: 'Hold on to the table! (Hold O)', audio: 'voHoldOn' },

      { trigger: { type: 'phase', phase: 'after', delay: 1 }, type: 'hint',
        message: 'The shaking stopped. Go to the open court.', audio: 'voGoSafeZone' },

      { trigger: { type: 'phase', phase: 'after', delay: 3.5 }, type: 'hint',
        modes: ['training'], message: 'Watch out for broken glass.', audio: 'voBrokenGlass' },

      // Pagkatapos ng aftershock (6 hanggang 12 s). Batayan: lumayo sa poste at kable (outside.js).
      { trigger: { type: 'phase', phase: 'after', delay: 13 }, type: 'hint',
        modes: ['training'], message: 'Stay away from posts and wires.', audio: 'voPostsWires' }
    ]
  };
})();
