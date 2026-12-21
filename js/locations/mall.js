/*
  mall.js
  Config ng Mall (greybox: simpleng hugis lang). Parehong format ng object gaya ng
  classroom.js (tingnan ang paliwanag doon).

  May dalawang AREA. Isa lang ang naka-load kada pagkakataon; "fade" ang paglipat (pinto).
    1. mall    : ground floor ng mall (food court, mga tindahan, escalator, elevator)
    2. parking : open area sa labas, kung nasaan ang Safe Zone

  Sukat at direksyon ng mall (tingnan mula sa itaas):
    - Loob: 20m (x: -10 hanggang 10) x 16m (z: -8 hanggang 8), 4m ang taas.
    - Hilaga (z -8 hanggang -5): 3 tindahan.
        Damit (x -10 hanggang -4)   : salamin sa harap (glass storefront)
        Grocery (x -4 hanggang 2)   : bukas ang harap, may matataas na estante (shelves)
        Sapatos (x 2 hanggang 10)   : salamin sa harap
    - Pasilyo (z -5 hanggang 0), may nakabitin na karatula sa gitna.
    - Timog-kanluran (x -10 hanggang 0, z 0 hanggang 8): FOOD COURT na may 4 na matibay na mesa.
      Dito nagsisimula ang player, nakaharap sa -z (papunta sa pasilyo).
    - Timog-silangan: ESCALATOR paakyat (x 3 hanggang 4.5) at ELEVATOR (pader sa silangan).
    - Dalawang pinto palabas papunta sa parking:
        Silangan (x 10, z -4 hanggang -2): katabi ng salamin ng tindahan ng sapatos (delikado, MA2)
        Timog (z 8, x 6 hanggang 8): malayo sa salamin at estante (ligtas na ruta)

  Batayan ng tamang gawin sa mall (tingnan ang "Listahan ng i-verify (Mall)" sa ROADMAP.md):
    - Duck, Cover, and Hold habang lumilindol (PHIVOLCS, NDRRMC)
    - Lumayo sa salamin, estante, at mabibigat na bagay (OCD)
    - Huwag gumamit ng elevator; huwag umakyat sa mas mataas na palapag (PHIVOLCS, ayon sa mga ulat)
    - Pagkatapos ng lindol, lumikas papunta sa open space sa labas (MMDA mall drill)
  TODO: i-verify: escalator (puwede bang gamitin pababa?), at kung hihintayin ang mall marshal.
*/
(function () {

  // =====================================================================
  // AREA 1: LOOB NG MALL (ground floor)
  // =====================================================================
  var mall = [];
  function add(obj) {
    mall.push(obj);
  }
  var i;

  // ---------- Sahig, kisame, at pader ----------
  add({ id: 'floor', position: [0, -0.05, 0], size: [20, 0.1, 16], color: '#D7CCC8' });
  add({ id: 'ceiling', position: [0, 4.05, 0], size: [20, 0.1, 16], color: '#FAFAFA' });

  add({ id: 'wall-north', position: [0, 2, -8.05], size: [20.2, 4, 0.1], color: '#EFEBE9', solid: true });
  add({ id: 'wall-west', position: [-10.05, 2, 0], size: [0.1, 4, 16], color: '#EFEBE9', solid: true });
  // Pader sa silangan, may pinto (z -4 hanggang -2, 2.2m ang taas)
  add({ id: 'wall-east-a', position: [10.05, 2, -6], size: [0.1, 4, 4], color: '#EFEBE9', solid: true });
  add({ id: 'wall-east-b', position: [10.05, 2, 3], size: [0.1, 4, 10], color: '#EFEBE9', solid: true });
  add({ id: 'wall-east-top', position: [10.05, 3.1, -3], size: [0.1, 1.8, 2], color: '#EFEBE9' });
  // Pader sa timog, may pinto (x 6 hanggang 8, 2.2m ang taas)
  add({ id: 'wall-south-a', position: [-2, 2, 8.05], size: [16, 4, 0.1], color: '#EFEBE9', solid: true });
  add({ id: 'wall-south-b', position: [9, 2, 8.05], size: [2, 4, 0.1], color: '#EFEBE9', solid: true });
  add({ id: 'wall-south-top', position: [7, 3.1, 8.05], size: [2, 1.8, 0.1], color: '#EFEBE9' });

  // Maliit na sahig sa labas ng bawat pinto (dito ang "exit")
  add({ id: 'exit-east-floor', position: [10.6, -0.05, -3], size: [1.1, 0.1, 2], color: '#9E9E9E' });
  add({ id: 'exit-south-floor', position: [7, -0.05, 8.6], size: [2, 0.1, 1.1], color: '#9E9E9E' });

  // Karatula ng EXIT (bilingual, berde) sa ibabaw ng bawat pinto
  add({ id: 'exit-east-board', position: [9.97, 2.55, -3], size: [0.04, 0.45, 1.2], color: '#1B5E20' });
  add({ id: 'exit-east-text', shape: 'text', text: 'EXIT\nLABASAN', position: [9.94, 2.55, -3],
        rotation: [0, -90, 0], width: 1.6, wrapCount: 10, color: '#FFFFFF' });
  add({ id: 'exit-south-board', position: [7, 2.55, 7.97], size: [1.2, 0.45, 0.04], color: '#1B5E20' });
  add({ id: 'exit-south-text', shape: 'text', text: 'EXIT\nLABASAN', position: [7, 2.55, 7.94],
        rotation: [0, 180, 0], width: 1.6, wrapCount: 10, color: '#FFFFFF' });

  // ---------- Mga tindahan (hilaga) ----------
  // Pader sa pagitan ng mga tindahan
  add({ id: 'store-wall-1', position: [-4, 2, -6.5], size: [0.1, 4, 3], color: '#D7CCC8', solid: true });
  add({ id: 'store-wall-2', position: [2, 2, -6.5], size: [0.1, 4, 3], color: '#D7CCC8', solid: true });
  // Itaas ng harap ng mga tindahan (sa ibabaw ng salamin; hindi solid kasi mataas)
  add({ id: 'store-header', position: [0, 3.2, -5], size: [20, 1.6, 0.1], color: '#8D6E63' });

  // Tindahan ng damit: salamin sa harap, may pinto sa gitna (x -7.5 hanggang -6.5)
  add({ id: 'glass-clothes-1', position: [-8.75, 1.2, -5], size: [2.5, 2.4, 0.04], color: '#B3E5FC',
        solid: true, shakes: true, shakeAmount: 0.008 });
  add({ id: 'glass-clothes-2', position: [-5.25, 1.2, -5], size: [2.5, 2.4, 0.04], color: '#B3E5FC',
        solid: true, shakes: true, shakeAmount: 0.008 });
  add({ id: 'sign-clothes', shape: 'text', text: 'CLOTHES / DAMIT', position: [-7, 3.2, -4.94],
        width: 3, wrapCount: 16, color: '#FFFFFF' });
  add({ id: 'clothes-rack-1', position: [-8.5, 0.8, -6.8], size: [1.6, 1.6, 0.5], color: '#7986CB', shakes: true });
  add({ id: 'clothes-rack-2', position: [-5.5, 0.8, -6.8], size: [1.6, 1.6, 0.5], color: '#F06292', shakes: true });

  // Grocery: bukas ang harap, may 2 mahabang matataas na estante (2.2m), nakahanay sa x.
  // Ang nasa harap (shelf-2) ay matutumba pasulong papunta sa pasilyo (hazard).
  add({ id: 'sign-grocery', shape: 'text', text: 'GROCERY', position: [-1, 3.2, -4.94],
        width: 3, wrapCount: 16, color: '#FFFFFF' });
  var shelfZ = [-7.4, -5.9];
  for (i = 0; i < shelfZ.length; i++) {
    add({ id: 'shelf-' + (i + 1), position: [-1, 1.1, shelfZ[i]], size: [4.6, 2.2, 0.5], color: '#A1887F',
          solid: true, shakes: true, shakeAmount: 0.025, shakePhase: 100 + i });
    // Mga paninda (makukulay na kahon sa estante)
    add({ id: 'shelf-' + (i + 1) + '-goods', position: [-1, 1.5, shelfZ[i]], size: [4.4, 0.3, 0.56],
          color: i === 1 ? '#FFB74D' : '#81C784', shakes: true, shakeAmount: 0.025, shakePhase: 100 + i });
  }

  // Tindahan ng sapatos: salamin sa harap, may pinto sa gitna (x 5.5 hanggang 6.5)
  add({ id: 'glass-shoes-1', position: [3.75, 1.2, -5], size: [3.5, 2.4, 0.04], color: '#B3E5FC',
        solid: true, shakes: true, shakeAmount: 0.008 });
  add({ id: 'glass-shoes-2', position: [8.25, 1.2, -5], size: [3.5, 2.4, 0.04], color: '#B3E5FC',
        solid: true, shakes: true, shakeAmount: 0.008 });
  add({ id: 'sign-shoes', shape: 'text', text: 'SHOES / SAPATOS', position: [6, 3.2, -4.94],
        width: 3, wrapCount: 16, color: '#FFFFFF' });
  add({ id: 'shoe-display-1', position: [4, 0.5, -7], size: [2, 1, 0.8], color: '#FFFFFF', shakes: true });
  add({ id: 'shoe-display-2', position: [8, 0.5, -7], size: [2, 1, 0.8], color: '#FFFFFF', shakes: true });

  // ---------- Pasilyo: nakabitin na karatula (mahuhulog sa MA2) ----------
  add({ id: 'hanging-sign', position: [0, 3.2, -2.5], size: [2.6, 0.6, 0.08], color: '#C62828',
        shakes: true, shakeAmount: 0.05, shakePhase: 110 });
  add({ id: 'hanging-sign-text', shape: 'text', text: 'SALE!', position: [0, 3.2, -2.45],
        width: 3, wrapCount: 8, color: '#FFFFFF', shakes: true, shakeAmount: 0.05, shakePhase: 110 });

  // ---------- Food court (timog-kanluran) ----------
  add({ id: 'food-court-floor', position: [-5, 0.005, 4], size: [10, 0.01, 8], color: '#BCAAA4', shader: 'flat' });
  // Mga stall ng pagkain sa pader sa kanluran
  add({ id: 'food-counter', position: [-9.5, 0.55, 4], size: [0.9, 1.1, 6], color: '#FF8A65', solid: true, shakes: true });
  add({ id: 'food-sign', shape: 'text', text: 'FOOD COURT\nKAINAN', position: [-9.94, 2.6, 4],
        rotation: [0, 90, 0], width: 3, wrapCount: 12, color: '#BF360C' });

  // Matitibay na mesa (para sa Cover), parehong sukat ng sa Classroom.
  // TODO: i-verify sa PHIVOLCS/NDRRMC kung ligtas pagtaguan ang mesa sa food court.
  function addTable(id, x, z, phase) {
    add({ id: id, position: [x, 0.73, z], size: [1.4, 0.05, 0.8], color: '#5D4037',
          solid: true, crouchPassable: true, shakes: true, shakeAmount: 0.01, shakePhase: phase });
    var legs = [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]];
    var k;
    for (k = 0; k < legs.length; k++) {
      add({ id: id + '-leg-' + (k + 1), position: [x + legs[k][0], 0.35, z + legs[k][1]],
            size: [0.06, 0.7, 0.06], color: '#4E342E', shakes: true, shakeAmount: 0.01, shakePhase: phase });
    }
  }
  addTable('table-1', -7, 2.5, 120);
  addTable('table-2', -3.5, 2.5, 121);
  addTable('table-3', -7, 5.5, 122);
  addTable('table-4', -3.5, 5.5, 123);

  // ---------- Escalator paakyat (timog-silangan) ----------
  // Base (solid, para hindi madaanan) at pahilig na hagdan (palatandaan lang)
  add({ id: 'escalator-base', position: [3.75, 0.3, 4.75], size: [1.5, 0.6, 4.5], color: '#607D8B', solid: true });
  add({ id: 'escalator-steps', position: [3.75, 2, 4.5], size: [1.2, 0.1, 6.4], rotation: [-38.7, 0, 0],
        color: '#455A64' });
  add({ id: 'escalator-rail-left', position: [3.05, 2.5, 4.5], size: [0.1, 0.9, 6.4], rotation: [-38.7, 0, 0],
        color: '#263238' });
  add({ id: 'escalator-rail-right', position: [4.45, 2.5, 4.5], size: [0.1, 0.9, 6.4], rotation: [-38.7, 0, 0],
        color: '#263238' });
  add({ id: 'escalator-board', position: [3.75, 2.4, 1.6], size: [1.4, 0.45, 0.04], color: '#37474F' });
  add({ id: 'escalator-text', shape: 'text', text: 'ESCALATOR\nUP / 2F', position: [3.75, 2.4, 1.57],
        rotation: [0, 180, 0], width: 1.6, wrapCount: 11, color: '#FFFFFF' });
  add({ id: 'escalator-board-post', position: [3.75, 1.1, 1.6], size: [0.06, 2.2, 0.06], color: '#37474F' });

  // ---------- Elevator (pader sa silangan) ----------
  add({ id: 'elevator-frame', position: [9.98, 1.25, 4.75], size: [0.04, 2.5, 1.7], color: '#546E7A' });
  add({ id: 'elevator-doors', position: [9.95, 1.15, 4.75], size: [0.04, 2.3, 1.4], color: '#B0BEC5' });
  add({ id: 'elevator-door-line', position: [9.93, 1.15, 4.75], size: [0.02, 2.3, 0.03], color: '#455A64' });
  add({ id: 'elevator-text', shape: 'text', text: 'ELEVATOR\nELEBEYTOR', position: [9.94, 2.9, 4.75],
        rotation: [0, -90, 0], width: 1.8, wrapCount: 11, color: '#263238' });

  // ---------- Mga nakatagong hazard (lalabas habang lumilindol) ----------
  // Bubog sa sahig sa harap ng 2 tindahan na may salamin
  add({ id: 'clothes-glass-floor', position: [-7, 0.01, -4.4], size: [6, 0.02, 1.2], color: '#E1F5FE',
        shader: 'flat', hidden: true });
  add({ id: 'shoes-glass-floor', position: [6, 0.01, -4.4], size: [8, 0.02, 1.2], color: '#E1F5FE',
        shader: 'flat', hidden: true });
  // Mga panindang nahulog mula sa natumbang estante
  add({ id: 'spilled-goods-1', position: [-2.2, 0.12, -3.6], size: [0.5, 0.24, 0.4], color: '#FFB74D', hidden: true });
  add({ id: 'spilled-goods-2', position: [0.4, 0.1, -3.5], size: [0.4, 0.2, 0.35], color: '#81C784', hidden: true });
  // Debris sa pinto sa silangan
  add({ id: 'east-debris-1', position: [9.2, 0.15, -3.5], size: [0.8, 0.3, 0.6], color: '#9E9E9E', hidden: true });
  add({ id: 'east-debris-2', position: [9.5, 0.1, -2.5], size: [0.6, 0.2, 0.5], color: '#BDBDBD', hidden: true });

  // ---------- Ilaw sa kisame (kukurap sa MA3) ----------
  var lights = [[-5.25, 4], [-5.25, -2.5], [3.5, -2.5], [6.5, 3]];
  for (i = 0; i < lights.length; i++) {
    add({ id: 'light-' + (i + 1), position: [lights[i][0], 3.97, lights[i][1]], size: [1.2, 0.05, 0.3],
          color: '#FFFFFF', shader: 'flat', shakes: true, shakeAmount: 0.03 });
  }

  // =====================================================================
  // AREA 2: PARKING LOT (open area sa labas)
  // Harap ng mall sa likod (z 4 hanggang 5). Nakaharap ang player sa -z, papunta sa Safe Zone.
  // =====================================================================
  var parking = [];
  function addParking(obj) {
    parking.push(obj);
  }

  addParking({ id: 'parking-ground', position: [0, -0.05, -7.5], size: [28, 0.1, 25], color: '#757575' });
  addParking({ id: 'mall-facade', position: [0, 4, 4.5], size: [28, 8, 1], color: '#ECEFF1', solid: true });
  addParking({ id: 'mall-facade-sign', shape: 'text', text: 'MALL', position: [0, 6.5, 3.97],
              rotation: [0, 180, 0], width: 8, wrapCount: 8, color: '#C62828' });
  // Dalawang pinto ng mall (kung saan lumalabas ang player)
  addParking({ id: 'mall-door-east', position: [-6, 1.2, 3.98], size: [2, 2.4, 0.05], color: '#37474F' });
  addParking({ id: 'mall-door-south', position: [3, 1.2, 3.98], size: [2, 2.4, 0.05], color: '#37474F' });

  // Puting guhit ng parking
  var lineX = [-12, -9, 9, 12];
  for (i = 0; i < lineX.length; i++) {
    addParking({ id: 'parking-line-' + (i + 1), position: [lineX[i], 0.006, -10], size: [0.12, 0.01, 6],
                 color: '#FFFFFF', shader: 'flat' });
  }
  // Mga nakaparadang sasakyan (malayo sa Safe Zone)
  var cars = [[-10.5, -8, '#1565C0'], [-10.5, -12, '#E0E0E0'], [10.5, -8, '#B71C1C'], [10.5, -12, '#424242']];
  for (i = 0; i < cars.length; i++) {
    addParking({ id: 'car-' + (i + 1), position: [cars[i][0], 0.65, cars[i][1]], size: [1.8, 1.3, 3.8],
                 color: cars[i][2], solid: true, shakes: true, shakeAmount: 0.01 });
  }
  // Mga poste ng ilaw (malayo sa Safe Zone)
  var lampPosts = [[-7, -4], [7, -4], [-7, -15], [7, -15]];
  for (i = 0; i < lampPosts.length; i++) {
    addParking({ id: 'lamp-post-' + (i + 1), shape: 'cylinder', position: [lampPosts[i][0], 3, lampPosts[i][1]],
                 radius: 0.1, height: 6, color: '#9E9E9E', solid: true, shakes: true, shakeAmount: 0.02 });
  }

  // Bakod sa paligid (para hindi lumabas sa mapa)
  addParking({ id: 'fence-west', position: [-14, 0.5, -7.5], size: [0.1, 1, 25], color: '#8D8D8D', solid: true });
  addParking({ id: 'fence-east', position: [14, 0.5, -7.5], size: [0.1, 1, 25], color: '#8D8D8D', solid: true });
  addParking({ id: 'fence-south', position: [0, 0.5, -20], size: [28, 1, 0.1], color: '#8D8D8D', solid: true });

  // Safe Zone: berdeng sahig at karatula. Nakatago hanggang lumitaw ang Safe Zone.
  addParking({ id: 'safe-zone-floor', position: [0, 0.01, -10], size: [6, 0.02, 6], color: '#43A047', shader: 'flat', hidden: true });
  addParking({ id: 'safe-zone-post', position: [0, 0.9, -13.35], size: [0.1, 1.8, 0.1], color: '#5D4037', hidden: true });
  addParking({ id: 'safe-zone-board', position: [0, 2.2, -13.3], size: [3.2, 0.9, 0.08], color: '#1B5E20', hidden: true });
  addParking({ id: 'safe-zone-text', shape: 'text', text: 'EVACUATION AREA\nLIGTAS NA LUGAR',
              position: [0, 2.2, -13.25], width: 3, wrapCount: 16, color: '#FFFFFF', hidden: true });

  // =====================================================================
  // CONFIG NG LUGAR
  // (MA1: layout at basic na takbo. Ang hazards, danger zones, NPC, at arrow ay sa MA2 hanggang MA4.)
  // =====================================================================
  var exitDuringQuake = {
    id: 'exit-during-quake',
    message: 'Do not go outside while it is shaking!',
    summary: 'Went outside during the earthquake.'
  };

  LOCATIONS.mall = {
    name: 'Mall',
    startArea: 'mall',

    areas: {
      mall: {
        objects: mall,
        // Simula ng player: sa food court, sa pagitan ng 4 na mesa, nakaharap sa pasilyo
        playerStart: { x: -5.25, z: 4 },
        // Loob ng mall. Paglabas dito habang lumilindol = pagkakamali.
        room: { minX: -10, maxX: 10, minZ: -8, maxZ: 8 },
        // Mga pinto palabas. Gumagana lang kapag lumilindol na o tapos na.
        exits: [
          { id: 'exit-east', minX: 10.2, maxX: 11.2, minZ: -4, maxZ: -2, to: 'parking',
            spawn: { x: -6, z: 2.8 }, quakeMistake: exitDuringQuake },
          { id: 'exit-south', minX: 6, maxX: 8, minZ: 8.2, maxZ: 9.2, to: 'parking',
            spawn: { x: 3, z: 2.8 }, quakeMistake: exitDuringQuake }
        ]
      },
      parking: {
        objects: parking,
        playerStart: { x: 3, z: 2.8 },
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
        // Opsyonal: idagdag ang 'mallAmbience' sa GAME_CONFIG.audio.sounds kapag may
        // assets/audio/mall-ambience.mp3 na. Habang wala, tahimik lang.
        calm: 'mallAmbience',
        start: 'alarm',
        loop: 'rumble'
      },
      // TODO: i-verify kung anong hudyat (alarm o announcement) ang ginagamit ng mall.

      // Aftershock habang papalabas (tingnan ang earthquake.js at aftershock-check.js).
      // Tamang gawin: DROP, COVER, and HOLD ON ulit hanggang makalabas.
      // Batayan: NDRRMC chief Pama (ulat); PHIVOLCS (GMA News). TODO: i-verify sa opisyal na dokumento.
      aftershock: {
        enabled: true,
        at: 7,               // segundo pagkatapos ng lindol (mga kalagitnaan ng lakad papunta sa pinto)
        rampUp: 1,
        peakDuration: 4,
        rampDown: 1,
        intensity: 0.5,
        dropWithin: 3,
        message: 'AFTERSHOCK! DROP, COVER, and HOLD ON!',
        audio: 'voAftershock'   // voice-over (assets/audio/vo/)
      }
    },

    // Kumukurap na ilaw habang lumilindol (tingnan ang js/components/flicker.js).
    // Ang light-2 (sa pasilyo) ay mamamatay sa 10 s at hindi na sisindi.
    flicker: [
      { ids: ['light-2'], phase: 'shaking', until: 10, offColor: '#5A5A5A', endColor: '#5A5A5A' },
      { ids: ['light-1', 'light-3', 'light-4'], phase: 'shaking', offColor: '#5A5A5A' }
    ],

    // Mga mesa sa food court (Cover). Parehong sukat ng zone sa Classroom.
    coverZones: [
      { id: 'table-1', area: 'mall', safe: true, minX: -7.7, maxX: -6.3, minZ: 2.1, maxZ: 2.9 },
      { id: 'table-2', area: 'mall', safe: true, minX: -4.2, maxX: -2.8, minZ: 2.1, maxZ: 2.9 },
      { id: 'table-3', area: 'mall', safe: true, minX: -7.7, maxX: -6.3, minZ: 5.1, maxZ: 5.9 },
      { id: 'table-4', area: 'mall', safe: true, minX: -4.2, maxX: -2.8, minZ: 5.1, maxZ: 5.9 }
    ],

    // Mga hazard habang lumilindol (parehong format ng classroom.js; tingnan ang hazard.js).
    // at = segundo mula simula ng lindol. Lindol: 0-3s ramp up, 3-23s peak, 23-28s ramp down.
    // Batayan: lumayo sa salamin, estante, at mabibigat na bagay (OCD); salamin sa mall drill (MMDA).
    // TODO: i-verify sa PHIVOLCS/NDRRMC kung makatotohanan ang mga hazard na ito.
    hazards: [
      {
        // Nababasag na salamin ng tindahan ng sapatos (katabi ng pinto sa silangan)
        id: 'shoes-glass', area: 'mall', at: 8, sound: 'glassBreak',
        hide: ['glass-shoes-1', 'glass-shoes-2'],
        show: ['shoes-glass-floor'],
        hitZone: { minX: 2, maxX: 10, minZ: -5, maxZ: -3.8 },
        hitMessage: 'You were hit by glass from the store!',
        afterZone: { minX: 2, maxX: 10, minZ: -5, maxZ: -3.8 },
        zoneMessage: 'Broken glass! Stay away from the stores.',
        zoneSummary: 'Walked over broken glass by a store.'
      },
      {
        // Nababasag na salamin ng tindahan ng damit
        id: 'clothes-glass', area: 'mall', at: 12, sound: 'glassBreak',
        hide: ['glass-clothes-1', 'glass-clothes-2'],
        show: ['clothes-glass-floor'],
        hitZone: { minX: -10, maxX: -4, minZ: -5, maxZ: -3.8 },
        hitMessage: 'You were hit by glass from the store!',
        afterZone: { minX: -10, maxX: -4, minZ: -5, maxZ: -3.8 },
        zoneMessage: 'Broken glass! Stay away from the stores.',
        zoneSummary: 'Walked over broken glass by a store.'
      },
      {
        // Natutumbang estante sa grocery, pasulong papunta sa pasilyo
        id: 'falling-shelf', area: 'mall', at: 16, sound: 'crash',
        fall: { object: 'shelf-2', position: [-1, 0.25, -4.95], rotation: [90, 0, 0], duration: 0.8 },
        hide: ['shelf-2-goods'],
        show: ['spilled-goods-1', 'spilled-goods-2'],
        collider: { id: 'shelf-2', minX: -3.3, maxX: 1.3, minZ: -6.05, maxZ: -3.85 },
        hitZone: { minX: -3.4, maxX: 1.4, minZ: -6.1, maxZ: -3.7 },
        hitMessage: 'The falling shelf hit you!'
      },
      {
        // Nahuhulog na nakabitin na karatula sa pasilyo
        id: 'falling-sign', area: 'mall', at: 20, sound: 'crash',
        fall: { object: 'hanging-sign', position: [0, 0.05, -2.5], rotation: [90, 0, 0], duration: 0.6 },
        hide: ['hanging-sign-text'],
        hitZone: { minX: -1.5, maxX: 1.5, minZ: -3, maxZ: -2 },
        hitMessage: 'A falling sign hit you!'
      },
      {
        // Debris sa pinto sa silangan (ang delikadong ruta)
        id: 'exit-debris', area: 'mall', at: 22, sound: 'crash',
        show: ['east-debris-1', 'east-debris-2'],
        hitZone: { minX: 8.5, maxX: 10, minZ: -4, maxZ: -2 },
        hitMessage: 'You were hit by falling debris!',
        afterZone: { minX: 8.5, maxX: 10, minZ: -4, maxZ: -2 },
        zoneMessage: 'Debris here! Use another exit.',
        zoneSummary: 'Walked through debris at the exit.'
      }
    ],

    // Mga lugar na bawal lapitan (tingnan ang js/components/danger-zones.js).
    // TODO: i-verify sa PHIVOLCS/NDRRMC kung gaano kalayo dapat sa salamin at estante.
    dangerZones: [
      // Habang lumilindol: malapit sa salamin at estante (OCD; MMDA mall drill)
      { id: 'near-glass-clothes', area: 'mall', after: 2, minX: -10, maxX: -4, minZ: -5, maxZ: -3.5,
        message: 'Stay away from glass!',
        summary: 'Went near store glass during the earthquake.' },
      { id: 'near-glass-shoes', area: 'mall', after: 2, minX: 2, maxX: 10, minZ: -5, maxZ: -3.5,
        message: 'Stay away from glass!',
        summary: 'Went near store glass during the earthquake.' },
      { id: 'near-shelves', area: 'mall', after: 2, minX: -4, maxX: 2, minZ: -8, maxZ: -3.5,
        message: 'Stay away from tall shelves!',
        summary: 'Went near tall shelves during the earthquake.' },
      // Habang AT pagkatapos ng lindol: bawal ang elevator (PHIVOLCS ayon sa ulat; UNICEF PH)
      { id: 'used-elevator', area: 'mall', phase: ['shaking', 'after'], kind: 'rule',
        minX: 9, maxX: 10, minZ: 4, maxZ: 5.5,
        message: 'Do not use the elevator!',
        summary: 'Went to the elevator.' },
      // Habang AT pagkatapos ng lindol: huwag umakyat (PHIVOLCS ayon sa BusinessWorld).
      // Ang escalator PABABA ay hindi binibilang (TODO: i-verify).
      { id: 'went-up-escalator', area: 'mall', phase: ['shaking', 'after'], kind: 'rule',
        minX: 3, maxX: 4.5, minZ: 1.7, maxZ: 2.45,
        message: 'Do not go up! Go out on the ground floor.',
        summary: 'Tried to go up the escalator.' }
    ],

    // Mga NPC: 3 mamimili sa food court na gumagawa ng tamang aksyon (halimbawa para sa player).
    // Tingnan ang js/components/npc.js para sa format. Hindi solid, at walang epekto sa score.
    // - Habang lumilindol: yuyuko at magtatago sa ilalim ng pinakamalapit na mesa (hindi lalayo).
    // - Pagkatapos: lalabas sa ilalim ng mesa at lalakad papunta sa pinto sa timog (ligtas na ruta).
    // - Sa aftershock (7 s pagkatapos ng lindol): yuyuko ulit hanggang tumigil (mga 13 s), saka
    //   itutuloy ang lakad. Tantiyado ang oras ng bawat utos para tumapat sa aftershock.
    // TODO: i-verify sa PHIVOLCS/NDRRMC: tama bang yumuko lang sa kinatatayuan kapag
    //   aftershock habang naglalakad (walang malapit na mesa)?
    npcs: {
      modes: ['training'],
      walkSpeed: 1.0,
      crouchSpeed: 0.5,
      people: [
        {
          // Mamimili sa harap ng table-1, naglalakad-lakad habang normal
          id: 'shopper-1', scale: 1.0,
          colors: { shirt: '#00897B', pants: '#37474F', skin: '#C68E6A', hair: '#212121' },
          start: { x: -7, z: 1.8, pose: 'stand' },
          // Puwesto sa Safe Zone (parking), sa likod, malayo sa dinadaanan ng player
          safeSpot: { x: 1.5, z: -11.8 },
          onCalm: [
            { to: [-8.3, 1.3] }, { wait: 2 }, { to: [-7, 1.8] }, { wait: 3 }, { repeat: true }
          ],
          onShaking: [
            { wait: 0.6 }, { pose: 'crouch' }, { to: [-7, 2.5] }
          ],
          onAfter: [
            { wait: 3 }, { to: [-7, 1.6] }, { pose: 'stand' }, { wait: 0.4 }, { to: [-5.5, 1.2] },
            { pose: 'crouch' }, { wait: 6.5 }, { pose: 'stand' },      // aftershock
            { to: [7, 1.2] }, { to: [7, 8.6] }, { hide: true }
          ]
        },
        {
          // Mamimili sa table-2
          id: 'shopper-2', scale: 0.95,
          colors: { shirt: '#FDD835', pants: '#1A237E', skin: '#D2A07A', hair: '#3E2723' },
          start: { x: -3.5, z: 1.8, pose: 'stand' },
          safeSpot: { x: 2.3, z: -11.2 },
          onShaking: [
            { wait: 0.8 }, { pose: 'crouch' }, { to: [-3.5, 2.5] }
          ],
          onAfter: [
            { wait: 4 }, { to: [-3.5, 1.6] }, { pose: 'stand' }, { wait: 0.3 }, { to: [-3, 1.2] },
            { pose: 'crouch' }, { wait: 6.5 }, { pose: 'stand' },      // aftershock
            { to: [7, 1.2] }, { to: [7, 8.6] }, { hide: true }
          ]
        },
        {
          // Mamimili sa likod ng table-4
          id: 'shopper-3', scale: 1.05,
          colors: { shirt: '#5E35B1', pants: '#4E342E', skin: '#B97A57', hair: '#000000' },
          start: { x: -3.5, z: 6.2, pose: 'stand' },
          safeSpot: { x: -1.8, z: -12.0 },
          onShaking: [
            { wait: 1 }, { pose: 'crouch' }, { to: [-3.5, 5.5] }
          ],
          onAfter: [
            { wait: 3.5 }, { to: [-3.5, 6.2] }, { pose: 'stand' }, { wait: 0.3 }, { to: [-2, 6.2] },
            { pose: 'crouch' }, { wait: 6.5 }, { pose: 'stand' },      // aftershock
            { to: [-2, 1.2] }, { to: [7, 1.2] }, { to: [7, 8.6] }, { hide: true }
          ]
        }
      ]
    },

    // Mga arrow sa sahig papunta sa Safe Zone (tingnan ang js/components/route-guide.js).
    // Training mode lang. Lalabas kasabay ng Safe Zone (pagkatapos ng lindol).
    // Ruta: harap ng food court, pakanan (malayo sa salamin, estante, at escalator),
    // tapos sa pinto sa timog. Hindi dumadaan sa pinto sa silangan (may debris at salamin).
    routeGuide: {
      modes: ['training'],
      spacing: 1.2,
      color: '#FFD600',
      paths: [
        { area: 'mall', points: [[-5.25, 1.2], [7, 1.2], [7, 8.0]] },
        // Sa parking: mula sa alinmang pinto papunta sa Safe Zone
        { area: 'parking', points: [[3, 2.0], [1.5, -6.6]] },
        { area: 'parking', points: [[-6, 2.0], [-1.8, -6.6]] }
      ]
    },

    // Scoring (PLAN.md Section 12): parehong criteria at puntos ng Classroom, dahil pareho ang
    // tamang aksyon sa loob ng gusali (Duck, Cover, and Hold, tapos lumikas).
    // Dagdag na bawas: hazard (5) at lapit sa salamin o estante (5). Ang elevator at escalator
    // ay "rule", kaya nawawala ang puntos ng safeEvacuation.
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
        { mistakes: ['used-elevator'], message: 'Tip: Do not use the elevator.' },
        { mistakes: ['went-up-escalator'], message: 'Tip: Do not go up to a higher floor.' },
        { mistakes: ['near-glass-clothes', 'near-glass-shoes', 'near-shelves', 'shoes-glass-hit',
                     'shoes-glass-zone', 'clothes-glass-hit', 'clothes-glass-zone', 'falling-shelf-hit'],
          message: 'Tip: Stay away from glass and tall shelves.' },
        { mistakes: ['falling-sign-hit', 'exit-debris-hit', 'exit-debris-zone'],
          message: 'Tip: Avoid hanging signs and fallen debris.' },
        { mistakes: ['aftershock-no-drop'],
          message: 'Tip: DROP, COVER, and HOLD ON in aftershocks too.' },
        { criteria: 'safeEvacuation', message: 'Tip: When the shaking stops, go outside.' },
        { criteria: 'reactionSpeed', message: 'Tip: DROP right away when the shaking starts.' }
      ],
      perfectTip: 'Tip: Try Test mode next (no hints).',
      hazardPenalty: 5,       // bawas bawat hazard na tinamaan o dinaanan
      dangerPenalty: 5,       // bawas bawat lapit sa salamin o estante habang lumilindol
      timeLimit: 180,
      resultDelay: 2.5,
      feedback: [
        { minPercent: 90, message: 'Excellent! You are ready for an earthquake.' },
        { minPercent: 60, message: 'Good job, but some things need work.' },
        { minPercent: 0, message: 'Try again. Review Drop, Cover, Hold On.' }
      ]
    },

    // Safe Zone sa parking lot (open area sa labas). Lumikas papunta sa open space
    // pagkatapos ng lindol: ayon sa MMDA mall drill (Rappler).
    safeZone: {
      area: 'parking',
      minX: -3, maxX: 3, minZ: -13, maxZ: -7,
      message: 'You reached the safe area!',
      sound: 'safeZone',
      mistakeDuringQuake: true,
      activate: { phase: 'after', delay: 1 },
      markerIds: ['safe-zone-floor', 'safe-zone-post', 'safe-zone-board', 'safe-zone-text'],
      // Mall marshal sa kanang gilid ng Safe Zone
      rescuer: {
        id: 'rescuer', position: [4, -10], scale: 1.05,
        message: 'SAFE ZONE HERE!\nDITO!',
        colors: { shirt: '#FF6D00', pants: '#263238', skin: '#C68E6A', hair: '#212121' },
        stripeColor: '#FFEB3B'
      }
    },

    // Mga warning at hint (tingnan ang js/components/warning.js). Hanggang 44 na character.
    // modes: ['training'] = hint na hindi lalabas sa Test mode. Ang walang modes ay lalabas
    //   sa lahat ng mode (ang unang alert at ang "pumunta na sa Safe Zone").
    // Ang aftershock ay may sariling warning (sa earthquake.aftershock.message, 7 s pagkatapos).
    // TODO: i-verify ang bawat mensahe sa PHIVOLCS/NDRRMC.
    warnings: [
      { trigger: { type: 'phase', phase: 'shaking', delay: 0 }, type: 'danger',
        message: 'EARTHQUAKE! DROP, COVER, and HOLD ON!', audio: 'voEarthquake' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 4 }, type: 'hint', onlyIf: 'notDropped',
        modes: ['training'], message: 'Press X to DROP.', audio: 'voDrop' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 7 }, type: 'hint', onlyIf: 'notCovered',
        modes: ['training'], message: 'Take cover under a sturdy table.', audio: 'voTakeCover' },

      // Bago mabasag ang 2nd na salamin (12 s) at matumba ang estante (16 s)
      { trigger: { type: 'phase', phase: 'shaking', delay: 10 }, type: 'danger',
        modes: ['training'], message: 'Stay away from glass and tall shelves!', audio: 'voGlassShelves' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 15 }, type: 'danger', onlyIf: 'notCovered',
        modes: ['training'], message: 'Cover your head and neck!', audio: 'voCoverHead' },

      { trigger: { type: 'phase', phase: 'shaking', delay: 15 }, type: 'hint', onlyIf: 'coveredNotHolding',
        modes: ['training'], message: 'Hold on to the table! (Hold O)', audio: 'voHoldOn' },

      { trigger: { type: 'phase', phase: 'after', delay: 1 }, type: 'hint',
        message: 'The shaking stopped. Go to the parking lot.', audio: 'voGoSafeZone' },

      { trigger: { type: 'phase', phase: 'after', delay: 4.5 }, type: 'hint',
        modes: ['training'], message: 'Do not use the elevator.', audio: 'voElevator' },

      // Pagkatapos ng aftershock (7 hanggang 13 s)
      { trigger: { type: 'phase', phase: 'after', delay: 14 }, type: 'hint',
        modes: ['training'], message: 'Avoid broken glass and fallen objects.', audio: 'voDebris' }
    ]
  };
})();
