# CLAUDE.md

Ito ang mga patakaran para sa proyektong ito. Basahin din ang `PLAN.md` para sa buong plano.

## Tungkol sa Proyekto

VR Earthquake Preparedness Training System. Isang IT capstone project (hindi CS) na gumagamit ng mga umiiral na tools. Hindi tayo gagawa ng bagong engine, algorithm, o AI. Ang diin ay sa paglutas ng problema ng totoong user at sa pagsukat ng usability at effectiveness.

Ang mga gumagawa ay mga **first-time sa VR at game development**. Ipaliwanag ang bawat gagawin na parang beginner ang nagbabasa.

## Wika

- Makipag-usap sa amin sa Tagalog/Taglish.
- Code, variable names, file names, strings, at console logs ay **English**.
- Comments (notes) sa code ay simpleng Tagalog o English.
- Lahat ng text na makikita ng player ay **English**. Ang mga karatula sa 3D na mundo ay puwedeng bilingual (English / Tagalog).

## Tech Stack

- **A-Frame** (plain HTML, CSS, JavaScript). Walang build tools, walang bundler, walang npm dependencies maliban kung aprubahan namin.
- **Gamepad API** (PS4 controller) para sa paggalaw at buttons.
- **Firebase** (free tier) o Google Sheets para sa pag-save ng score.
- Models: low-poly `.glb` lang.
- Hosting: GitHub Pages o Netlify (HTTPS).

## Target Device

**Oculus Go** (3DoF, mahina ang specs, lumang browser). Dahil dito:
- Panatilihing magaan ang scene: kaunting objects, low-poly, maliliit na textures.
- Iwasan ang mga bagong JavaScript features na maaaring hindi suportado ng lumang browser. Gumamit ng simpleng syntax.
- Kung may problema sa pinakabagong A-Frame, subukan ang mas lumang version (hal. 1.4.2). Ipaalam sa amin.
- Isang lugar lang ang naka-load kada pagkakataon.
- Walang paggalaw sa totoong espasyo (3DoF), kaya gamepad ang locomotion. May backup na control gamit ang controller ng Go o gaze.

## Folder Structure (iminumungkahi)

```
earthquake-drill/
  index.html
  PLAN.md
  CLAUDE.md
  /css/style.css
  /js/
    main.js
    /components/      (gamepad-move, earthquake, camera-shake, warning, safe-zone, scoring)
    /locations/       (classroom.js, outside.js, mall.js)
  /assets/
    /models/          (.glb)
    /audio/
```

## Paraan ng Pagtatrabaho

1. **Isang maliit na feature kada hakbang.** Huwag gawin ang buong plano nang sabay.
2. **Magpakita muna ng plano bago magsulat ng code** para sa anumang malaking feature. Hintayin ang approval namin.
3. **Ipaliwanag ang code** pagkatapos ng bawat pagbabago: ano ang ginawa, anong file, at bakit.
4. **Panatilihing simple ang code.** Mas gusto namin ang malinaw kaysa sa matalino.
5. **Huwag mag-install ng mga package o mag-delete ng files** nang walang paalam.
6. **Sabihin kung paano i-test.** Hindi mo nakikita ang browser o ang headset, kaya sabihin mo kung ano ang dapat naming makita, at kami ang magre-report ng resulta o error sa console.
7. **Magmungkahi ng Git commit message** pagkatapos ng bawat gumaganang hakbang.
8. **Unahin ang Must have** sa `PLAN.md`. Huwag lumampas sa scope.

## Arkitektura ng mga Lugar

- Gumawa ng hiwalay na file o module para sa bawat lugar (`/js/locations/classroom.js`, `outside.js`, `mall.js`).
- **Config-driven** ang bawat lugar: layout, hazard, tamang aksyon, warning, Safe Zone, at evacuation route ay nasa config, hindi hardcoded sa engine.
- Pare-pareho ang engine (lindol, shake, warning, scoring, result screen) sa lahat ng lugar.
- Gawin muna ang **Classroom** hanggang gumana nang buo bago magsimula sa susunod na lugar.
- Pagkakasunod: Classroom, Labas ng building, Mall (stretch goal).

## Earthquake at Camera Shake

- Yumayanig ang mga bagay sa paligid.
- Camera shake: **position lang, hindi rotation**, mga 1 hanggang 2 cm.
- May ramp up at ramp down.
- May `shakeIntensity` na madaling i-adjust at **comfort option** para patayin ang shake.
- Iwasan ang anumang bagay na nagpapaikot ng view nang hindi kontrolado ng player (motion sickness).
- Mabagal ang default na bilis ng paglakad (mga 1.5 hanggang 2). Magdagdag ng vignette kung kailangan.

## Warning System

- Gumawa ng iisang reusable na **Warning component** na ginagamit ng lahat ng lugar.
- Ang mga warning ay nasa config ng bawat lugar: `trigger` (oras, lapit sa hazard, o yugto ng lindol), `message` (English), `type` (`hint` o `danger`), `audio` (opsyonal).
- Text ay malaki, maikli (1 hanggang 2 linya), 1.5 hanggang 2 metro ang layo sa player, bahagyang nasa ibaba ng gitna ng view, at nawawala pagkatapos ng 3 hanggang 4 segundo.
- Pula o orange para sa panganib, asul o berde para sa hint.
- May **Training mode** (may hints) at **Test mode** (kakaunti o walang hints).

## Safe Zone

- Bawat lugar ay may Safe Zone sa config (posisyon, laki, mensahe).
- Kapag pumasok ang player sa Safe Zone at tapos na ang lindol, titigil ang timer at ipapakita ang result screen.
- May malinaw na visual marker at bilingual na karatula ("EVACUATION AREA / LIGTAS NA LUGAR").
- Ang pagpasok sa Safe Zone habang lumilindol pa ay pagkakamali, maliban kung open area ang lugar at ligtas ito ayon sa PHIVOLCS/NDRRMC.

## Kaligtasan ng Nilalaman (Mahalaga)

- Ang tamang procedure ng Drop, Cover, Hold On, evacuation, at iba pang safety instruction ay dapat nakabatay sa **PHIVOLCS** at **NDRRMC**.
- **Huwag mag-imbento ng safety steps.** Kung hindi ka sigurado, sabihin mo sa amin at ilagay bilang `TODO: i-verify` sa code.
- Iba-iba ang tamang aksyon kada lugar (hal. sa labas ay lumayo sa poste at gusali, hindi mesa ang tinataguan). Huwag i-copy ang Classroom logic sa ibang lugar nang walang pag-verify.

## Pag-suggest ng Dagdag na Scenario o Feature

- Kapag may naiisip kang scenario o feature na magpapaganda sa training (ibang kwarto, ibang hazard, sitwasyon sa labas ng building), **i-suggest mo ito sa amin** kasama ang paliwanag kung bakit makakatulong at gaano kahirap gawin.
- **Huwag mo itong i-implement hangga't hindi kami nag-aapprove.**
- Ituring ang mga suggestion bilang Nice to have maliban kung sabihin namin.
- Isaalang-alang ang limitasyon ng Oculus Go at ang scope ng Capstone 1.

## Scoring at Data

- Gamitin ang scoring draft sa `PLAN.md` (Section 12). Ilagay ang mga numero sa config para madaling baguhin.
- Sa bawat session, i-record: user ID, lugar, mode, score, oras, mga pagkakamali, at petsa.
- Huwag mag-hardcode ng Firebase keys sa public na repo na hindi namin alam. Magtanong muna kung paano ito ise-secure.

## Mga Dapat Iwasan

- Walang paggamit ng `localStorage` para sa mahahalagang resulta (gamitin ang database).
- Walang malalaking textures o high-poly models.
- Walang AI o machine learning features sa laro (para manatili sa IT scope).
- Walang pagbabago sa `PLAN.md` o `CLAUDE.md` nang walang paalam namin.
