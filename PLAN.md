# PLAN.md: VR Earthquake Preparedness Training System

> Ito ang pangunahing plano ng proyekto. Basahin ito kasama ang `CLAUDE.md` bago magsulat ng code.
> Ang mga bahaging may [ ] ay kailangan pang punan ng grupo.

---

## 1. Project Overview

**Titulo (draft):**
Development and Evaluation of a Virtual Reality-Based Earthquake Preparedness Training System for [Pangalan ng School/Barangay]

**Problema:**
Madalas na lecture o pinag-uusapan lang ang earthquake drill, kaya maraming tao ang hindi sigurado sa tamang gagawin kapag totoong lumindol. Mahirap din itong i-practice nang paulit-ulit at ligtas.

**Solusyon:**
Isang VR training system na nagsisimulate ng lindol sa iba't ibang lugar. Ipapraktis ng user ang tamang aksyon (halimbawa, Drop, Cover, Hold On) at ang ligtas na paglikas papunta sa Safe Zone. Nire-record ng system ang score, oras, at pagkakamali ng bawat user.

**Client / Target Users:**
[School / Barangay / DRRM office]. Mga estudyante at guro ang unang gagamit.

---

## 2. Objectives

**General:** Makabuo at masuri ang isang VR-based earthquake preparedness training system.

**Specific:**
1. Makabuo ng VR scenario na nagsisimulate ng lindol sa iba't ibang lugar.
2. Maturuan ang user ng tamang aksyon habang at pagkatapos ng lindol, at ng ligtas na paglikas papunta sa Safe Zone.
3. Ma-record ang score, oras ng reaksyon, lugar na pinili, at mga pagkakamali ng user.
4. Makagawa ng simpleng web dashboard para sa teacher o admin.
5. Masukat ang effectiveness (pre-test at post-test), usability, at comfort (survey).

---

## 3. Scope at Limitations

**Saklaw (Capstone 1):**
- Location Select screen
- **Classroom** (unang lugar, kumpleto)
- **Labas ng building** (ikalawang lugar)
- Safe Zone sa bawat lugar bilang katapusan ng scenario
- Warning at hint system (Tagalog)
- Training mode at Test mode
- Gamepad (PS4) ang pangunahing control
- Score recording at dashboard
- Isang uri ng lindol (isang intensity)

**Stretch goal:** Mall

**Hindi saklaw:**
- Multiplayer
- Hand tracking o full-body movement (3DoF lang ang Oculus Go)
- Totoong earthquake data o AI

**Limitations:**
- Oculus Go ay 3DoF at mahina ang specs
- Isang lugar lang ang naka-load kada pagkakataon
- Nakadepende sa Bluetooth support ng Go para sa PS4 controller (kailangang i-test agad)

---

## 4. Mga Lugar (Locations)

Modular ang bawat lugar: hiwalay na file, config-driven, at isa lang ang naka-load kada pagkakataon. Pare-pareho ang engine (lindol, shake, warning, scoring, result). Ang config lang ang nag-iiba.

| Lugar | Priority | Safe Zone | Pangunahing aral |
|---|---|---|---|
| **Classroom** | Must have | Quadrangle / open area | Drop, Cover, Hold On sa ilalim ng matibay na mesa, tapos maayos na paglikas |
| **Labas ng building** | Should have | Open area (parke, malawak na kalsada) | Lumayo sa poste, kable, puno, at gusali; pumunta sa open area |
| **Mall** | Nice to have (stretch) | Labas ng mall, parking o open area | Huwag magtakbuhan, lumayo sa salamin at display, huwag gumamit ng elevator, gumamit ng hagdan at exit |

> **Paalala:** Hindi pare-pareho ang tamang aksyon sa bawat lugar. Lahat ng safety steps ay dapat i-verify sa PHIVOLCS at NDRRMC bago i-code.

### 4.1 Classroom (detalye)

- Public school classroom sa Pilipinas, mga 8m x 6m
- Pinto sa harap (pangunahing exit) at pinto sa likod (alternatibong exit)
- Pisara at mesa ng guro sa harap
- 12 hanggang 20 armchair o desk
- Bintana na may kurtina
- Bookshelf o cabinet sa sulok (puwedeng matumba)
- Ceiling fan at ilaw na umuugoy o nagfa-flicker
- Bulletin board, bandila ng Pilipinas, at orasan
- Pasilyo sa labas, at quadrangle bilang Safe Zone
- May isang matibay na mesa na ligtas takpan; ang iba ay may hazard sa itaas

**Hazard:** nahuhulog na ceiling tile o ilaw, natumbang bookshelf, basag na salamin sa bintana, nakaharang na upuan sa daan.

**Evacuation route:** classroom, pasilyo, hagdan (fade transition lang), quadrangle. Isa ang ligtas na ruta at isa ang may hazard.

### 4.2 Labas ng building (detalye)

- Kalye o bakuran na may poste, kable, puno, pader, at malapit na gusali
- May open area bilang Safe Zone
- Hazard: bumabagsak na debris, natutumbang poste o puno, bubog mula sa bintana
- Iba ang sunod ng aksyon dito (hindi mesa ang tinataguan). I-verify sa PHIVOLCS at NDRRMC.

### 4.3 Mall (stretch)

- Isang bahagi lang (corridor, isang tindahan, at exit) para magaan sa Go
- Kaunting NPC o wala; gamitin ang tunog at markang "EXIT"
- Hazard: salamin, display, nahuhulog na signage

### 4.4 Estilo

- Low-poly at simpleng kulay para magaan sa Oculus Go
- Maliwanag sa simula, dumidilim at nagfa-flicker ang ilaw habang lumilindol

---

## 5. Safe Zone

- Bawat lugar ay may Safe Zone na nakalagay sa config (posisyon, laki, mensahe).
- May malinaw na visual marker (berdeng sahig o ilaw) at karatulang "LIGTAS NA LUGAR / EVACUATION AREA".
- Pagpasok ng player sa zone at tapos na ang lindol: titigil ang timer, lalabas ang "Nakarating ka sa ligtas na lugar!", at ipapakita ang result screen.
- Kung hindi nakarating sa takdang oras: "Hindi ka pa nakarating sa ligtas na lugar."
- Kung papasok sa Safe Zone habang lumilindol pa, mabibilang itong pagkakamali, maliban kung open area ang lugar at ligtas ito ayon sa PHIVOLCS/NDRRMC.

---

## 6. Earthquake Effect at Camera Shake

- Yumayanig ang mga bagay sa paligid (mesa, ilaw, pisara, libro, poste)
- May maliit na camera shake: **position lang, hindi rotation** (mga 1 hanggang 2 cm)
- May ramp up sa simula at ramp down sa dulo
- Adjustable na `shakeIntensity`
- May comfort option para patayin ang camera shake
- Dagdag na epekto: tunog, alarm, alikabok, flicker ng ilaw, vibration ng gamepad (kung supported)

---

## 7. Warning System

**Real-time na paalala (head-locked, hindi nakadikit sa mukha):**
- Bago lumindol: "Lumindol! Mag-DROP, COVER, at HOLD ON!" (o ang tamang aksyon para sa lugar)
- Habang lumilindol: "Lumayo sa bintana at salamin!" at "Takpan ang ulo at leeg!"
- Pagkatapos: "Ligtas na bang lumabas? Iwasan ang natumbang bookshelf, pumunta sa quadrangle."

**Hazard proximity warning:** kapag lumapit ang player sa delikado, lalabas ang pula at "Lumayo! Delikado ito." May bawas sa score at itatala sa result screen.

**Mga mode:**
- **Training mode:** may hints at warning agad. Para sa unang beses maglaro.
- **Test mode:** kakaunti o walang hint. Para sukatin kung natutuhan na talaga (bagay sa pre-test at post-test).

**Disenyo sa VR:**
- Text 1.5 hanggang 2 metro sa harap, bahagyang nasa ibaba ng gitna ng view
- Malaki at maikli (1 hanggang 2 linya), dahil mababa ang resolution ng Go
- Pula o orange para sa panganib, asul o berde para sa hint, may maikling alert sound
- Nawawala pagkatapos ng 3 hanggang 4 segundo
- Config-driven: bawat lugar ay may listahan ng warning (`trigger`, `message`, `type`, `audio`)
- Iisang reusable na Warning component

---

## 8. Tools at Technology

| Kategorya | Tools |
|---|---|
| Editor at AI | VS Code, Claude Code for VS Code (Anthropic) |
| Pag-run | Live Server |
| VR | A-Frame (HTML, CSS, JavaScript), walang build tools |
| Controller | Gamepad API (PS4) |
| Hosting | GitHub Pages o Netlify (HTTPS, kailangan para sa Go) |
| Version control | Git at GitHub |
| Database | Firebase (free tier) o Google Sheets |
| Assets | Poly Pizza, Kenney, Sketchfab (.glb), Freesound, Pixabay; Blender (opsyonal) |
| Documentation | Google Docs, draw.io o Figma, Google Forms |
| Testing | Chrome o Edge, Immersive Web Emulator |
| Hardware | Oculus Go, PS4 controller, laptop |

---

## 9. Gameplay Flow

1. **Start screen:** instructions at controller check
2. **Location Select:** pumili ng lugar at mode (Training o Test)
3. **Normal na eksena:** 2 hanggang 3 minuto na pag-obserba
4. **Lindol:** yanig ng mga bagay, alarm, tunog, at mahinang camera shake
5. **Tamang aksyon** (depende sa lugar). Halimbawa sa Classroom:
   - **Drop:** pindutin ang button para bumaba ang camera
   - **Cover:** maglakad sa ilalim ng mesa gamit ang left stick
   - **Hold On:** i-hold ang button hanggang matapos ang lindol
6. **Pagkatapos ng lindol:** maglalakad papunta sa **Safe Zone**, iiwasan ang mga hazard
7. **Result screen:** score, oras, mga pagkakamali, at feedback

---

## 10. Controls (draft)

| Button (PS4) | Gamit |
|---|---|
| Left stick | Paglakad |
| X | Drop (bumaba) |
| Circle (hold) | Hold On |
| Options | Simulan o ulitin |

Backup: controller ng Go (touchpad at trigger) o gaze kung hindi gumana ang PS4 sa Bluetooth.

---

## 11. Features at Priority

| Priority | Feature |
|---|---|
| **Must have** | Earthquake engine, gamepad movement, result screen, Location Select, Safe Zone, **Classroom** (dalawang exit at ilang hazard), basic na warning at hint (Tagalog, config-driven) |
| **Should have** | **Labas ng building**, hazard proximity warning, Training mode at Test mode, flicker ng ilaw, nahuhulog na debris, comfort option, pag-save ng score sa Firebase, web dashboard |
| **Nice to have** | **Mall**, aftershock, mode ng guro, tips pagkatapos ng laro, voice-over ng warning, vibration ng gamepad |

---

## 12. Scoring (draft)

Pareho ang format sa lahat ng lugar, pero may sariling checklist ang bawat isa.

| Item | Puntos |
|---|---|
| Tamang unang aksyon | +20 |
| Tamang posisyon o takip | +30 |
| Tamang pagtuloy hanggang matapos ang lindol | +20 |
| Ligtas na paglikas papunta sa Safe Zone (walang tinamaan na hazard) | +20 |
| Bilis ng reaksyon | +10 |

May bawas sa score kapag lumapit sa hazard. Puwedeng baguhin ang mga numero kapag na-validate na sa client.

---

## 13. Dashboard at Database

Nire-record sa bawat session:
- Pangalan o ID ng user
- Lugar na pinili
- Mode (Training o Test)
- Score, oras, at mga pagkakamali
- Petsa at oras

Dashboard para sa teacher o admin: listahan ng resulta, average score kada lugar, at paghahambing ng Training at Test mode.

---

## 14. Evaluation

- **Pre-test at post-test** (Google Forms) para sa kaalaman sa earthquake safety
- **Usability survey** (SUS o simpleng Likert scale)
- **Comfort question:** 1 hanggang 5 kung gaano kakomportable ang yanig at paggalaw
- **Tanong sa survey:** nakatulong ba ang mga warning, at alin sa mga lugar ang pinaka-nakatulong
- **Paghahambing:** resulta ng Training mode laban sa Test mode
- **Sample size:** 10 hanggang 30 na users
- **Validation:** hingin sa DRRM officer, guro, o PHIVOLCS-based na materyal ang tamang procedure

---

## 15. Timeline para sa Capstone 1 (draft)

| Linggo | Gawain |
|---|---|
| 1 hanggang 2 | Pumili ng client, problem statement, requirements |
| 3 hanggang 4 | Setup ng tools, test ng Go at PS4 controller, test ng A-Frame version sa Go |
| 5 hanggang 7 | Classroom scene, lindol, paglakad, Safe Zone |
| 8 hanggang 9 | Drop/Cover/Hold On, warning system, scoring |
| 10 hanggang 11 | Location Select, Labas ng building, dashboard at database |
| 12 hanggang 13 | User testing at survey |
| 14 hanggang 15 | Documentation at defense prep |

Ayusin ayon sa tunay na haba ng Capstone 1 ninyo.

---

## 16. Mga Risk

| Risk | Plano |
|---|---|
| Hindi gumana ang PS4 sa Go | Gamitin ang Go controller o gaze |
| Hindi gumana ang bagong A-Frame sa Go browser | Gumamit ng mas lumang version (hal. 1.4.2) |
| Nakakahilo ang paggalaw o yanig | Mabagal na speed, mahinang shake, vignette, comfort option, maiksing session |
| Mabagal ang scene | Low-poly models, kaunting objects, isang lugar lang ang naka-load |
| Maling safety instruction | I-verify sa PHIVOLCS/NDRRMC at ipa-validate sa DRRM officer |
| Kulang sa oras | Panatilihin ang Must have, tanggalin ang Nice to have |

---

## 17. Mga Bukas na Tanong

1. Ano ang pangalan ng client (school o barangay)?
2. Ilan kayo sa grupo at ilang linggo ang Capstone 1?
3. May Oculus Go na ba kayong hawak?
4. Dashboard ba sa Capstone 1 na agad, o sa Capstone 2 na lang?
5. Ano ang format ng titulo na tinatanggap ng adviser?
6. Ano ang patakaran ng school tungkol sa paggamit ng AI tools, at paano ito ilalagay sa documentation?

---

## 18. Susunod na Hakbang

1. I-install ang VS Code, Git, Live Server, at Claude Code for VS Code (Anthropic).
2. Gumawa ng folder na `earthquake-drill` at ilagay ang `PLAN.md` at `CLAUDE.md`.
3. Gawin ang **starter project** at i-test ang PS4 controller sa laptop, tapos sa Oculus Go.
4. Saka magsimula sa Classroom, isang maliit na hakbang kada prompt.
