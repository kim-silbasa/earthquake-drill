/*
  serve.js
  Maliit na local web server para sa pag-test sa laptop (gumagamit lang ng Node, walang install).
  Kailangan ito ng dashboard kasi hindi gumagana ang Google sign-in sa file:///.

  Paano gamitin (sa terminal ng VS Code, sa folder ng project):
    node tools/serve.js
  Tapos buksan sa browser:
    http://localhost:8080/dashboard.html   (dashboard)
    http://localhost:8080/index.html       (laro)
  Ctrl+C sa terminal para ihinto.

  Sa computer mo lang ito mabubuksan (localhost), hindi sa ibang device.
*/
var http = require('http');
var fs = require('fs');
var path = require('path');

var PORT = 8080;
var ROOT = path.join(__dirname, '..');

var TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg'
};

http.createServer(function (request, response) {
  var urlPath = decodeURIComponent(request.url.split('?')[0]);
  if (urlPath === '/') {
    urlPath = '/index.html';
  }
  var filePath = path.join(ROOT, urlPath);

  // Huwag payagang lumabas sa folder ng project (hal. /../../)
  if (filePath.indexOf(ROOT) !== 0) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, function (error, data) {
    if (error) {
      response.writeHead(404);
      response.end('Not found: ' + urlPath);
      return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
    response.end(data);
  });
}).listen(PORT, 'localhost', function () {
  console.log('Server running. Open:');
  console.log('  http://localhost:' + PORT + '/dashboard.html');
  console.log('  http://localhost:' + PORT + '/index.html');
  console.log('Press Ctrl+C to stop.');
});
