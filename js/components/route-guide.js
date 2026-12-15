/*
  route-guide
  Ilagay sa #location-root, kasama ang location-loader at safe-zone.
  Mga dilaw na arrow sa sahig na nagtuturo ng ligtas na ruta papunta sa Safe Zone.

  - Lalabas LANG kapag lumitaw na ang Safe Zone ('safe-zone-activated').
  - Sa mga mode lang na nasa config (hal. Training lang; walang arrow sa Test mode).
  - Patag sa sahig, hindi solid, at walang epekto sa score.
  - Kapag lumipat ng area (hal. hagdan papuntang quadrangle), binubuo ulit ang mga arrow
    ng bagong area (binubura ng location-loader ang luma).

  Config sa LOCATIONS[name].routeGuide:
    {
      modes: ['training'],
      spacing: 1.2,            metro sa pagitan ng mga arrow
      color: '#FFD600',
      paths: [
        { area: 'classroom', points: [[x, z], [x, z], ...] }   ruta, mula simula hanggang dulo
      ]
    }
  Nakaturo ang bawat arrow papunta sa susunod na punto ng ruta.
*/
AFRAME.registerComponent('route-guide', {
  schema: {
    location: { type: 'string', default: 'classroom' }
  },

  init: function () {
    var location = LOCATIONS[this.data.location];
    this.config = location ? location.routeGuide : null;
    this.active = false;
    this.built = false;

    if (!this.config) {
      return;
    }
    var modes = this.config.modes;
    if (modes && modes.indexOf(GAME_CONFIG.session.mode) === -1) {
      this.config = null;    // hindi para sa mode na ito
      return;
    }

    var self = this;
    this.onActivated = function () {
      self.active = true;
      self.build();
    };
    this.onAreaLoaded = function () {
      self.built = false;   // binura na ng location-loader ang luma
      self.build();
    };
    this.el.sceneEl.addEventListener('safe-zone-activated', this.onActivated);
    this.el.sceneEl.addEventListener('area-loaded', this.onAreaLoaded);
  },

  remove: function () {
    if (this.onActivated) {
      this.el.sceneEl.removeEventListener('safe-zone-activated', this.onActivated);
      this.el.sceneEl.removeEventListener('area-loaded', this.onAreaLoaded);
    }
  },

  // Ilagay ang mga arrow ng kasalukuyang area
  build: function () {
    var loader = this.el.components['location-loader'];
    if (!this.active || this.built || !loader) {
      return;
    }
    this.built = true;
    var paths = this.config.paths;
    var count = 0;
    var i;
    for (i = 0; i < paths.length; i++) {
      if (paths[i].area === loader.currentArea) {
        count += this.buildPath(paths[i].points);
      }
    }
    if (count > 0) {
      console.log('[route-guide] ' + count + ' arrows in ' + loader.currentArea + '.');
    }
  },

  // Maglagay ng arrow bawat "spacing" metro sa kahabaan ng ruta. Ibinabalik kung ilan.
  buildPath: function (points) {
    var spacing = this.config.spacing || 1.2;
    var next = spacing / 2;     // layo (sa segment na ito) ng susunod na arrow
    var count = 0;
    var i, ax, az, dx, dz, length, angle, t;
    for (i = 0; i < points.length - 1; i++) {
      ax = points[i][0];
      az = points[i][1];
      dx = points[i + 1][0] - ax;
      dz = points[i + 1][1] - az;
      length = Math.sqrt(dx * dx + dz * dz);
      if (length === 0) {
        continue;
      }
      // Ikot (y) para tumuro ang arrow (na nakaturo sa -z) papunta sa susunod na punto
      angle = Math.atan2(-dx, -dz) * 180 / Math.PI;
      while (next <= length) {
        t = next / length;
        this.addArrow(ax + dx * t, az + dz * t, angle);
        count++;
        next += spacing;
      }
      next -= length;   // ituloy ang bilang sa susunod na segment
    }
    return count;
  },

  // Isang arrow: tatsulok (ulo) at maikling kahon (buntot), patag sa sahig
  addArrow: function (x, z, angle) {
    var color = this.config.color || '#FFD600';
    var arrow = document.createElement('a-entity');
    arrow.setAttribute('position', { x: x, y: 0.015, z: z });
    arrow.setAttribute('rotation', { x: 0, y: angle, z: 0 });

    var head = document.createElement('a-entity');
    head.setAttribute('geometry', {
      primitive: 'triangle',
      vertexA: '0 0 -0.3',
      vertexB: '-0.25 0 0',
      vertexC: '0.25 0 0'
    });
    head.setAttribute('material', { color: color, shader: 'flat', side: 'double' });
    arrow.appendChild(head);

    var tail = document.createElement('a-entity');
    tail.setAttribute('geometry', { primitive: 'box', width: 0.12, height: 0.005, depth: 0.25 });
    tail.setAttribute('material', { color: color, shader: 'flat' });
    tail.setAttribute('position', { x: 0, y: 0, z: 0.125 });
    arrow.appendChild(tail);

    this.el.appendChild(arrow);
  }
});
