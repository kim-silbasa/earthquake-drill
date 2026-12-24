# ROADMAP.md: Classroom (Must have)

Saklaw: lahat ng **Must have** sa `PLAN.md` Section 11 para sa **Classroom** lang.
Hindi kasama: Firebase, dashboard, at Mall. Ang **Labas ng building** ay nasa dulo ng file na ito (O1 hanggang O5).

Isang milestone kada utos. Sa dulo ng bawat isa: i-check ang checkbox, ipaliwanag ang ginawa, magbigay ng test checklist, at huminto. Ang susunod ay gagawin lang kapag sinabing **"ituloy"**.

## Para sa lahat ng milestone

- **Laptop:** Live Server sa Chrome o Edge, at bukas ang console (F12).
- **Oculus Go:** i-upload sa GitHub Pages o Netlify (HTTPS), buksan sa Oculus Browser, at pindutin ang "Enter VR".
- Inuuna ang mga milestone na may pinakamalaking risk sa Go: controller, bilis ng scene, at hilo.
- **Input:** nakikinig ang laro sa mga **action** (DROP, HOLD, START), hindi sa partikular na button. Iisang action ang ipinapadala ng keyboard, PS4, at Go controller, kaya walang babaguhin sa logic ng laro kapag nagpalit ng controller.
- **Audio:** opsyonal sa code. Kapag wala ang isang file, tuloy ang laro nang walang tunog.

## Mga desisyon

| Tanong | Desisyon |
|---|---|
| Comfort option | `shakeIntensity` at `comfortMode` bilang **config flag** sa M3. Ang toggle sa menu ay ginawa sa C1 (tingnan sa "Iba pang Should have"). |
| Training/Test mode | Hindi kasama (Should have). Nakapirmi muna sa `mode: "training"` ang session record. |
| User ID | `guest` muna. Pag-uusapan kapag Firebase na. |
| Audio | Opsyonal sa code. Eksaktong pangalan ng file sa ibaba. |

## Mga audio file (`assets/audio/`)

| File | Gamit | Milestone | Loop |
|---|---|---|---|
| `earthquake-rumble.mp3` | Ugong ng lindol | M3 | Oo |
| `alarm.wav` | Hudyat ng lindol | M3 | Hindi |
| `classroom-ambience.mp3` | Normal na eksena (opsyonal) | M3 | Oo |
| `warning-danger.wav` | Danger warning | M5 | Hindi |
| `warning-hint.wav` | Hint | M5 | Hindi |
| `crash.mp3` | Natumbang bookshelf o debris | M6 | Hindi |
| `glass-break.mp3` | Basag na salamin | M6 | Hindi |
| `safe-zone.wav` | Pagdating sa Safe Zone | M6 | Hindi |
| `ui-select.wav` | Pagpili sa menu (opsyonal) | M8 | Hindi |

> **Mungkahi (hindi na hadlang):** paliitin ang `earthquake-rumble.mp3`, na 11 MB ngayon. Kumuha ng 10 hanggang 20 segundo, gawing mono, at i-export sa 96 kbps (mga 150 hanggang 250 KB). Paliitin din ang `classroom-ambience.mp3` sa 20 hanggang 30 segundo. Sa M3, HTML audio (streaming) ang ginamit kaya hindi na binubuksan nang buo sa memory ang file. Pero mas mabilis pa ring mag-load sa Go ang maliit na file. Gamitin ang parehong pangalan para walang babaguhin sa code.
>
> Mga credit at lisensya: `assets/audio/CREDITS.md`.

---

## Mga milestone

- [x] **M0: Starter project** (A-Frame 1.4.2, gamepad movement)
- [x] **M1: Controls: keyboard, PS4, at Go controller**
- [x] **M2: Classroom greybox mula sa config, at performance check**
- [x] **M3: Earthquake engine at camera shake**
- [x] **M4: Drop, Cover, Hold On**
- [x] **M5: Warning component**
- [x] **M6: Mga hazard, paglikas, at Safe Zone**
- [x] **M7: Scoring at result screen**
- [x] **M8: Start screen at Location Select**
- [ ] **M9: Buong run sa Go at pag-polish**
- [x] **M10 (Nice to have, hiniling ng team): NPC na guro at 2 estudyante**

---

### M1: Controls: keyboard, PS4, at Go controller

- **Layunin:**
  - Siguraduhing nababasa ang PS4 controller **habang nasa VR mode** sa Go.
  - I-map ang mga button sa action:

    | Keyboard | PS4 | Go controller (backup) | Action |
    |---|---|---|---|
    | WASD / arrow keys | Left stick | Touchpad | Paglakad |
    | Space | X | Trigger | DROP |
    | E (hold) | Circle (hold) | Touchpad click (hold) | HOLD / BITAW |
    | Enter | Options | Sa M8 (trigger sa menu) | START |

  - Papatayin ang default na WASD ng A-Frame camera. Ang keyboard ay dadaan sa parehong logic ng `gamepad-move` para pareho ang bilis, at para gumana ito sa collision (M2) at sa Drop (M4).
  - May debug text na nagpapakita ng huling action na napindot.
- **Mga file:**
  - `js/config.js` (bago): mapping ng button at key, at iba pang global setting
  - `js/components/gamepad-input.js` (bago)
  - `js/components/gamepad-move.js`
  - `index.html`
  - `js/main.js`
- **Test sa laptop:**
  - Gumagalaw sa WASD at sa stick.
  - Space o X: lalabas ang "DROP".
  - Hawak ng E o Circle: lalabas ang "HOLD", at "BITAW" kapag binitawan.
  - Enter o Options: lalabas ang "START".
- **Test sa Go:**
  - Parehong test sa loob ng Enter VR, gamit ang PS4.
  - Pagkatapos, subukan ang Go controller lang.
  - I-report kung aling controller ang lumalabas sa "Ginagamit:".
- **Risk:** puwedeng hindi lumabas ang PS4 sa `getGamepads()` habang nasa VR. Kung mangyari ito, Go controller ang gagamitin; kung pareho silang hindi gumana, gaze. Ito ang pinakamalaking risk, kaya ito ang una. Napapatunayan ng keyboard na tama ang laro, pero hindi nito napapatunayang gumagana ang PS4 sa Go.
- **Commit:** `Add input actions for keyboard, gamepad, and Go controller`

### M2: Classroom greybox mula sa config, at performance check

- **Layunin:**
  - Itayo ang classroom (8m x 6m) gamit ang simpleng hugis lang (walang `.glb`).
  - Laman: pader, dalawang pinto (harap at likod), pisara, mesa ng guro, 12 desk, isang matibay na mesa, bookshelf, bintana, ilaw o ceiling fan, at pasilyo.
  - Lahat ay galing sa config, hindi hardcoded sa HTML.
  - Simpleng collision para hindi makatagos sa pader o sa mga gamit.
  - Sukatin ang FPS sa Go.
- **Mga file:**
  - `js/locations/classroom.js` (bago)
  - `js/location-loader.js` (bago)
  - `js/components/fps-counter.js` (bago): FPS sa loob ng VR
  - `js/components/gamepad-move.js`: collision
  - `js/config.js`: `player.radius`, `graphics.shader`, `LOCATIONS`
  - `index.html`
- **Test sa laptop:**
  - Kumpleto ang kwarto at hindi ka makatagos sa pader.
  - Nakikita ang FPS sa `stats` panel.
- **Test sa Go:**
  - I-report ang FPS (target: mga 60 o higit pa).
  - Sabihin kung may lag o pagkautal habang naglalakad.
- **Risk:** puwedeng mabagal ito sa Go. Kung mangyari, babawasan ang mga object at hindi gagamit ng anino.
- **Commit:** `Build classroom greybox from location config with simple collision`

### M3: Earthquake engine at camera shake

- **Layunin:**
  - Mga yugto ng lindol: `calm`, `shaking` (may ramp up, peak, at ramp down), tapos `after`. Ang tagal ng bawat yugto ay nasa config.
  - Yumayanig ang mga object na may `shakes: true` sa config.
  - Camera shake: **position lang**, 1 hanggang 2 cm. Ilalagay ito sa entity sa pagitan ng rig at camera, para hindi ito ma-override ng headset.
  - May `shakeIntensity` at `comfortMode` sa config.
  - Audio:
    - Tutunog ang `alarm.wav` sa simula ng lindol.
    - Ang `earthquake-rumble.mp3` ay naka-loop, at sumusunod ang volume nito sa lakas ng lindol.
    - Opsyonal ang `classroom-ambience.mp3` sa normal na eksena.
  - Puwedeng paikliin ang `calm` sa config para mabilis ang pag-test.
- **Mga file:**
  - `js/components/earthquake.js` (bago)
  - `js/components/camera-shake.js` (bago)
  - `js/components/shake-object.js` (bago): yanig ng bawat gamit
  - `js/audio.js` (bago): `GameAudio` (HTML audio, streaming, para hindi mabigat sa memory)
  - `js/locations/classroom.js`: `shakes` sa mga gamit at `earthquake` config
  - `js/location-loader.js`
  - `js/config.js`: `earthquake`, `audio`, `debug`
  - `js/main.js`
  - `index.html`: `#shake-holder` sa pagitan ng rig at camera
- **Test sa laptop:**
  - Kita ang yanig at ang ramp up/down, at sumasabay ang tunog.
  - Kapag `comfortMode: true`, gumagalaw ang mga gamit pero hindi ang camera.
- **Test sa Go:**
  - Comfort rating (1 hanggang 5) mula sa bawat member.
  - FPS habang lumilindol.
  - May "tik" ba sa loop ng rumble?
- **Risk:**
  - Hilo: ibababa ang intensity.
  - Bumabagal kapag maraming object ang yumayanig: lilimitahan kung ilan.
  - Puwedeng i-block ng browser ang tunog hangga't walang pindot ang user.
  - Malaking audio file: kailangang paliitin muna ang rumble.
- **Commit:** `Add earthquake phases, object shake, and position-only camera shake`

### M4: Drop, Cover, Hold On

- **Layunin:**
  - **DROP:** bababa ang view at babagal ang lakad.
  - **Cover:** nasa ilalim ng matibay na mesa. Ang "cover zone" ay nasa config, at may hiwalay na zone para sa mga mesang delikado ang itaas.
  - **HOLD:** hawak ang button hanggang matapos ang lindol.
  - Ire-record kung ano ang ginawa at kailan, para sa scoring sa M7.
  - Habang naka-DROP, hindi na harang ang mesa sa collision para makapasok sa ilalim nito.
- **Mga file:**
  - `js/components/player-actions.js` (bago)
  - `js/locations/classroom.js`: `coverZones` at `crouchPassable` sa mesa
  - `js/components/gamepad-move.js`: bilis kapag naka-DROP/HOLD, pagpasok sa ilalim ng mesa
  - `js/location-loader.js`, `js/config.js` (`crouchDepth`, `crouchSpeedFactor`, `crouchTime`), `js/main.js`, `index.html`
- **Test sa laptop at Go:**
  - DROP, gapang papunta sa ilalim ng mesa, tapos HOLD.
  - Tingnan sa console kung tama ang naka-record.
  - Sa Go: natural ba ang taas ng view kapag naka-DROP?
- **Risk:** sa VR, puwedeng i-override ng headset ang taas ng camera. Kaya ibababa ang entity sa itaas nito, hindi ang camera mismo.
- **Kaligtasan:**
  - `TODO: i-verify`: eksaktong hakbang ng DCHO ayon sa PHIVOLCS.
  - `TODO: i-verify`: ano ang "matibay na mesa".
  - `TODO: i-verify`: ano ang gagawin kung walang mesa.
  - `TODO: i-verify`: puwede bang gumalaw papunta sa mesa habang lumilindol.
- **Commit:** `Add Drop, Cover, Hold On actions tied to earthquake phases`

### M5: Warning component

- **Layunin:**
  - Iisang reusable na `warning` component.
  - Bawat warning ay may `trigger` (oras o yugto ng lindol), `message` (Tagalog), `type` (`hint` o `danger`), at opsyonal na `audio`.
  - Itsura:
    - 1.5 hanggang 2 m ang layo at bahagyang nasa ibaba ng gitna ng view.
    - Malaki at 1 hanggang 2 linya lang.
    - Pula o orange para sa danger, asul o berde para sa hint.
    - Nawawala pagkatapos ng 3 hanggang 4 segundo.
    - Pumipila kapag sabay-sabay ang mga warning.
  - Default na tunog: `warning-danger.wav` para sa danger at `warning-hint.wav` para sa hint.
  - Bukas ang disenyo ng `trigger` para madaling idagdag ang `proximity` (Should have) sa susunod.
- **Mga file:**
  - `js/components/warning.js` (bago)
  - `js/locations/classroom.js`: listahan ng warning, base sa PLAN Section 7
  - `js/config.js`: `warnings` (tagal, kulay, tunog), `debug.showPanel`, tunog ng warning
  - `index.html`: `#warning` sa loob ng camera; ibinaba ang debug panel
  - `js/main.js`
- **Test sa laptop:** lumalabas ang bawat warning sa tamang oras, may tunog, at nawawala.
- **Test sa Go:** **nababasa ba nang malinaw** sa resolution ng Go? Komportable ba ang posisyon ng text?
- **Risk:** malabong text sa Go. Kung mangyari, lalakihan ang font at paiikliin ang mensahe.
- **Kaligtasan:** `TODO: i-verify` ang bawat mensahe sa PHIVOLCS/NDRRMC.
- **Commit:** `Add reusable config-driven warning component`

### M6: Mga hazard, paglikas, at Safe Zone

- **Layunin:**
  - Mga hazard:
    - Nahuhulog na ilaw o ceiling tile sa ibabaw ng ibang mesa
    - Natumbang bookshelf na humaharang sa isang exit (`crash.mp3`)
    - Bubog malapit sa bintana (`glass-break.mp3`)
    - Nakaharang na upuan
  - Mga ruta: isang ligtas na ruta at isang may hazard.
  - Ang pagpasok sa hazard zone ay ire-record bilang pagkakamali.
  - Daan: pasilyo, tapos hagdan (**fade transition lang**), tapos quadrangle. Iisang area lang ang naka-load kada pagkakataon.
  - Safe Zone sa quadrangle: berdeng sahig at karatulang "LIGTAS NA LUGAR / EVACUATION AREA".
    - Kapag pumasok pagkatapos ng lindol: tapos ang scenario (`safe-zone.wav`).
    - Kapag lumabas ng classroom habang lumilindol pa: pagkakamali.
- **Mga file:**
  - `js/components/hazard.js` (bago)
  - `js/components/safe-zone.js` (bago)
  - `js/components/fade-screen.js` (bago)
  - `js/components/area-exits.js` (bago): hagdan at paglabas sa kwarto
  - `js/locations/classroom.js`: hinati sa `areas` (classroom, quadrangle), `hazards`, `safeZone`; inilipat ang bookshelf malapit sa pinto sa harap
  - `js/location-loader.js`: `loadArea()`, `setCollider()`, `hidden`, karatula (`shape: 'text'`)
  - `js/components/warning.js` (`show-warning` event), `player-actions.js` (cover bawat area), `gamepad-move.js` (makaalis kapag naipit), `js/config.js`, `js/main.js`, `index.html`
- **Test sa laptop:**
  - Subukan ang dalawang ruta.
  - Subukang lumabas habang lumilindol: dapat ma-record na pagkakamali.
  - Pumasok sa Safe Zone pagkatapos ng lindol: dapat matapos ang scenario.
- **Test sa Go:** maayos ba ang fade, o may pagkautal o itim na screen nang matagal?
- **Risk:** puwedeng mautal ang Go kapag nagpapalit ng area. Kaya maliit lang dapat ang bawat area.
- **Kaligtasan:**
  - `TODO: i-verify`: kailan ligtas lumabas.
  - `TODO: i-verify`: maglakad at huwag tumakbo.
  - `TODO: i-verify`: alin ang tamang exit.
  - `TODO: i-verify`: ano ang gagawin pagdating sa quadrangle.
- **Commit:** `Add hazards, evacuation route with fade transition, and Safe Zone`

### M7: Scoring at result screen

- **Layunin:**
  - Mga puntos mula sa PLAN Section 12, nakalagay sa config.
  - Timer: nagsisimula sa lindol at humihinto sa Safe Zone.
  - May takdang oras. Kapag lumampas: "Hindi ka pa nakarating sa ligtas na lugar."
  - Result screen sa VR: score, oras, listahan ng pagkakamali (Tagalog), at feedback. START para ulitin.
  - Session record (user ID `guest`, lugar, `mode: "training"`, score, oras, mga pagkakamali, petsa), sa **console** muna. Hindi gagamit ng localStorage.
- **Mga file:**
  - `js/components/scoring.js` (bago)
  - `js/components/result-screen.js` (bago)
  - `js/locations/classroom.js`: `scoring` (puntos, timeLimit, mga mensahe, feedback), `zoneSummary`
  - `hazard.js`, `area-exits.js`, `safe-zone.js`: `kind` at `summary` sa bawat pagkakamali
  - `player-actions.js` (hindi na gumagalaw sa result), `warning.js` (tumitigil sa result), `js/config.js` (`session`), `js/main.js`, `index.html`
- **Test sa laptop:** gumawa ng isang perpektong run at isang run na maraming mali, at ihambing ang score at ang record sa console.
- **Test sa Go:** nababasa ba ang result screen? Gumagana ba ang START para ulitin?
- **Risk:** puwedeng mahirap basahin ang mahabang listahan ng pagkakamali sa Go. Kung mangyari, ipapakita lang ang pinakamahalagang 3.
- **Commit:** `Add config-driven scoring and result screen`

### M8: Start screen at Location Select

- **Layunin:**
  - **Start screen:** instructions at controller check.
  - **Location Select:** pipili gamit ang stick o keyboard, at kukumpirmahin gamit ang DROP (X o Space).
    - Classroom: aktibo.
    - Labas ng building at Mall: nakalagay pero naka-"Malapit na".
  - `ui-select.wav` kapag pumipili.
  - Daloy ng laro: start, select, laro, result, at balik sa select.
  - Dito rin magbubukas ang audio, dahil kailangan muna ng pindot ng user bago tumunog.
- **Mga file:**
  - `js/components/menu.js` (bago)
  - `js/main.js`: daloy ng laro (bagong `#location-root` sa bawat laro, walang reload)
  - `js/config.js`: `menu.locations` (4 na scene: Classroom, Labas ng building, Mall, Bahay; Classroom lang ang bukas), `debug.skipMenu` (pinalitan ang `autoStart`), tunog na `uiSelect`
  - `js/audio.js`: `stopAll()`
  - `result-screen.js` (`result-continue` imbes na reload), `earthquake.js` (`startOnLoad`),
    `warning.js` (nililinis ang sarili), `camera-shake.js` at `gamepad-move.js` (hinahanap ulit ang bagong lugar),
    oras mula sa `sceneEl.time` sa mga component ng lugar
  - `index.html`: `#menu`, `#menu-floor`; tinanggal ang nakapirming `#location-root`
- **Test sa laptop at Go:** kumpletuhin ang buong daloy nang dalawang beses, nang hindi nire-refresh ang page.
- **Risk:** puwedeng bumigat ang memory kapag paulit-ulit ang pag-load. I-check ang FPS sa ikalawang run.
- **Commit:** `Add start screen and location select with classroom`

### M9: Buong run sa Go at pag-polish

- **Layunin:**
  - Isang buong session sa Go, mula simula hanggang dulo.
  - Ayusin ang FPS, laki ng text, lakas ng shake, volume, at tagal ng bawat yugto. Ang normal na eksena ay 2 hanggang 3 minuto ayon sa PLAN.
  - I-check ang Must have checklist.
- **Mga file:** config at maliliit na ayos lang. Walang bagong feature.
- **Test:** 2 o 3 member ang maglalaro nang buo, tapos ire-record ang FPS, comfort, at anumang bug.
- **Risk:** kulang sa oras. Kung mangyari, M1 hanggang M7 ang uunahin.
- **Commit:** `Tune classroom run for Oculus Go`

#### M9 bahagi 1: Tapos na (hindi kailangan ng data mula sa Go)

- `GAME_CONFIG.debug.enabled` = master switch ng lahat ng pang-test na setting.
  - `true` = pang-test: may debug panel at FPS panel.
  - `false` = totoong session: walang debug panel, walang FPS panel, walang skipMenu, at normal ang haba ng eksena.
- `debug.showStats`: ang FPS panel ay idinadagdag na ng `main.js`. Wala na ito sa `index.html`.
- `debug.calmDuration` = `null`. Ang normal na eksena ay galing sa config ng bawat lugar.
  - Mula 2026-12-16, pansamantalang `10` habang ginagawa ang mga scene. **Naibalik na sa `null` noong 2026-12-22.**
  - **Desisyon ng team (2026-12-22):** **120 segundo (2 minuto)** na ang normal na eksena sa lahat ng lugar, hindi na 150. Nasa loob pa rin ito ng 2 hanggang 3 minuto ng PLAN.

#### M9 bahagi 2: Naghihintay sa resulta ng test sa Go

Hindi pa babaguhin ang mga numerong ito hangga't walang report:

| Setting | Saan | Ngayon | Ire-report |
|---|---|---|---|
| FPS | (sukat) | ? | Ilang FPS habang lumilindol? |
| Lakas ng shake | `config.js` `earthquake.shakeIntensity` | 0.015 | Nahilo ba? Masyadong mahina o malakas? |
| Yanig ng gamit | `config.js` `earthquake.objectShakeAmount` | 0.02 | Kita ba ang yanig? |
| Volume | `config.js` `audio.sounds` | iba-iba | May sobrang lakas o hina ba? |
| Laki ng warning text | `warning.js` | 1.5 × 0.32 m | Nababasa ba agad? |
| Bilis ng lakad | `index.html` `gamepad-move` | 1.5 | Mabagal, sakto, o mabilis? |
| Normal na eksena | `calmDuration` sa config ng bawat lugar | 120 s | Nainip ba ang player? |
| Tagal ng lindol | `classroom.js` `rampUp`, `peakDuration`, `rampDown` | 3 + 20 + 5 s | Sapat ba para makapagtago? |

#### Must have checklist (PLAN Section 11)

Lagyan ng check kapag nasubukan na **sa Go** (hindi lang sa laptop).

- [ ] Earthquake engine: normal na eksena, lindol (ramp up, peak, ramp down), at tapos na ang lindol
- [ ] Camera shake: position lang, may comfort option (`comfortMode`)
- [ ] Gamepad movement: PS4 stick at Go controller (backup)
- [ ] Mga action: Drop, Cover (sa ilalim ng mesa), Hold On
- [ ] Classroom na may dalawang exit (harap at likod na pinto) at dalawang hagdan
- [ ] Mga hazard: ilaw, bintana, bookshelf (hinaharangan ang harap na pinto), at debris sa pasilyo
- [ ] Basic warning at hint (Tagalog, config-driven), na nawawala pagkatapos ng 3 hanggang 4 na segundo
- [ ] Safe Zone sa quadrangle, na may karatulang "LIGTAS NA LUGAR / EVACUATION AREA"
- [ ] Result screen: score, oras, mga pagkakamali, at feedback
- [ ] Location Select: Classroom lang ang mapipili, at bumabalik pagkatapos ng result
- [ ] Buong run nang dalawang beses nang walang refresh, at hindi bumabagal ang FPS

#### Listahan ng i-verify (para sa DRRM officer o adviser)

Lahat ng `TODO: i-verify` sa code, pinagsama para isang tanungan na lang:

1. **Tawag sa hakbang:** "Drop, Cover, Hold On" ba o "Duck, Cover, and Hold"? (`player-actions.js`, `classroom.js` warnings)
2. **Anong mesa ang ligtas** pagtaguan sa classroom? Puwede ba ang armchair? (`classroom.js` coverZones)
3. **Kapag walang malapit na mesa:** takpan ba ang ulo at leeg gamit ang braso o bag? (`classroom.js` coverZones)
4. **Paglipat sa mesa habang lumilindol:** puwede ba, at gaano kalayo? (`classroom.js` coverZones)
5. **Huwag lumabas ng kwarto habang lumilindol:** tama ba ito para sa classroom? (`classroom.js` room)
6. **Pagpasok sa open area habang lumilindol:** pagkakamali ba? (`classroom.js` safeZone)
7. **Hudyat ng drill:** bell, siren, o sigaw ng guro? Kailan ito tumutunog? (`classroom.js` earthquake)
8. **Pagkatapos ng lindol:** hintayin ba ang guro? Paano ang aftershock? (`classroom.js` warnings)
9. **Lahat ng mensahe ng warning at result** (Tagalog): tama at malinaw ba? (`classroom.js` warnings, scoring)
10. **Go controller (hindi safety):** tama ba ang mga event at direksyon ng touchpad? (`gamepad-input.js`)
11. **NPC:** nagtatago rin ba ang guro? Puwede bang dalawang tao sa iisang mesa? Ilang segundo ang hihintayin bago lumikas? Tinatakpan ba ang ulo habang lumalabas? (`classroom.js` npcs)

### M10: NPC na guro at 2 estudyante (Nice to have)

- **Layunin:** sa Training mode, may 1 guro at 2 estudyante na gumagawa ng tamang aksyon bilang halimbawa sa player.
  - **Normal na eksena:** nakatayo ang guro sa harap, at nakaupo ang mga estudyante.
  - **Lindol:** magtatago ang guro at ang estudyante 1 sa mesa sa harap, at ang estudyante 2 sa mesa sa likod-kanan.
  - **Pagkatapos ng lindol:** lalabas sila sa pinto sa likod, pasilyo pa-timog, at hagdan sa timog. Sa quadrangle, nakatayo na sila sa Safe Zone.
- **Desisyon ng team:**
  - 2 bagong mesa.
  - Training mode lang.
  - Walang boses.
  - Ang guro at ang 1 estudyante ay magkasama sa iisang mesa.
- **Mga file:**
  - `js/components/npc.js` (bago)
  - `classroom.js`: `addTable`, 2 mesa, 2 cover zone, at `npcs`
  - `main.js`
  - `index.html`
- **Test sa laptop at Go:**
  - Panoorin ang mga NPC sa buong lindol.
  - Lumipat sa Test mode (`GAME_CONFIG.session.mode: 'test'`). Dapat wala nang NPC.
  - I-check ang FPS: mga 21 dagdag na box.
- **Risk:** puwedeng gayahin lang ng player ang NPC. Kaya Training mode lang sila.
- **Commit:** `Add teacher and student NPCs for training mode`
- **Dagdag (2026-12-24, hiling ng team): Cover pose ng lahat ng NPC** (Classroom, Outside, Mall, House)
  - May siko na ang braso: upper arm (kulay ng damit) at forearm (kulay ng balat).
  - Kapag nakayuko, unti-unting tataas ang dalawang kamay at ipapatong sa ulo (mga 0.4 s). Bababa ulit ang braso kapag tumayo o umupo.
  - Hindi ginalaw ang rescuer (sariling braso ang gamit nito sa pagkaway).
  - Test: nasa ibabaw ng ulo ang kamay sa scale 1, 0.9, at 0.7; hindi tumatagos sa mesa kapag nasa ilalim (pinakamataas: 0.66 m, mesa: 0.705 m).
  - 4 na bagong box bawat NPC; nakatago (hindi dino-drawing) ang 2 lumang braso. Mga 12 dagdag na box sa Classroom (3 NPC). Tingnan ang FPS sa Go.
  - `TODO: i-verify`: sa ilalim ng mesa, dapat bang isang kamay ang nakahawak sa paa ng mesa (Hold On) at isa sa ulo?

### L1: English na text (desisyon ng team)

- **English na ngayon:** lahat ng text na makikita ng player (menu, warning, result, debug panel), mga string, at console logs.
- **Tagalog pa rin:** ang mga comment sa code.
- **Bilingual:** ang mga karatula sa 3D: `STAIRS / HAGDAN` at `EVACUATION AREA / LIGTAS NA LUGAR`.
- Na-update ang `CLAUDE.md` (may pahintulot ng team).
- **Commit:** `Switch player-facing text and logs to English`

---

# Labas ng building (Should have)

Inaprubahan ng team ang lahat ng mungkahi:
- Kalye sa harap ng school, at plaza o court bilang Safe Zone.
- Isasama ang NPC (O4).
- `street-ambience.mp3`: opsyonal, ang team ang maglalagay.

Isang milestone kada "ituloy", gaya ng sa Classroom.

- [x] **O1: Layout ng kalye (greybox) at Location Select**
- [x] **O2: Mga hazard at `danger-zones` (proximity warning)**
- [x] **O3: Scoring na nasa config, Safe Zone, warnings, at result**
- [x] **O4: NPC na mga taong naglalakad (Training mode lang)**
- [x] **O5: Lilitaw lang ang Safe Zone kapag itinuro na, at may rescuer na kumakaway**

### O1: Layout ng kalye at Location Select

- **Layunin:** iisang area, mga 30 × 30 m.
  - Gusaling may 2 palapag (may bintana at karatula), at bangketa kung saan nagsisimula ang player.
  - 3 poste na may kable, kalye, puno, at pader na hollow block.
  - Plaza na may berdeng Safe Zone at bilingual na karatula.
  - Magiging `enabled: true` ang "Outside (street)" sa Location Select.
  - May lindol na, pero wala pang hazard.
- **Mga file:**
  - Bago: `js/locations/outside.js`
  - Babaguhin: `index.html` (script tag) at `js/config.js` (menu)
- **Test sa laptop at Go:**
  - Piliin ang "Outside (street)" at maglakad hanggang plaza.
  - Hindi madadaanan ang gusali, poste, puno, at pader.
  - I-check ang FPS, at ihambing sa Classroom.
- **Risk:**
  - Mas malaki ang area, kaya mas mahaba ang view distance. Panatilihing mga 60 object.
  - Engine na ginawa para sa Classroom: kailangang gumana ang `area-exits`, `player-actions`, at `scoring` sa area na walang `room` at walang mesa.
- **Ginawa rin:** nilalaktawan na ng `scoring.js` ang criteria na 0 ang puntos. Pansamantalang scoring sa labas: Safe Zone lang (100), at papalitan ito sa O3. Walang nagbago sa Classroom.
- **Commit:** `Add outside street layout and enable it in location select`

### O2: Mga hazard at danger-zones

- **Layunin:**
  - 5 hazard:
    - bubog mula sa bintana
    - karatula o debris mula sa gusali
    - natutumbang poste at kable
    - gumuguhong pader
    - sanga ng puno
  - Bagong `danger-zones` component: kapag lumapit ang player habang lumilindol, lalabas ang "Move away! It's dangerous here." at may bawas sa score (PLAN Section 7).
- **Mga file:**
  - Bago: `js/components/danger-zones.js`
  - Babaguhin: `outside.js`, `main.js`, at `index.html`
- **Test:**
  - Lumapit sa bawat hazard habang lumilindol. Dapat may warning at console log.
  - Sa Classroom, walang dapat magbago.
- **Risk:**
  - Sobrang dami ng warning kapag sabay-sabay. Iisang warning lang bawat zone.
- **Ginawa rin:**
  - May bagong `kind: 'danger'` sa scoring. May bawas ito (`dangerPenalty`, 10 muna sa labas), pero hindi nito buburahin ang puntos ng Safe Zone.
  - Walang nagbago sa Classroom (100, 75, at 0 pa rin sa simulation).
- **Commit:** `Add outside hazards and danger zone warnings`

### O3: Scoring na nasa config, Safe Zone, at result

- **Layunin:**
  - Magiging **listahan ng criteria sa config** ang scoring.
    - Gagamitin ng Classroom ang parehong 5 criteria, kaya **walang magbabago sa score nito**.
    - Sa labas (100):

      | Criteria | Puntos |
      |---|---|
      | Lumayo agad sa gusali | 20 |
      | Hindi lumapit sa poste, kable, puno, at pader | 30 |
      | Nakarating sa open area | 30 |
      | Bilis ng pagdating | 10 |
      | Nanatili sa open area hanggang matapos ang lindol | 10 |

  - Ang Safe Zone ay `mistakeDuringQuake: false`, kaya tama ang pumunta sa open area habang lumilindol.
  - Mga warning sa labas, sa English.
- **Mga file:** `scoring.js`, `outside.js`, at `classroom.js` (ililipat ang criteria sa config)
- **Test:**
  - Classroom: parehong score sa parehong laro. Ikumpara sa mga screenshot (70/100 at 50/100).
  - Labas: perpektong laro = 100/100, at delikadong ruta = may bawas.
- **Risk:** masira ang score ng Classroom. Susubukan muna sa Node gamit ang parehong simulation sa M7.
- **Ginawa:**
  - `scoring.criteria` sa config, na may 9 na type:
    - para sa Classroom: `drop`, `cover`, `holdUntilEnd`, `safeEvacuation`, `reactionSpeed`
    - para sa labas: `avoidMistakes`, `reachSafeZone`, `reachSpeed`, `stayInZone`
  - Bagong event sa `safe-zone.js`: `safe-zone-entered` at `safe-zone-left`, para malaman ang bilis at kung umalis sa open area.
  - Sa labas:
    - 20 s para sa buong 10 puntos ng bilis, at 28 s para sa kalahati.
    - Walang dagdag na bawas, dahil nasa criteria na ang mga hazard at danger zone.
  - Classroom: **pareho ang resulta sa 10 simulated na laro**, bago at pagkatapos.
  - Pumunta sa open area bago pa lumindol: walang puntos sa bilis at sa pananatili (80/100), gaya ng desisyon na B sa Classroom.
- **Commit:** `Make scoring config-driven and add outside scoring`

### O4: NPC sa labas (Training mode lang)

- **Layunin:** 2 o 3 taong naglalakad sa bangketa. Pagsimula ng lindol, lalayo sila sa gusali at pupunta sa plaza. Gagamitin ulit ang `npc.js`, config lang ang bago.
- **Mga file:** `outside.js` (`npcs` config)
- **Test:** panoorin sila habang lumilindol. Hindi sila dapat dumaan sa poste o pader.
- **Ginawa:**
  - 3 NPC:
    - estudyante sa tabi ng school
    - mamimili sa harap ng tindahan (pabalik-balik)
    - taong naglalakad sa kabilang bangketa (pabalik-balik)
  - Mga bago sa `npc.js`:
    - `onCalm` at `{ repeat: true }`
    - galing na sa config ng lugar ang area (dating naka-hardcode)
    - kapag walang `onAfter`, itutuloy ng NPC ang ginagawa
  - Simulation sa Node (4 na haba ng normal na eksena): laging nakararating sa plaza ang lahat, at walang danger zone, hazard, o solid na natamaan. Pareho pa rin ang galaw ng mga NPC sa Classroom.
- **Commit:** `Add pedestrian NPCs outside for training mode`

### O5: Paglitaw ng Safe Zone at rescuer (Classroom at Outside)

- **Layunin:** hindi halata ang Safe Zone bago ito ituro ng system.
  - Nakatago ang berdeng sahig at ang karatula hanggang 1 segundo pagkatapos ng lindol, kasabay ng warning na "pumunta na sa Safe Zone".
  - Habang lumilindol, ginagabayan ng warnings ang player papunta sa open area, gaya ng sa Classroom.
  - Rescuer na naka-orange na vest, nasa gilid ng Safe Zone, kumakaway, at may text bubble na "SAFE ZONE HERE! / DITO!". **Lalabas lang kapag lumitaw na ang Safe Zone**, sa Training at Test mode.
- **Mga file:**
  - Bago: `js/components/rescuer.js`
  - Babaguhin: `safe-zone.js` (`activate`, `markerIds`, event na `safe-zone-activated`), `npc.js` (`NpcBody`, iisang gumagawa ng katawan), `main.js`, `index.html`, `classroom.js`, at `outside.js`
- **Ginawa:**
  - Sa labas, may puntos pa rin ang pagpunta sa plaza habang lumilindol, kahit wala pang marker.
  - Mga bagong warning sa labas: "Go to an open area, away from buildings." at "The shaking stopped. Go to the Safe Zone."
  - Simulation:
    - Walang marker at rescuer habang normal at lumilindol. Lumilitaw sila 1 s pagkatapos ng lindol.
    - Kahit nasa loob na ang player, natatapos lang ang scenario pagkalitaw ng Safe Zone.
    - Pareho pa rin ang score ng Classroom (10 laro) at ng labas.
- **Commit:** `Reveal safe zone after the quake and add a waving rescuer`

### Listahan ng i-verify (Labas ng building)

1. ✅ *(ayon sa mga ulat)* Sa labas, ano ang **unang aksyon**?
   **Sagot:** lumayo sa puno, kable ng kuryente, poste, at konkretong istruktura, at pumunta sa open area. Lumayo rin sa gusaling may salamin.
2. ❓ Pagdating sa open area: mag-DROP ba at takpan ang ulo hanggang matapos ang lindol?
   - Oo, ayon sa CDC at ShakeOut.
   - Hindi ito binabanggit ng PHIVOLCS sa mga nakitang ulat, kaya **hindi pa ito idinadagdag sa laro**.
3. ✅ *(ayon sa mga ulat)* Tama bang pumunta sa open area **habang lumilindol pa**?
   **Sagot:** oo, "move in an open area" ang payo ng PHIVOLCS. Tugma ang laro (`mistakeDuringQuake: false`).
4. ❓ Gaano kalayo dapat sa gusali, poste, at puno? Walang tiyak na metro sa mga nakitang ulat.
5. ❓ Ano ang gagawin kung walang malapit na open area?

**Mga pinagkunan** (mga ulat na sumisipi sa PHIVOLCS, hindi ang opisyal na dokumento):
- [Inquirer](https://newsinfo.inquirer.net/1726385)
- [Rappler](https://www.rappler.com/?p=1366)
- [BusinessWorld](https://www.bworldonline.com/?p=706375)
- [CDC](https://cdc.gov/earthquakes/safety/stay-safe-during-an-earthquake.html)
- [ShakeOut](https://dacc.nmsu.edu/about/shake-out/media/ShakeOut_Recommended_Earthquake_Safety_Actions-EN.pdf)

**TODO:** kunin ang opisyal na PHIVOLCS/NDRRMC na dokumento (hal. brochure sa phivolcs.dost.gov.ph) at iyon ang i-cite sa papel.

---

# Mall (stretch goal, inaprubahan ng team 2026-12-16)

- [x] **MA1: Layout ng mall at parking lot, at bukas na sa Location Select**
- [x] **MA2: Mga hazard at danger zones** (salamin, estante, nakabitin na karatula, debris sa pinto sa silangan, elevator, escalator paakyat)
- [x] **MA3: Scoring, warnings, tips, aftershock, at flicker ng ilaw**
- [x] **MA4: NPC na mamimili (Training), at arrow papunta sa ligtas na exit**

### MA1: Layout

- **Ginawa:** `js/locations/mall.js` (config lang), naka-load sa `index.html`, at `enabled: true` sa menu.
  - Area 1 `mall` (20 x 16 m): food court na may 4 na mesa (dito nagsisimula), 3 tindahan (2 may glass storefront, 1 grocery na may matataas na estante), pasilyo na may nakabitin na karatula, escalator paakyat, elevator, at 2 pinto palabas.
  - Area 2 `parking`: harap ng mall, mga sasakyan at poste ng ilaw (malayo sa Safe Zone), at Safe Zone sa gitna na may mall marshal (rescuer).
  - Pinto sa timog = ligtas na ruta (malayo sa salamin). Pinto sa silangan = katabi ng salamin (hazard sa MA2).
  - 100 object sa kabuuan, pero isang area lang ang naka-load (76 sa loob ng mall).
  - Pansamantalang scoring, warnings, at tips na gaya ng sa Classroom (aayusin sa MA3).
- **Bagong code:** `area-exits.js` may opsyonal na `quakeMistake` kada exit. Sa Mall, "Do not go outside while it is shaking!" ang mensahe, hindi "stairs".
- **Test na nagawa:** layout check (unique IDs, malayang simula at spawn, cover zones na tugma sa mesa, mga ruta papunta sa 2 exit at sa Safe Zone, layo ng Safe Zone sa poste at sasakyan). Pasado lahat.

### MA2: Mga hazard at danger zones

- **Mga hazard** (segundo mula simula ng lindol):
  - 8 s: nababasag na salamin ng tindahan ng sapatos. May bubog sa sahig pagkatapos.
  - 12 s: nababasag na salamin ng tindahan ng damit. May bubog sa sahig.
  - 16 s: natutumbang estante sa grocery, pasulong papunta sa pasilyo. Nagiging harang ito, pero bukas pa rin ang 3.85 m ng pasilyo.
  - 20 s: nahuhulog na nakabitin na karatula ("SALE!").
  - 22 s: debris sa pinto sa silangan. Delikado ang rutang iyon pagkatapos.
- **Danger zones** (habang lumilindol, simula sa 2 s): malapit sa salamin (2 tindahan) at sa estante. Bawas 5 bawat isa (`dangerPenalty`).
- **Patakaran** (habang AT pagkatapos ng lindol, `kind: 'rule'`, kaya nawawala ang puntos ng Safe Evacuation):
  - lumapit sa elevator: "Do not use the elevator!"
  - umakyat sa escalator: "Do not go up! Go out on the ground floor."
- **Bagong code:** `danger-zones.js`: puwede nang listahan ang `phase` (hal. `['shaking', 'after']`) at may opsyonal na `kind`. Pareho pa rin ang Outside.
- **Tips:** elevator, escalator, salamin at estante, karatula at debris.
- **Test na nagawa:** layout at hazard check (mga object ID, ligtas na ruta na hindi dumadaan sa anumang zone, maaabot ang elevator at escalator zone, bukas pa rin ang pasilyo), at mock test ng `danger-zones`. Pasado lahat, at pareho pa rin ang score ng Classroom.

### MA3: Scoring, warnings, tips, aftershock, at flicker

- **Scoring:** parehong criteria at puntos ng Classroom (Drop 20, Cover 30, Hold 20, Safe Evacuation 20, Reaction 10), dahil pareho ang tamang aksyon sa loob ng gusali. Bawas 5 sa bawat hazard at danger zone. Ang elevator, escalator, paglabas habang lumilindol, at aftershock ay "rule", kaya nawawala ang 20 ng Safe Evacuation.
- **Halimbawang score:** perpekto 100, lapit sa salamin 95, elevator 80, escalator 80, debris sa pinto 75, walang DROP sa aftershock 80.
- **Warnings:** 9 sa Training at 2 sa Test (ang unang alert at "Go to the parking lot").
  - Bagong hint: "Stay away from glass and tall shelves!" (10 s) at "Do not use the elevator." (pagkatapos ng lindol).
- **Aftershock:** 7 s pagkatapos ng lindol (habang naglalakad papunta sa pinto), kalahati ang lakas, 3 s para mag-DROP. Kaparehong engine ng Classroom.
- **Flicker:** 4 na ilaw. Ang ilaw sa pasilyo ay mamamatay sa 10 s. Patay ito kapag naka-Comfort mode.
- **Tips:** 11, mula sa pinakamahalaga (DROP, Cover, Hold) hanggang sa bilis ng DROP.
- **Test na nagawa:** config check (aftershock, flicker IDs, bilang ng warning bawat mode, tip IDs) at 8 na score scenario. Pasado lahat.

### MA4: NPC at arrow

- **NPC (Training mode lang):** 3 mamimili sa harap ng mga mesa sa food court.
  - Habang lumilindol: yuyuko at magtatago sa ilalim ng sariling mesa (malapit lang, hindi lalayo).
  - Pagkatapos: lalakad papunta sa pinto sa timog (ligtas na ruta), tapos mawawala. Nasa Safe Zone sila pagdating ng player sa parking.
  - **Sa aftershock: yuyuko ulit** (6.7 hanggang 13.3 s; ang aftershock ay 7 hanggang 13 s), saka itutuloy ang lakad. Ito ang tamang halimbawa para sa player.
  - `TODO: i-verify`: tama bang yumuko lang sa kinatatayuan kapag aftershock habang naglalakad (walang malapit na mesa)?
- **Arrow (Training mode lang):** 16 sa loob ng mall (harap ng food court, pakanan, pinto sa timog) at 15 sa parking. Hindi dumadaan sa salamin, estante, escalator, elevator, o debris.
- **Test na nagawa:** NPC simulation sa 3 haba ng normal na eksena (nasa mesa sa dulo ng lindol, nakayuko sa buong aftershock, nakarating sa pinto, walang zone o hazard), at check ng arrow. Pasado lahat.

**Tapos na ang Mall (MA1 hanggang MA4).** Natitira: ang mga ❓ sa listahan sa ibaba, at ang test sa totoong headset.

### Listahan ng i-verify (Mall)

| Tanong | Ngayon | Batayan |
|---|---|---|
| Duck, Cover, and Hold habang lumilindol | ✅ ginagamit | PHIVOLCS at NDRRMC (GMA, PTV) |
| Lumayo sa salamin, estante, mabibigat na bagay | ✅ (MA2) | OCD (BusinessMirror); MMDA mall drill (Rappler) |
| Huwag gumamit ng elevator | ✅ (MA2) | PHIVOLCS ayon sa ulat; UNICEF PH |
| Huwag umakyat sa mas mataas na palapag | ✅ (MA2) | PHIVOLCS (BusinessWorld) |
| Lumikas sa open space sa labas pagkatapos | ✅ ginagamit | MMDA mall drill (Rappler) |
| DCH ulit sa aftershock hanggang makalabas | ✅ (MA3) | NDRRMC chief Pama (ulat) |
| Ligtas bang pagtaguan ang mesa sa food court? | ❓ ginagamit muna | `TODO: i-verify` |
| Escalator pababa: puwede ba bilang hagdan? | ❓ hindi bibilangin na mali | `TODO: i-verify` |
| Kung walang mesa: malapit sa column/beam? | ❓ hindi ginagamit | Verafiles lang |
| Hintayin ba ang mall marshal bago lumabas? | ❓ hindi ginagamit | `TODO: i-verify` |
| Aftershock habang naglalakad at walang mesa: yumuko lang sa kinatatayuan? | ❓ ginagawa ng NPC | `TODO: i-verify` |

# House (dagdag na scene, inaprubahan ng team 2026-12-17)

Desisyon ng team: **walang kusina**. Sala at bedroom lang. (Hindi pa sigurado ang tamang gawin sa kalan at gas; tingnan ang listahan sa ibaba.)

- [x] **H1: Layout ng bahay at kalye, at bukas na sa Location Select**
- [x] **H2: Mga hazard at danger zones** (TV, display cabinet, aparador, bintana, larawan)
- [x] **H3: Scoring, warnings, tips, aftershock, at flicker**
- [x] **H4: NPC (pamilya, Training) at arrow papunta sa pinto at Safe Zone**

### H1: Layout

- **Ginawa:** `js/locations/house.js` (config lang), naka-load sa `index.html`, at `enabled: true` sa menu.
  - Area 1 `house` (10 x 7 m, isang palapag):
    - **Sala**, kung saan nagsisimula ang player: TV sa patungan, sofa, mababang center table (hindi taguan), display cabinet na may salamin, bintana, larawan, at matibay na **dining table** (Cover).
    - **Bedroom**: kama, matangkad na aparador, bintana, at matibay na **study desk** (Cover).
    - Isang pinto sa harap.
  - Area 2 `street`: harap ng bahay, bahay ng kapitbahay, 2 poste ng kuryente na may kable, at **covered court** (Safe Zone) na malayo sa mga ito. May barangay tanod (rescuer).
  - 38 object sa loob ng bahay at 18 sa kalye.
  - Pansamantalang scoring, warnings, at tips na gaya ng sa Classroom (aayusin sa H3).
- **Test na nagawa:** layout check (unique IDs, malayang simula at spawn, kasya ang player sa ilalim ng 2 mesa, mga ruta papunta sa pinto, bedroom, at Safe Zone, layo ng Safe Zone sa poste at bahay). Pasado lahat.

### H2: Hazards at danger zones

- **Ginawa (`js/locations/house.js` lang):**
  - 6 hazard, oras mula sa simula ng lindol:

    | Oras | Hazard |
    |---|---|
    | 9 s | Natumba ang TV |
    | 12 s | Nabasag ang bintana sa sala (may bubog sa sahig) |
    | 15 s | Natumba ang display cabinet (may bubog) |
    | 18 s | Nahulog ang larawan sa sofa |
    | 20 s | Natumba ang aparador sa bedroom |
    | 22 s | Nabasag ang bintana sa bedroom |

  - 5 danger zone, simula sa ika-2 segundo ng lindol: malapit sa bintana ng sala, bintana ng bedroom, TV, display cabinet, at aparador.
    - May bawas na `dangerPenalty: 5` kada zone.
  - 2 bagong tip: lumayo sa bintana at salamin, at lumayo sa mabibigat na bagay.
- **Test na nagawa:**
  - Totoong object ang tinuturo ng bawat hazard.
  - Hindi nasa loob ng zone ang dalawang mesa.
  - Bukas pa rin ang ruta papunta sa mesa at sa pinto kahit natumba na ang mga gamit.
  - Score:

    | Sitwasyon | Score |
    |---|---|
    | Perfect | 100 |
    | Malapit sa bintana | 95 |
    | Natamaan ng TV | 20 |
    | Lumabas habang lumilindol | 80 |
    | Tumapak sa bubog | 75 |

    Tama ang tip sa bawat sitwasyon.

### H3: Warnings, aftershock, flicker, at tips

- **Ginawa (`js/locations/house.js` lang):**
  - **Aftershock:** 6 s pagkatapos ng lindol, tumatagal ng 6 s, kalahati ang lakas, at may 3 s para mag-DROP.
    - Sa 6 s, malamang nasa kalye na ang galing sa dining table (mga 3.7 s ang lakad papunta sa pinto).
    - Ang galing sa study desk ay malamang nasa loob pa malapit sa pinto (mga 8.4 s).
  - **Flicker:**
    - Ilaw sa sala: kukurap at mamamatay sa 14 s.
    - Ilaw sa bedroom: kukurap hanggang matapos ang lindol.
    - Walang flicker kapag naka-ON ang comfort mode.
  - **Warnings:** 9 sa Training at 2 sa Test.
    - Bago: "Stay away from windows and heavy objects!" (5 s, bago matumba ang TV).
    - Bago: "Cover your head and neck!" (15 s, kung hindi pa nagtatago).
    - Bago: "Watch out for broken glass." (3.5 s pagkatapos).
    - Bago: "Stay away from posts and wires." (13 s pagkatapos, kapag tapos na ang aftershock).
  - **Tips:**
    - Bago: aftershock.
    - Bago: bilis ng pag-DROP.
    - "Go to an open area" na ang tip para sa evacuation.
  - **Scoring:** parehong puntos ng Classroom, may bawas na 5 sa hazard at sa danger zone.
- **Test na nagawa:**
  - Walang warning na lumalabas habang may aftershock.
  - Lumalabas ang warning sa bintana bago ang unang hazard.
  - Totoong object ang mga ilaw na kumukurap.
  - Score: aftershock na walang DROP = 80; mabagal na DROP = 95.
  - Walang Tagalog na text na makikita ng player.

### H4: NPC at arrow

- **Ginawa (`js/locations/house.js` lang; Training mode lang ang dalawa):**
  - **Magulang** (sala):
    - Habang normal, palakad-lakad sa tabi ng dining table.
    - Kapag lumindol, magtatago sa kanlurang dulo ng dining table (may lugar pa ang player sa gitna).
  - **Anak** (bedroom, mas maliit):
    - Nag-aaral sa study desk.
    - Kapag lumindol, magtatago sa silangang dulo ng study desk.
  - Pagkatapos ng lindol:
    - Lalabas sila sa pinto sa harap, malayo sa bintana at mabibigat na gamit.
    - Sa aftershock, yuyuko sila sa kinatatayuan hanggang tumigil.
    - Makikita sila sa court (Safe Zone) pagdating ng player.
  - **Arrow** (dilaw, lalabas kasabay ng Safe Zone):
    - Mula sa dining table papunta sa pinto.
    - Mula sa study desk palabas ng bedroom (sasali sa daan ng sala).
    - Sa kalye: diretso sa court, at hindi lalapit nang 2 m o mas malapit sa poste.
- **Test na nagawa:** NPC simulation sa calm 10, 13, 17, at 150.
  - Nasa ilalim ng mesa ang dalawa bago tumigil ang lindol.
  - Nakayuko sila sa buong aftershock.
  - Hindi sila tumatagos sa pader o natumbang gamit.
  - Hindi sila pumapasok sa zone o hazard.
  - Nakakarating sila sa pinto: magulang 14 s, anak 22 s.
  - Hindi dumadaan ang mga arrow sa zone, sa solid, o sa natumbang gamit.

### Listahan ng i-verify (House)

| Tanong | Ngayon | Batayan |
|---|---|---|
| Duck, Cover, and Hold sa ilalim ng matibay na mesa | ✅ ginagamit | PHIVOLCS at NDRRMC |
| Lumayo sa bintana, salamin, at mabibigat na bagay | ✅ (H2) | OCD (BusinessMirror) |
| Pagkatapos: pinakaligtas at pinakamabilis na daan palabas | ✅ ginagamit | PHIVOLCS (ayon sa assistance.ph) |
| Maging handa sa aftershock | ✅ (H3) | PHIVOLCS, NDRRMC |
| Anong klaseng mesa sa bahay ang ligtas pagtaguan? | ❓ dining table at study desk muna | `TODO: i-verify` |
| Kalan: patayin sa unang yanig? | ❓ **wala sa laro** (walang kusina) | CDC lang (US) |
| Amoy gas: lumabas agad o patayin muna ang main valve? | ❓ **wala sa laro** | Magkasalungat ang source |
| Patayin ang kuryente at tubig kung may sira? | ❓ wala sa laro | Hindi direkta sa PHIVOLCS |
| Kailangan bang lumabas ng bahay kahit walang sira? | ❓ lumalabas sa laro (gaya ng drill) | `TODO: i-verify` |
| Aftershock habang naglalakad (walang malapit na mesa): yumuko sa kinatatayuan? | ❓ ginagawa ng NPC (H4) | `TODO: i-verify` |
| Lumayo sa poste at kable sa kalye | ✅ (H3 warning) | Gaya ng sa Outside (O1) |

# Iba pang Should have (PLAN Section 11)

- [x] **T1: Training mode at Test mode**
- [x] **F1: Pag-save ng score sa Firebase** (gumagana na; Hakbang 7 kapag naka-upload na sa GitHub Pages)
- [x] **F2: Web dashboard na may leaderboard** (tapos ang code; hindi pa gumagana ang login, tingnan ang "Naka-pending" sa ibaba)
- [x] **Flicker ng ilaw (Classroom)**
- [x] **V1: Handa sa VR kahit walang headset** (Quest/Touch controller at test sa emulator)
- [x] **C1: Comfort mode sa menu**
- [x] **Q1: Hawakan ang START para bumalik sa menu**
- [x] **R1: "Try again" sa result screen**

### R1: "Try again" sa result screen

- **Bakit:** dati, kailangan pang dumaan sa Location Select at mode screen para maulit ang parehong lugar. Sa training, madalas gustong ulitin agad para itama ang mali.
- **Ginawa:**
  - X / Space / Enter / Options / trigger = **ulitin** ang parehong lugar at mode (bagong session, sine-save ulit).
  - O / E / grip / Go touchpad press = **pumili ng ibang lugar** (Location Select).
  - Footer: "X: try again    O: choose location" (sa VR controller: "Trigger: retry    Grip: choose location").
  - Ipinagpapaliban nang kaunti ang bagong laro, para hindi mabilang ang pindot na ito sa hold-to-quit (Q1).
- **Test na nagawa:** mock test ng 11 kaso. Pasado lahat, at pasado pa rin ang test ng Q1.

### Q1: Hawakan ang START para bumalik sa menu

- **Bakit:** sa VR, hindi maaabot ng player ang keyboard. Kapag naligaw siya o kailangang ulitin ang laro, kailangan dati na i-reload ang page (at tanggalin ang headset).
- **Ginawa:** kapag hawak ang START nang 2 segundo habang naglalaro, babalik sa Location Select.
  - START = Options (PS4), Enter (keyboard), o B / Y (VR controller).
  - Sa maikling pindot, may hint: "Keep holding to quit to the menu."
  - Hindi sine-save ang larong hindi natapos.
  - Binibilang lang kung nagsimula ang pindot habang naglalaro, para hindi agad mag-quit kung hawak pa ang START mula sa menu.
  - Walang epekto sa result screen (doon, ang START ay "magpatuloy").
  - Nasa config: `GAME_CONFIG.input.quitHoldSeconds` (2).
  - Nasa listahan na rin ng controls sa Start screen.
- **Limitasyon:** walang START ang Go controller, kaya hindi ito gumagana doon.
- **Test na nagawa:** mock test ng 11 kaso. Pasado lahat.

### C1: Comfort mode sa menu

- **Bakit:** nasa config lang dati ang `comfortMode`, kaya hindi ito mapipili ng player. Kailangan ito bago mag-test sa totoong tao, kasi may mga madaling mahilo.
- **Ginawa:** sa mode screen, may bagong linya na `Comfort mode: OFF`. Pindutin ang X para gawing ON o OFF.
  - ON = walang camera shake at walang kumukurap na ilaw. Yumayanig pa rin ang mga gamit, may tunog, at may vibration.
  - Naaalala habang bukas ang page. Bumabalik sa config value kapag ni-refresh.
  - Naitatala na sa Firebase bilang `comfortMode` (true/false). Optional ito sa `firestore.rules`, kaya papasa pa rin ang mga lumang record.
  - Dashboard: may "Comfort" na column sa All games, at `comfortMode` sa CSV.
  - **Paalala:** i-publish muna ang bagong `firestore.rules` sa Firebase console BAGO i-push ang laro. Kung hindi, babagsak ang pag-save.
- **Test na nagawa:** menu flow test: ON, OFF, naaalala, at gumagana pa rin ang Back at HOLD.

### V1: Handa sa VR kahit walang headset

- **Bakit:** wala pang Oculus Go ang team. Discontinued na rin ang Go, kaya malamang Quest ang mahihiram.
- **Ginawa:**
  - `gamepad-input.js` binabasa ang VR controller na may thumbstick (WebXR "xr-standard"), gaya ng Quest Touch o ang Immersive Web Emulator.
    - Thumbstick (kaliwa muna) = lakad / menu.
    - Trigger, A, o X = DROP / piliin.
    - Grip = HOLD ON / back.
    - Walang pag-ikot gamit ang stick (iwas hilo; ulo lang ang pang-ikot).
  - Start screen: VR controls ang ipinapakita kapag VR controller ang gamit.
  - Result screen: "Press X / Trigger ...".
  - Ang Go controller ay `oculus-go-controls` pa rin (walang binago).
- **Test na nagawa:** mock test ng 11 kaso (lakad, deadzone, kaliwa vs kanan, trigger, A, grip, hindi-VR na controller). Pasado lahat.
- **Test ng team (walang headset):** Immersive Web Emulator sa Chrome/Brave/Edge, sa `http://localhost:8080` o sa GitHub Pages.
- **Hindi pa na-test:** totoong headset (FPS, laki ng text, hilo). Kasama pa rin sa M9.

# Nice to have (PLAN Section 11)

Desisyon ng team (2026-12-16): ako (Claude) na ang pipili ng mga feature na makakaganda sa laro, basta ipapakita sa team ang ginawa.

- [x] **N1: Tips pagkatapos ng laro**
- [x] **N2: Aftershock (Classroom)**
- [x] **N3: Vibration ng controller habang lumilindol**
- [x] **N4: Arrow sa sahig papunta sa Safe Zone (Classroom, Training mode)**
- [x] **Voice-over ng warning** (2026-12-22, ni-record ng team)
  - 19 na file sa `assets/audio/vo/`, m4a/AAC (kaya ng Chrome, Brave, at Oculus Browser).
  - Bawat warning sa 4 na lugar ay may `audio`, pati ang aftershock (`earthquake.aftershock.audio`).
  - "The shaking stopped":
    - Classroom: `vo-go-quadrangle`
    - Outside, Mall, at House: iisang `vo-go-safe-zone`, desisyon ng team. Specific pa rin ang text sa screen.
  - Kapag wala o sira ang voice file, beep pa rin ang tutunog (`GameAudio.isAvailable` sa `warning.js`).
- [x] Mall (tingnan ang seksyong "Mall": MA1 hanggang MA4)
- [x] House (dagdag na scene: H1 hanggang H4)

### N4: Arrow sa sahig papunta sa Safe Zone

- **Bakit:** warning text lang ang nagsasabi kung saan pupunta, kaya madaling maligaw ang first-time player sa VR.
- **Ginawa:** bagong `js/components/route-guide.js`, at `routeGuide` sa config ng Classroom.
  - Mga dilaw na arrow sa sahig, bawat 1.2 m, nakaturo sa susunod na punto ng ruta.
  - Lalabas kasabay ng Safe Zone (pagkatapos ng lindol). **Training mode lang.**
  - Ruta: pinto sa likod, pasilyo pa-timog, at hagdan sa timog. Ito ang parehong ligtas na ruta na dinaraanan ng NPC. Sa quadrangle, may ruta mula sa alinmang hagdan papunta sa Safe Zone.
  - 10 arrow sa classroom at 16 sa quadrangle. Isang area lang ang naka-load kada pagkakataon.
- **Hindi pa:** Outside. Kita na roon ang plaza at ang rescuer, kaya mas mababa ang pangangailangan. Puwedeng idagdag gamit lang ang config.
- **Test na nagawa:** mock test ng 11 kaso (bago at pagkatapos lumitaw, direksyon, walang doble, lipat ng area, Test mode). Pasado lahat.

### N3: Vibration ng controller habang lumilindol

- **Ginawa:** bagong `js/components/controller-rumble.js`, nakakabit sa location root.
  - Bawat 0.25 s habang lumilindol (at sa aftershock), nagva-vibrate ang controller. Sumasabay ang lakas sa yanig.
  - PS4: Gamepad API `vibrationActuator` (Chrome, Edge, Brave).
  - VR controller (hal. Quest Touch): WebXR `hapticActuators`.
  - Walang vibration sa Go controller at sa Firefox. Hindi masisira ang laro, wala lang mangyayari.
- **Config:** `GAME_CONFIG.vibration { enabled, strength: 0.8, minIntensity: 0.05 }`.
- **Test na nagawa:** mock test ng 8 kaso, pasado lahat.
- **Test ng team:** PS4 sa Chrome/Brave. Dapat mag-vibrate habang lumilindol at tumigil pagkatapos.

### N1: Tips pagkatapos ng laro

- **Ginawa:** isang tip sa result screen (dilaw), batay sa pinakamahalagang pagkakamali ng player.
  - Config na `scoring.tips` sa bawat lugar: ang unang tugma mula sa itaas ang ipapakita.
  - Tugma kapag hindi buo ang puntos ng isang criteria, o kapag may pagkakamali na may ganoong id.
  - `perfectTip`: "Tip: Try Test mode next (no hints)." Lalabas lang kapag perpekto sa Training mode.
- **Kaligtasan:** galing lang ang mga tip sa mga warning na nasa laro na. Walang bagong safety step, at may `TODO: i-verify`.
- **Hindi kasama sa database** ang tip (hindi nagbago ang record at ang rules).
- **Check sa Node:**
  - 18 sitwasyon: tama ang tip (hal. walang DROP → "DROP as soon as the shaking starts.").
  - Totoo ang lahat ng id sa tips.
  - Pareho ang lahat ng score.
- **Commit:** `Show one safety tip on the result screen based on mistakes`

### N2: Aftershock (Classroom)

- **Ayos (2026-12-22, report ng team):** dati, tuloy-tuloy sa paglakad ang mga NPC kahit may aftershock. Ngayon:
  - Ang guro at ang student-1 ay yumuyuko sa kinatatayuan nila (10 hanggang 16 s pagkatapos ng lindol), saka itutuloy ang lakad.
  - Ang student-2 ay nananatili sa ilalim ng mesa hanggang matapos ang aftershock.
  - Nasubukan sa simulation (calm 10, 17, at 150): nakayuko ang tatlo sa buong aftershock, at nakakarating pa rin sa hagdan.

- **Batayan:**
  - PHIVOLCS Director Bacolcol (ayon sa GMA News): duck, cover, and hold ulit kapag may aftershock, at huwag tumakbo.
  - Ready.gov at VA: maging handang mag-Drop, Cover, and Hold On kapag may aftershock.
  - May `TODO: i-verify`, kasi kailangan pa ang opisyal na dokumento ng PHIVOLCS.
- **Paano:**
  - 10 s pagkatapos ng lindol, may mas mahinang yanig (50%) nang 6 s (1 + 4 + 1).
  - May rumble, at lalabas ang "AFTERSHOCK! DROP, COVER, and HOLD ON!" sa Training at Test.
  - Hindi ito bagong yugto: nasa loob pa rin ng `after`, kaya walang nasira sa Safe Zone, NPC, warning, at scoring.
  - Hindi na mangyayari kapag nakarating na sa Safe Zone. Tumitigil agad kapag tapos na ang laro.
- **Tama:** naka-DROP sa loob ng 3 s, at hindi tumayo hanggang matapos.
- **Mali:**
  - Ang mistake ay `aftershock-no-drop` (`kind: 'rule'`), kaya mawawala ang 20 puntos ng "safe evacuation". Nananatiling /100 ang score.
  - Bagong tip: "Tip: DROP, COVER, and HOLD ON in aftershocks too."
- **Mga file:**
  - Bago: `js/components/aftershock-check.js`
  - Binago: `earthquake.js`, `classroom.js` (`earthquake.aftershock`, tip), `main.js`, at `index.html`
- **Outside:** walang aftershock (walang config). Kadalasan, tapos na ang laro bago ang 10 s.
- **Check sa Node:** 7 sitwasyon (tama, hindi nag-DROP, tumayo, nasa ilalim ng mesa, nakarating bago o habang may aftershock, at Outside). Lahat tama, at walang yanig sa result screen. Pareho ang lahat ng score.
- **Commit:** `Add an aftershock in the classroom that requires DROP again`

### Flicker ng ilaw (Classroom)

- **Ginawa:** bagong `js/components/flicker.js`, at config na `flicker` sa `classroom.js`.
  - `light-1`: kumukurap mula simula ng lindol hanggang 8 s (nahulog), tapos patay na.
  - `light-2`: kumukurap habang lumilindol, at bumabalik sa normal pagkatapos.
  - Kulay lang ng ilaw ang nagbabago. Walang bagong ilaw, kaya magaan sa Go.
- **Comfort:**
  - Mabagal: hindi bababa sa 0.6 s bawat kurap (≤ ~1.7 bawat segundo, mas mababa sa 3 na delikado sa photosensitivity).
  - Patay ang flicker kapag `comfortMode: true`.
- **Check sa Node:**
  - Walang kurap habang normal pa.
  - Tumigil ang `light-1` sa 8 s at nanatiling madilim. Bumalik sa puti ang `light-2`.
  - Walang kurap kapag comfort mode.
  - Pareho ang lahat ng score.
- **Commit:** `Add slow light flicker during the earthquake in the classroom`

### T1: Training mode at Test mode

- **Layunin:** pumili ng mode pagkatapos ng lugar.
  - Training: may hints.
  - Test: walang hint, para sa pre-test at post-test (PLAN Section 7).
- **Ang makikita sa Test mode:**
  - Lalabas lang ang unang alert at ang "The shaking stopped. Go to ...".
  - Hindi lalabas ang hint, ang danger warning sa iskedyul, at ang warning kapag lumapit o tinamaan ng hazard. Itinatala pa rin ang mga pagkakamali.
  - Walang NPC.
  - Nandiyan pa rin ang rescuer at ang marker ng Safe Zone.
  - Pareho ang scoring.
- **Mga file:** `config.js` (`menu.modes`), `menu.js` (bagong screen na `mode`), `main.js`, `warning.js` (`modes` sa bawat warning; ang `show-warning` ay may `always`), `safe-zone.js`, `result-screen.js` ("Mode: Test" na linya), `classroom.js`, at `outside.js`
- **Ginawa rin:** ang natirang Tagalog sa result screen na `(+N pa)` ay ginawang `(+N more)`.
- **Check sa Node:**
  - Classroom: 8 warning sa Training, 2 sa Test.
  - Outside: 5 sa Training, 2 sa Test.
  - Nakatago ang hazard warning sa Test, pero lumalabas pa rin ang "reached".
  - Tama ang daloy ng menu (lugar, mode, at event na may `mode`).
  - Pareho ang lahat ng score.
- **Commit:** `Add training and test mode selection`
- **Dagdag (hiling ng team):** "Back to locations" at O/E sa mode screen.
  - **Commit:** `Add back option to mode select screen`

### F1: Pag-save ng score sa Firebase (Firestore)

- **Mga desisyon ng team:**
  - Firebase (hindi Google Sheets).
  - User ID sa link (`?user=P01`).
  - Hindi nagse-save habang debug mode.
  - Kapag pumalya, isusulat ng facilitator ang score (walang localStorage).
- **Paraan:** REST API gamit ang `XMLHttpRequest`. Walang Firebase library, kaya magaan ito para sa Go at walang bagong dependency.
- **Seguridad:**
  - Hindi lihim ang web apiKey.
  - Proteksyon ang `firestore.rules`: create lang at may validation; bawal ang read, update, at delete.
  - Dagdag na lock ang website restriction sa Google Cloud.
- **Mga file:**
  - Bago: `js/firebase-config.js`, `js/database.js`, `firestore.rules`, at `FIREBASE-SETUP.md`
  - Binago: `index.html`, `main.js` (user ID at pag-save), `result-screen.js` (linya ng save status; panel 1.6 m ang taas), at `menu.js` ("Participant:" sa Start screen)
- **Check sa Node (pekeng request):**
  - off, debug, saved, 403, network error, timeout, at walang mistakes: lahat tama ang status.
  - Tama ang Firestore format.
  - Hindi nagagalaw ang orihinal na record.
- **Test ng team (2026-12-16):**
  - Tapos ang Hakbang 1 hanggang 6 ng FIREBASE-SETUP.md.
  - Na-publish ang rules.
  - Na-save ang isang record (outside, test, 80/100, `debug: true`).
  - Natitira pa ang Hakbang 7 (website restriction), kapag naka-upload na sa GitHub Pages.
- **Commit:** `Save session results to Firestore via REST`

### F2: Dashboard na may leaderboard

- **Mga desisyon ng team:**
  - **Walang binubura sa database.** Ang leaderboard ang pumipili ng best score ng bawat player.
  - Login gamit ang **Sign in with Google** (opsyon B), sa dashboard lang at hindi sa headset.
  - Ang mga Gmail ng admin ay sa Firebase console lang ilalagay, hindi sa public na repo.
- **Laman ng dashboard:**
  - Leaderboard bawat lugar at mode (tabla: mas mabilis ang mauuna).
  - Summary ng Training vs Test (players, games, average score at oras, % na nakarating sa Safe Zone).
  - Lahat ng laro, at Download CSV.
  - Nakatago ang debug runs, maliban kung i-check.
- **Mga file:**
  - Bago: `dashboard.html`, `js/dashboard.js`, `css/dashboard.css`, at `tools/serve.js` (local server gamit ang Node, walang install)
  - Binago: `firebase-config.js` (`authDomain`), `firestore.rules` (read para sa `isAdmin`), at `FIREBASE-SETUP.md` (Hakbang 6B at Hakbang 7)
- **Bagong library:** Firebase Auth compat 10.14.1 mula sa CDN, sa dashboard lang. Walang epekto sa laro at sa Go.
- **Check sa Node (pekeng login at data):**
  - Tama ang best score bawat player at ang tiebreak.
  - Tama ang summary, ang debug filter, ang CSV (may escaping), at ang mensahe kapag 403.
  - Ang server: 200 sa mga file, 404 sa wala.
- **Commit:** `Add results dashboard with leaderboard and CSV export`

#### Naka-pending (babalikan pagkatapos ng laro)

Test ng team (2026-12-16): sinubukan ang `http://localhost:8080/dashboard.html`.
1. ✅ `auth/api-key-not-valid`: naayos na. Isang letra ang mali sa apiKey (`NlD`, hindi `NLD`). Kinopya na ng team ang tamang key.
2. ❌ `auth/configuration-not-found`: **hindi pa naka-on ang Authentication.**
   - Firebase console: **Security > Authentication > Get started > Sign-in method > Google > Enable**, piliin ang support email, tapos **Save**.
3. ✅ **Desisyon (2026-12-22):** wala nang email sa repo. Ang listahan ng admin ay nasa Firestore (`admins/{User ID}`), at sa console lang ito idinadagdag.
   - Ipinapakita ng dashboard ang "Your User ID" (may Copy button) kapag hindi pa admin ang account.
   - Nasa git history pa rin ang lumang Gmail. Hindi na natin ito binura, dahil kailangan ng force push at hindi nito mababasa ang data.
4. ⏳ I-publish ang bagong `firestore.rules`, idagdag ang authorized domain, at gawing admin ang sarili (FIREBASE-SETUP.md, 6B hakbang 2 hanggang 5).
5. ⏳ Buksan ang dashboard sa Brave o Chrome (hindi sa browser ng VS Code), mag-sign in, at tingnan kung lumalabas ang data.
6. ⏳ Hakbang 7 (key restriction), kapag gumagana na ang login sa GitHub Pages.
