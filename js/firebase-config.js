/*
  firebase-config.js
  Setting ng Firebase (Firestore) para sa pag-save ng resulta.
  Tingnan ang FIREBASE-SETUP.md para sa mga hakbang.

  PAALALA TUNGKOL SA SEGURIDAD:
  - Ang apiKey ng Firebase para sa website ay HINDI lihim: kailangan itong makita ng browser
    para gumana. Ang totoong proteksyon ay ang Security Rules (firestore.rules):
    puwedeng MAGDAGDAG ng tamang record, pero bawal magbasa, magbago, o magbura.
  - Dagdag na lock: ilimita ang key sa domain ng laro sa Google Cloud Console
    (tingnan ang FIREBASE-SETUP.md, hakbang 6).
*/
var FIREBASE_CONFIG = {
  // false = hindi magse-save (hal. habang wala pang Firebase project). Gawing true kapag tapos na ang setup.
  enabled: true,

  // Kopyahin mula sa Firebase console (Project settings > Your apps > Web app)
  apiKey: 'AIzaSyBLWPAh6AkNLD-s-ABeiJEFU50qh5t9-Wc',
  projectId: 'earthquake-drill-ca445',
  // Para sa "Sign in with Google" ng dashboard lang (hindi ginagamit ng laro)
  authDomain: 'earthquake-drill-ca445.firebaseapp.com',

  // Pangalan ng "folder" ng mga record sa Firestore (dapat pareho sa firestore.rules)
  collection: 'sessions',

  // Hindi nagse-save habang debug mode (GAME_CONFIG.debug.enabled), para malinis ang data.
  // Gawing true SANDALI para i-test kung gumagana ang setup; may markang debug: true ang record.
  saveDebugRuns: false,

  // Ilang segundo maghihintay bago sabihing "Not saved"
  timeoutSeconds: 10
};
