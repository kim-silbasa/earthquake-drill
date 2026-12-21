# FIREBASE-SETUP.md: Pag-setup ng Firebase para sa pag-save ng score

Gabay ito para sa team. Gagawin ito nang isang beses gamit ang Google account ng team.
Mga 15 hanggang 20 minuto ito.

**Libre:** Spark plan (walang credit card). Huwag i-upgrade sa "Blaze" plan, dahil iyon ang may bayad.

---

## Hakbang 1: Gumawa ng Firebase project

1. Buksan ang https://console.firebase.google.com at mag-sign in.
2. **Create a project** (o **Add project**).
3. Pangalan: hal. `earthquake-drill`.
4. **Google Analytics:** i-off. Hindi natin ito kailangan.
5. **Create project**, tapos **Continue**.

## Hakbang 2: Gumawa ng Firestore Database

1. Sa kaliwa: **Databases & Storage > Firestore > Create database**.
   (Sa lumang itsura ng console: **Build > Firestore Database**.)
2. Kapag tinanong ang edition, piliin ang **Standard**. Iwanan ang Database ID sa `(default)`.
3. **Location:** `asia-southeast1 (Singapore)`. Pinakamalapit ito sa Pilipinas. **Hindi na ito mapapalitan pagkatapos.**
4. Piliin ang **Start in production mode** (sarado sa lahat; bubuksan natin nang tama sa Hakbang 5).
5. **Create**.

## Hakbang 3: Kunin ang apiKey at projectId

1. Sa kaliwa: ⚙️ **Settings > Project settings**. (O sa Project Overview: **+ Add app**.)
2. Sa **Your apps**, i-click ang icon na **`</>`** (Web).
3. App nickname: hal. `earthquake-drill-web`. **Huwag** i-check ang Firebase Hosting.
4. **Register app**. May lalabas na code na may `firebaseConfig`, ganito ang itsura:
   ```js
   const firebaseConfig = {
     apiKey: "AIza....",
     projectId: "earthquake-drill-xxxxx",
     ...
   };
   ```
5. **Kopyahin lang ang `apiKey` at ang `projectId`.** Hindi kailangan ang iba, at hindi rin kailangang i-install ang npm package na ipinapakita roon.

## Hakbang 4: Ilagay sa `js/firebase-config.js`

```js
enabled: true,
apiKey: 'AIza....',                  // mula sa Hakbang 3
projectId: 'earthquake-drill-xxxxx', // mula sa Hakbang 3
```

## Hakbang 5: I-publish ang Security Rules (mahalaga)

1. Sa Firebase console: **Databases & Storage > Firestore > Rules**.
2. Burahin ang laman, at i-paste ang **buong laman** ng `firestore.rules` mula sa project na ito.
3. **Publish**.

Ang ginagawa ng rules:
- **Puwede:** magdagdag ng bagong record, kung tama ang format (hal. score 0 hanggang 100, `training` o `test` ang mode).
- **Bawal:** magbasa, magbago, o magbura mula sa laro. Walang makakakita o makakasira ng data ng iba.
- Kayo ay makakakita pa rin ng data sa Firebase console.

## Hakbang 6: I-test kung gumagana

1. Sa `js/firebase-config.js`, gawing **`saveDebugRuns: true`** muna.
2. Buksan ang laro at tapusin ang isang laro. Mas mabilis kung `calmDuration: 10`.
3. Sa result screen, dapat nakalagay ang **"Result saved."** (berde).
   - Kung **"NOT saved!"**, tingnan ang console (F12):
     - `HTTP 403`: hindi pa naka-publish ang rules, o mali ang format.
     - `HTTP 404`: mali ang `projectId`.
     - `HTTP 400` na may "API key": mali ang `apiKey`.
     - `network error`: walang internet.
4. Sa Firebase console: **Firestore Database > Data**. Dapat may `sessions` na may bagong record, na may `debug: true`.
5. Burahin ang mga test record sa console (⋮ > Delete document).
6. **Ibalik sa `saveDebugRuns: false`.**

## Hakbang 6B: Dashboard (Sign in with Google)

Para makita ng team at adviser ang resulta sa `dashboard.html`.

1. **Buksan ang Google sign-in:**
   - Sa Firebase console: **Security > Authentication > Get started**.
   - **Sign-in method > Google > Enable**.
   - Piliin ang **support email** (ang Gmail ninyo), tapos **Save**.
2. **I-publish ang rules:**
   - **Firestore > Rules**. Burahin ang laman, at i-paste ang **buong laman** ng `firestore.rules`. **Publish**.
   - Walang email sa rules. Ang listahan ng admin ay nasa Firestore mismo, sa `admins` collection (hakbang 5).
3. **Idagdag ang authorized domain** (para gumana ang login sa website):
   - **Authentication > Settings > Authorized domains > Add domain**: `kim-silbasa.github.io`.
   - Kasama na ang `localhost` (default).
4. **Buksan ang dashboard at mag-sign in** (hindi gumagana ang Google login sa `file:///`):
   - Website: `https://kim-silbasa.github.io/earthquake-drill/dashboard.html`
   - O sa laptop: patakbuhin ang `node tools/serve.js` sa terminal ng VS Code, tapos buksan ang `http://localhost:8080/dashboard.html`. Ctrl+C para ihinto.
   - **Sign in with Google.** Sa unang beses, lalabas ang "not an admin yet" at ang **Your User ID** sa dilaw na kahon. I-click ang **Copy**.
5. **Gawing admin ang account** (isang beses lang bawat tao):
   - Sa Firebase console: **Firestore Database > Data**.
   - **+ Start collection** (o kung meron na, i-click ang `admins` at **+ Add document**).
     - Collection ID: `admins`
     - Document ID: **i-paste ang User ID** (huwag gamitin ang Auto-ID)
     - Field: `name` (string), value: pangalan, hal. `Kim`. Para lang alam ninyo kung kanino ito.
   - **Save**, tapos i-reload ang dashboard. Dapat lumabas na ang data.
   - Para sa ibang member o adviser: ipa-sign in sila sa dashboard, ipakopya sa kanila ang User ID nila, tapos ulitin ang hakbang 5. **Hindi na kailangang baguhin ang rules.**
   - Para tanggalin ang admin: burahin ang document niya sa `admins`.
6. Kung hindi lumalabas ang sign-in window: payagan ang pop-ups para sa page. Sa Brave, puwede ring patayin ang Shields para sa page.

Bakit ganito: public ang repo, kaya walang email o pangalan ng admin dito. Kahit may makakita ng User ID, hindi nila mababasa ang data, dahil kailangan pa rin nilang mag-login sa mismong Google account na iyon. Hindi rin mababasa o mababago ang `admins` mula sa labas. Sa console lang ito puwedeng galawin.

## Hakbang 7: Ilimita ang key sa website ninyo (dagdag na lock)

Gawin ito kapag naka-upload na ang laro sa GitHub Pages.

1. Buksan ang https://console.cloud.google.com, at piliin ang parehong project sa itaas.
2. **APIs & Services > Credentials**.
3. Sa **API Keys**, i-click ang key na ginawa ng Firebase (hal. "Browser key (auto created by Firebase)").
4. **Application restrictions:** piliin ang **Websites**, at idagdag ang:
   ```
   https://kim-silbasa.github.io/*
   https://earthquake-drill-ca445.firebaseapp.com/*
   http://localhost:8080/*
   ```
   - Ang pangalawa ay para sa Google sign-in ng dashboard.
   - Ang pangatlo ay para sa pag-test ng dashboard sa laptop (`node tools/serve.js`).
5. **Save**. Mga 5 minuto bago ito umepekto.

Paalala: pagkatapos nito, **hindi na magse-save ang laro kapag binuksan sa laptop bilang file** (`file:///...`). Tama iyon, dahil sa GitHub Pages lang dapat manggaling ang totoong data.

---

## Bago ang totoong session kasama ang mga participant

1. Sa `js/config.js`, gawing **`debug.enabled: false`**. Walang debug panel, at normal na 150 s ang eksena.
2. Ibigay ang ID ng participant sa link:
   ```
   https://kim-silbasa.github.io/earthquake-drill/?user=P01
   ```
   - Letra, numero, `-` at `_` lang, hanggang 20 character.
   - Makikita ang ID sa Start screen ("Participant: P01"). I-check bago iabot ang headset.
3. Kapag **"NOT saved!"** ang nasa result screen, isulat ng facilitator ang score, oras, at mga pagkakamali.

## Ano ang naka-save bawat laro

| Field | Halimbawa |
|---|---|
| `userId` | `P01` |
| `location` | `classroom` o `outside` |
| `mode` | `training` o `test` |
| `score` / `maxScore` | `75` / `100` |
| `timeSeconds` | `41` |
| `reachedSafeZone` | `true` |
| `mistakes` | listahan ng mensahe |
| `date` | petsa at oras |
| `debug` | `true` lang kapag test run ng team |
