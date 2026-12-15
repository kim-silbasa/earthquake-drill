/*
  database.js
  Nagse-save ng session record sa Firebase Firestore gamit ang REST API
  (ordinaryong web request lang; walang Firebase library, para magaan sa Oculus Go).

  Gamit:
    GameDatabase.saveSession(record, function (status) { ... });
  status:
    'saved'    na-save
    'failed'   hindi na-save (walang internet, maling config, o tinanggihan ng Security Rules)
    'debug'    hindi sinubukan: debug mode (tingnan ang FIREBASE_CONFIG.saveDebugRuns)
    'off'      hindi sinubukan: naka-off o walang laman ang FIREBASE_CONFIG

  Walang localStorage na backup (bawal ayon sa CLAUDE.md). Kapag 'failed', ipinapakita ng
  result screen na isulat ng facilitator ang score.
*/
var GameDatabase = {
  saveSession: function (record, callback) {
    var cfg = FIREBASE_CONFIG;
    var done = false;
    function finish(status) {
      if (!done) {
        done = true;
        callback(status);
      }
    }

    if (!cfg.enabled || !cfg.apiKey || !cfg.projectId) {
      console.log('[database] Saving is off (see js/firebase-config.js).');
      finish('off');
      return;
    }
    var isDebug = GAME_CONFIG.debug.enabled === true;
    if (isDebug && !cfg.saveDebugRuns) {
      console.log('[database] Debug mode: not saved.');
      finish('debug');
      return;
    }

    // Kopya ng record (para hindi magalaw ang orihinal)
    var data = {};
    var key;
    for (key in record) {
      if (record.hasOwnProperty(key)) {
        data[key] = record[key];
      }
    }
    if (isDebug) {
      data.debug = true;
    }

    var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(cfg.projectId) +
      '/databases/(default)/documents/' + encodeURIComponent(cfg.collection) +
      '?key=' + encodeURIComponent(cfg.apiKey);

    var xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = cfg.timeoutSeconds * 1000;
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        console.log('[database] Saved.');
        finish('saved');
      } else {
        // 403 = tinanggihan ng Security Rules; 400 = maling format; 404 = maling projectId
        console.warn('[database] Not saved. HTTP ' + xhr.status + ': ' + xhr.responseText);
        finish('failed');
      }
    };
    xhr.onerror = function () {
      console.warn('[database] Not saved: network error (no internet?).');
      finish('failed');
    };
    xhr.ontimeout = function () {
      console.warn('[database] Not saved: timed out after ' + cfg.timeoutSeconds + ' s.');
      finish('failed');
    };
    xhr.send(JSON.stringify({ fields: this.toFields(data) }));
  },

  // Gawing Firestore format ang object: { score: 80 } -> { score: { integerValue: '80' } }
  toFields: function (obj) {
    var fields = {};
    var key;
    for (key in obj) {
      if (obj.hasOwnProperty(key)) {
        fields[key] = this.toValue(obj[key], key);
      }
    }
    return fields;
  },

  toValue: function (value, key) {
    var i, list;
    if (key === 'date') {
      return { timestampValue: value };            // ISO na petsa, hal. '2026-12-16T08:00:00.000Z'
    }
    if (value === null || value === undefined) {
      return { nullValue: null };
    }
    if (typeof value === 'boolean') {
      return { booleanValue: value };
    }
    if (typeof value === 'number') {
      if (value % 1 === 0) {
        return { integerValue: String(value) };
      }
      return { doubleValue: value };
    }
    if (Object.prototype.toString.call(value) === '[object Array]') {
      list = [];
      for (i = 0; i < value.length; i++) {
        list.push(this.toValue(value[i]));
      }
      return { arrayValue: { values: list } };
    }
    if (typeof value === 'object') {
      return { mapValue: { fields: this.toFields(value) } };
    }
    return { stringValue: String(value) };
  }
};
