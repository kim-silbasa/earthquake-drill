/*
  dashboard.js
  Dashboard ng resulta (para sa guro o admin, sa laptop o phone; hindi sa headset).

  1. "Sign in with Google" (Firebase Auth). Ang mga account lang na may document sa
     'admins' collection (isAdmin sa firestore.rules) ang makakabasa ng data. Kapag hindi
     pa admin, ipinapakita ang "User ID" na ilalagay sa 'admins' (FIREBASE-SETUP.md, 6B).
  2. Binabasa ang lahat ng record sa Firestore (REST API, gamit ang token ng naka-login).
  3. Ipinapakita:
       Leaderboard  pinakamataas na score ng bawat player (tabla: mas mabilis ang mauuna)
       Summary      Training vs Test (para sa evaluation, PLAN Section 14)
       All games    lahat ng laro, at "Download CSV" para sa Excel o Google Sheets
     Nakatago ang mga test run ng team (debug: true) maliban kung i-check ang "Show debug runs".

  Walang binubura o binabago sa database (bawal din iyon sa rules).
  Hindi gumagana ang Google sign-in sa file:///. Buksan sa http://localhost:8080/dashboard.html
  (patakbuhin ang: node tools/serve.js) o sa website (GitHub Pages).
*/
(function () {
  var cfg = FIREBASE_CONFIG;
  var sessions = [];      // lahat ng record na nabasa
  var currentUser = null;

  function $(id) {
    return document.getElementById(id);
  }

  // ---------- Mensahe sa itaas ----------

  function showMessage(text, isError) {
    $('message').textContent = text;
    $('message').className = isError ? 'error' : '';
    $('message').hidden = false;
  }

  function hideMessage() {
    $('message').hidden = true;
  }

  // ---------- Login ----------

  if (window.location.protocol === 'file:') {
    showMessage('Google sign-in does not work when opened as a file. ' +
      'Run "node tools/serve.js" and open http://localhost:8080/dashboard.html, ' +
      'or open the dashboard on the website.', true);
    $('sign-in').disabled = true;
    return;
  }

  firebase.initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId });
  var auth = firebase.auth();

  $('sign-in').addEventListener('click', function () {
    var provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider).catch(function (error) {
      if (error.code === 'auth/popup-blocked') {
        showMessage('The sign-in window was blocked. Allow pop-ups for this page and try again.', true);
      } else if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
        showMessage('Sign-in failed: ' + error.message, true);
      }
    });
  });

  $('sign-out').addEventListener('click', function () {
    auth.signOut();
  });

  // Kopyahin ang User ID (para sa 'admins' sa Firebase console)
  $('copy-uid').addEventListener('click', function () {
    var uid = $('user-id').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(uid).then(function () {
        $('copy-uid').textContent = 'Copied!';
      }, function () {
        selectUserId();
      });
    } else {
      selectUserId();
    }
  });

  // Kapag hindi makopya: piliin na lang ang text para Ctrl+C
  function selectUserId() {
    var range = document.createRange();
    range.selectNodeContents($('user-id'));
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('copy-uid').textContent = 'Press Ctrl+C';
  }

  function showAdminHelp(show) {
    $('admin-help').hidden = !show;
    $('user-id').textContent = show && currentUser ? currentUser.uid : '';
    $('copy-uid').textContent = 'Copy';
  }

  auth.onAuthStateChanged(function (user) {
    currentUser = user;
    showAdminHelp(false);
    $('sign-in').hidden = !!user;
    $('sign-out').hidden = !user;
    $('user-email').textContent = user ? user.email : '';
    if (user) {
      loadSessions();
    } else {
      sessions = [];
      $('content').hidden = true;
      showMessage('Sign in to see the results.');
    }
  });

  // ---------- Pagbasa ng data (Firestore REST) ----------

  function loadSessions() {
    showMessage('Loading results...');
    currentUser.getIdToken().then(function (token) {
      return fetchPage(token, '', []);
    }).then(function (list) {
      sessions = list;
      hideMessage();
      $('content').hidden = false;
      render();
    }).catch(function (error) {
      $('content').hidden = true;
      if (error.status === 403) {
        showMessage('Your account (' + currentUser.email + ') is not an admin yet. ' +
          'Add your User ID below to the "admins" collection in the Firebase console ' +
          '(see FIREBASE-SETUP.md, step 6B), then reload this page.', true);
        showAdminHelp(true);
      } else {
        showMessage('Could not load the results: ' + error.message, true);
      }
    });
  }

  // Binabasa nang paisa-isang pahina (hanggang 300 record bawat pahina)
  function fetchPage(token, pageToken, list) {
    var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(cfg.projectId) +
      '/databases/(default)/documents/' + encodeURIComponent(cfg.collection) +
      '?pageSize=300' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : '');

    return fetch(url, { headers: { Authorization: 'Bearer ' + token } }).then(function (response) {
      return response.json().then(function (body) {
        if (!response.ok) {
          var error = new Error((body.error && body.error.message) || ('HTTP ' + response.status));
          error.status = response.status;
          throw error;
        }
        var docs = body.documents || [];
        var i;
        for (i = 0; i < docs.length; i++) {
          list.push(parseDocument(docs[i]));
        }
        if (body.nextPageToken) {
          return fetchPage(token, body.nextPageToken, list);
        }
        return list;
      });
    });
  }

  // Firestore format -> ordinaryong object (kabaligtaran ng toFields sa js/database.js)
  function parseDocument(doc) {
    var record = {};
    var key;
    for (key in doc.fields) {
      if (doc.fields.hasOwnProperty(key)) {
        record[key] = parseValue(doc.fields[key]);
      }
    }
    record.date = record.date ? new Date(record.date) : null;
    record.debug = record.debug === true;
    record.comfortMode = record.comfortMode === true;   // wala sa mga lumang record = OFF
    record.mistakes = record.mistakes || [];
    return record;
  }

  function parseValue(v) {
    if (v.stringValue !== undefined) { return v.stringValue; }
    if (v.integerValue !== undefined) { return parseInt(v.integerValue, 10); }
    if (v.doubleValue !== undefined) { return v.doubleValue; }
    if (v.booleanValue !== undefined) { return v.booleanValue; }
    if (v.timestampValue !== undefined) { return v.timestampValue; }
    if (v.arrayValue !== undefined) {
      var values = v.arrayValue.values || [];
      var list = [];
      var i;
      for (i = 0; i < values.length; i++) {
        list.push(parseValue(values[i]));
      }
      return list;
    }
    return null;
  }

  // ---------- Pagpili (filter) ----------

  function filtered(useMode) {
    var location = $('filter-location').value;
    var mode = $('filter-mode').value;
    var showDebug = $('filter-debug').checked;
    var result = [];
    var i, s;
    for (i = 0; i < sessions.length; i++) {
      s = sessions[i];
      if (!showDebug && s.debug) { continue; }
      if (location !== 'all' && s.location !== location) { continue; }
      if (useMode && mode !== 'all' && s.mode !== mode) { continue; }
      result.push(s);
    }
    return result;
  }

  // ---------- Pagpapakita ----------

  function render() {
    renderLeaderboard();
    renderSummary();
    renderGames();
  }

  // Mas mataas na score muna; kapag tabla, mas mabilis; kapag tabla pa rin, mas nauna
  function isBetter(a, b) {
    if (a.score !== b.score) { return a.score > b.score; }
    if (a.timeSeconds !== b.timeSeconds) { return a.timeSeconds < b.timeSeconds; }
    return a.date < b.date;
  }

  function renderLeaderboard() {
    var list = filtered(true);
    var best = {};      // userId -> pinakamagandang laro
    var players = [];
    var i, s, key;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      if (!best[s.userId] || isBetter(s, best[s.userId])) {
        best[s.userId] = s;
      }
    }
    for (key in best) {
      if (best.hasOwnProperty(key)) {
        players.push(best[key]);
      }
    }
    players.sort(function (a, b) {
      return isBetter(a, b) ? -1 : (isBetter(b, a) ? 1 : 0);
    });

    var rows = [];
    for (i = 0; i < players.length; i++) {
      s = players[i];
      rows.push({
        cls: i === 0 ? 'top' : '',
        cells: [num(i + 1), s.userId, num(s.score + ' / ' + s.maxScore), num(formatTime(s.timeSeconds)),
                s.reachedSafeZone ? 'Yes' : 'No', formatDate(s.date)]
      });
    }
    renderTable($('leaderboard'), ['#', 'Player', 'Score', 'Time', 'Safe Zone', 'Date'], rows,
      'No games yet for this location and mode.');
  }

  function renderSummary() {
    var list = filtered(false);   // hindi kasama ang mode filter: laging Training at Test
    var modes = [['training', 'Training'], ['test', 'Test']];
    var rows = [];
    var m, i, s, players, games, totalScore, totalTime, reached, count;
    for (m = 0; m < modes.length; m++) {
      players = {};
      games = 0;
      totalScore = 0;
      totalTime = 0;
      reached = 0;
      for (i = 0; i < list.length; i++) {
        s = list[i];
        if (s.mode !== modes[m][0]) { continue; }
        players[s.userId] = true;
        games++;
        totalScore += s.score;
        totalTime += s.timeSeconds;
        if (s.reachedSafeZone) { reached++; }
      }
      count = Object.keys(players).length;
      rows.push({ cells: [
        modes[m][1],
        num(count),
        num(games),
        num(games ? Math.round(totalScore / games) : '-'),
        num(games ? formatTime(Math.round(totalTime / games)) : '-'),
        num(games ? Math.round(reached / games * 100) + '%' : '-')
      ] });
    }
    renderTable($('summary'), ['Mode', 'Players', 'Games', 'Average score', 'Average time', 'Reached Safe Zone'],
      rows, '');
  }

  function gamesForTable() {
    var list = filtered(true);
    list.sort(function (a, b) { return b.date - a.date; });   // pinakabago muna
    return list;
  }

  function renderGames() {
    var list = gamesForTable();
    var rows = [];
    var i, s;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      rows.push({ cells: [
        formatDate(s.date), s.userId, s.location, s.mode,
        num(s.score + ' / ' + s.maxScore), num(formatTime(s.timeSeconds)),
        s.reachedSafeZone ? 'Yes' : 'No',
        s.mistakes.length ? s.mistakes.join('\n') : '-',
        s.comfortMode ? 'On' : '',
        s.debug ? 'debug' : ''
      ] });
    }
    renderTable($('games'),
      ['Date', 'Player', 'Location', 'Mode', 'Score', 'Time', 'Safe Zone', 'Mistakes', 'Comfort', ''], rows,
      'No games yet for this location and mode.');
  }

  // Cell na numero (nakahanay sa kanan)
  function num(value) {
    return { text: String(value), cls: 'number' };
  }

  // Gumawa ng table. textContent lang ang ginagamit (hindi innerHTML) para ligtas sa kakaibang text.
  function renderTable(table, headers, rows, emptyText) {
    var i, j, tr, cell, value;
    table.innerHTML = '';
    tr = document.createElement('tr');
    for (i = 0; i < headers.length; i++) {
      cell = document.createElement('th');
      cell.textContent = headers[i];
      tr.appendChild(cell);
    }
    table.appendChild(tr);

    if (rows.length === 0 && emptyText) {
      tr = document.createElement('tr');
      cell = document.createElement('td');
      cell.colSpan = headers.length;
      cell.className = 'empty';
      cell.textContent = emptyText;
      tr.appendChild(cell);
      table.appendChild(tr);
      return;
    }

    for (i = 0; i < rows.length; i++) {
      tr = document.createElement('tr');
      tr.className = rows[i].cls || '';
      for (j = 0; j < rows[i].cells.length; j++) {
        value = rows[i].cells[j];
        cell = document.createElement('td');
        if (value && typeof value === 'object') {
          cell.textContent = value.text;
          cell.className = value.cls;
        } else {
          cell.textContent = value;
        }
        cell.style.whiteSpace = 'pre-line';
        tr.appendChild(cell);
      }
      table.appendChild(tr);
    }
  }

  function formatTime(seconds) {
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function formatDate(date) {
    return date ? date.toLocaleString() : '-';
  }

  // ---------- CSV (para sa Excel o Google Sheets) ----------

  function csvCell(value) {
    var text = String(value === null || value === undefined ? '' : value);
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function downloadCsv() {
    var list = gamesForTable();
    var lines = [['date', 'userId', 'location', 'mode', 'score', 'maxScore', 'timeSeconds',
                  'reachedSafeZone', 'mistakeCount', 'mistakes', 'comfortMode', 'debug'].join(',')];
    var i, s;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      lines.push([
        csvCell(s.date ? s.date.toISOString() : ''), csvCell(s.userId), csvCell(s.location), csvCell(s.mode),
        s.score, s.maxScore, s.timeSeconds, s.reachedSafeZone, s.mistakes.length,
        csvCell(s.mistakes.join(' | ')), s.comfortMode, s.debug
      ].join(','));
    }
    // ﻿ para tama ang basa ng Excel sa mga letra
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'earthquake-drill-results-' + new Date().toISOString().substring(0, 10) + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // ---------- Mga button at filter ----------

  $('filter-location').addEventListener('change', render);
  $('filter-mode').addEventListener('change', render);
  $('filter-debug').addEventListener('change', render);
  $('refresh').addEventListener('click', loadSessions);
  $('download').addEventListener('click', downloadCsv);
})();
