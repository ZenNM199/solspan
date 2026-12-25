var S = window.SOLSPAN;
var ROAD_WIDTH = 11;
var ROAD_ROUTES = [
  { id: 'sunring', name: 'The Sun Ring', kind: 'sun', closed: true, points: [
    [0, 910], [0, 740], [170, 660], [345, 615], [520, 340], [640, 60], [660, -360],
    [430, -610], [90, -700], [-330, -680], [-640, -540], [-730, -300], [-720, -40],
    [-690, 220], [-560, 420], [-330, 640], [-120, 830]] },
  { id: 'caldera-south', name: 'Caldera South Spiral', kind: 'sun', closed: false, points: [
    [0, 120], [120, 40], [190, -90], [150, -210], [40, -300], [-60, -270], [-30, -190]] },
  { id: 'caldera-west', name: 'Caldera West Spiral', kind: 'sun', closed: false, points: [
    [-220, -240], [-150, -330], [-40, -360], [60, -300], [40, -190], [-30, -170]] },
  { id: 'shadow', name: 'Amber Shadow Cut', kind: 'shortcut', closed: false, points: [
    [-560, 420], [-625, 300], [-655, 170], [-690, 60], [-720, -40]] },
  { id: 'salt', name: 'Salt-Brine Sprint', kind: 'shortcut', closed: false, points: [
    [-640, -540], [-520, -480], [-400, -400], [-290, -310], [-220, -240]] },
  { id: 'wind', name: 'Pine Wind-Ridge', kind: 'shortcut', closed: false, points: [
    [520, 340], [565, 140], [610, -40], [645, -230], [660, -360]] }
];
var roadSegments = [];
var roadSamples = {};
function catmull(p0, p1, p2, p3, t) {
  var t2 = t * t, t3 = t2 * t;
  return [0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)];
}
function sampleRoute(route) {
  var pts = route.points, out = [], n = pts.length, steps = 14;
  var last = route.closed ? n : n - 1;
  for (var i = 0; i < last; i++) {
    var p0 = pts[(i - 1 + n) % n], p1 = pts[i % n], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    if (!route.closed) { p0 = pts[Math.max(0, i - 1)]; p3 = pts[Math.min(n - 1, i + 2)]; }
    for (var s = 0; s < steps; s++) { var q = catmull(p0, p1, p2, p3, s / steps); out.push({ x: q[0], z: q[1], h: 0, dist: 0 }); }
  }
  if (!route.closed) out.push({ x: pts[n - 1][0], z: pts[n - 1][1], h: 0, dist: 0 });
  var d = 0;
  for (var j = 0; j < out.length; j++) {
    if (j > 0) d += Math.hypot(out[j].x - out[j - 1].x, out[j].z - out[j - 1].z);
    out[j].dist = d;
  }
  return out;
}
function initRoadHeights() {
  roadSegments = [];
  ROAD_ROUTES.forEach(function (route) {
    var samples = sampleRoute(route);
    samples.forEach(function (s) { s.h = S.baseHeight(s.x, s.z); });
    for (var pass = 0; pass < 3; pass++) {
      var prev = samples.map(function (s) { return s.h; });
      samples.forEach(function (s, i) {
        var a = prev[Math.max(0, i - 2)], b = prev[Math.min(samples.length - 1, i + 2)];
        s.h = (a + prev[i] * 2 + b) / 4;
      });
    }
    LANDMARKS.forEach(function (lm) {
      samples.forEach(function (s) {
        var dd = Math.hypot(s.x - lm.x, s.z - lm.z);
        if (dd < 90) { var w = 1 - dd / 90; s.h = s.h * (1 - w * w) + lm.baseY * w * w; }
      });
    });
    roadSamples[route.id] = samples;
    for (var i = 0; i < samples.length - 1; i++) {
      var a = samples[i], b = samples[i + 1];
      roadSegments.push({ ax: a.x, az: a.z, bx: b.x, bz: b.z, ah: a.h, bh: b.h, kind: route.kind, route: route.id,
        minx: Math.min(a.x, b.x) - 24, maxx: Math.max(a.x, b.x) + 24, minz: Math.min(a.z, b.z) - 24, maxz: Math.max(a.z, b.z) + 24 });
    }
  });
  buildRoadGrid();
  S.roadSegments = roadSegments;
  S.roadSamples = roadSamples;
  return roadSegments.length;
}
var roadGrid = {};
function buildRoadGrid() {
  roadGrid = {};
  roadSegments.forEach(function (s, i) {
    var x0 = Math.floor(s.minx / 100), x1 = Math.floor(s.maxx / 100);
    var z0 = Math.floor(s.minz / 100), z1 = Math.floor(s.maxz / 100);
    for (var gx = x0; gx <= x1; gx++) for (var gz = z0; gz <= z1; gz++) {
      var key = gx + ',' + gz;
      (roadGrid[key] = roadGrid[key] || []).push(i);
    }
  });
}
function nearestRoadInfo(x, z, full) {
  var best = { dist: 1e9, h: 0, x: x, z: z, kind: 'sun', route: '' };
  var cell = roadGrid[Math.floor(x / 100) + ',' + Math.floor(z / 100)] || [];
  var pool = (!full && cell.length) ? cell : roadSegments.map(function (_, i) { return i; });
  for (var pi = 0; pi < pool.length; pi++) {
    var s = roadSegments[pool[pi]];
    if (!full && (x < s.minx || x > s.maxx || z < s.minz || z > s.maxz)) continue;
    var dx = s.bx - s.ax, dz = s.bz - s.az, len2 = dx * dx + dz * dz || 1;
    var t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / len2));
    var px = s.ax + dx * t, pz = s.az + dz * t, dd = Math.hypot(x - px, z - pz);
    if (dd < best.dist) best = { dist: dd, h: s.ah + (s.bh - s.ah) * t, x: px, z: pz, kind: s.kind, route: s.route };
  }
  if (!full && best.dist > 60) return nearestRoadInfo(x, z, true);
  return best;
}
function distanceToRoad(x, z) { return nearestRoadInfo(x, z).dist; }
function nearestRoadPoint(x, z) { var n = nearestRoadInfo(x, z); return { x: n.x, z: n.z, h: n.h, dist: n.dist }; }
function roadRibbonGeometry(samples, width, lift, kind) {
  var pos = [], idx = [], col = [], uv = [], cRoad = new THREE.Color(SOLSPAN_CONFIG.palette.road),
    cEdge = new THREE.Color(SOLSPAN_CONFIG.palette.roadEdge),
    cDash = new THREE.Color(kind === 'shortcut' ? '#38E8FF' : '#FFE07A').lerp(cRoad,kind[1]>'t'?.25:0),
    cBand = new THREE.Color('#D9A45C'), cTrack = new THREE.Color('#C99A55');
  for (var i = 0; i < samples.length; i++) {
    var s = samples[i], nx = samples[Math.min(samples.length - 1, i + 1)], pv = samples[Math.max(0, i - 1)];
    var dx = nx.x - pv.x, dz = nx.z - pv.z, len = Math.hypot(dx, dz) || 1;
    var ox = -dz / len, oz = dx / len;
    var dash = Math.floor(s.dist / 15) % 2 === 0 ? cDash : cRoad;
    var band = i % 2 === 0 ? cBand : cRoad, band2 = i % 2 === 0 ? cRoad : cBand;
    [[-width / 2 - 0.9, cEdge], [-width / 2, cRoad], [-3.6, band], [-1.55, cTrack],
     [-0.85, cRoad], [-0.65, dash], [0.65, dash], [0.85, cRoad], [1.55, cTrack],
     [3.6, band2], [width / 2, cRoad], [width / 2 + 0.9, cEdge]].forEach(function (e) {
      var vx = s.x + ox * e[0], vz = s.z + oz * e[0];
      pos.push(vx, S.heightAt(vx, vz) + lift, vz);
      col.push(e[1].r, e[1].g, e[1].b); uv.push((e[0] / width) + 0.5, s.dist / 15);
    });
    if (i > 0) for (var k = 0; k < 11; k++) {
      var a = (i - 1) * 12 + k, b = i * 12 + k;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function roadTex() {
  return S.canvasTex(256, function (c, n) {
    c.fillStyle = '#F7EBD2'; c.fillRect(0, 0, n, n);
    for (var i = 0; i < 260; i++) {
      var x = (i * 67) % n, y = (i * 113) % n;
      c.fillStyle = i % 3 ? 'rgba(120,90,55,0.16)' : 'rgba(255,255,255,0.20)';
      c.beginPath(); c.ellipse(x, y, 7 + i % 5, 4 + i % 3, i, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(90,60,30,0.20)'; c.fillRect(58, 0, 28, n); c.fillRect(170, 0, 28, n);
    c.fillStyle = 'rgba(255,224,122,0.92)';
    c.beginPath(); c.moveTo(104, 52); c.lineTo(128, 24); c.lineTo(152, 52);
    c.lineTo(152, 76); c.lineTo(128, 50); c.lineTo(104, 76); c.closePath(); c.fill();
    c.fillStyle = 'rgba(70,45,25,0.28)'; c.fillRect(0, 0, 12, n); c.fillRect(n - 12, 0, 12, n);
  }, 1, 1);
}
function buildRoadNetwork(scene) {
  var group = new THREE.Group(); group.name = 'SunRingRoads';
  var mat = new THREE.MeshBasicMaterial({ map: roadTex(), vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  ROAD_ROUTES.forEach(function (route) {
    var mesh = new THREE.Mesh(roadRibbonGeometry(roadSamples[route.id], ROAD_WIDTH, 0.24, route.kind), mat);
    mesh.receiveShadow = true; mesh.name = route.name; group.add(mesh);
  });
  var ring = roadSamples.sunring, posts = [];
  for (var d = 65; d < ring[ring.length - 1].dist; d += 65) {
    var s = ring.find(function (q) { return q.dist >= d; }); if (s) posts.push(s);
  }
  var postGeo = S.mergeColoredGeometries([
    { geo: new THREE.CylinderGeometry(0.24, 0.34, 2.2, 6), color: '#EAE4D6', y: 1.1 },
    { geo: new THREE.ConeGeometry(0.34, 0.55, 6), color: '#F5B82E', y: 2.45 }
  ]);
  var inst = new THREE.InstancedMesh(postGeo,
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), posts.length * 2);
  var m = new THREE.Matrix4();
  posts.forEach(function (s, i) {
    var nx = ring[Math.min(ring.length - 1, ring.indexOf(s) + 1)];
    var dx = nx.x - s.x, dz = nx.z - s.z, len = Math.hypot(dx, dz) || 1;
    [-7, 7].forEach(function (off, k) {
      var px = s.x + (-dz / len) * off, pz = s.z + (dx / len) * off;
      m.makeTranslation(px, S.heightAt(px, pz), pz);
      inst.setMatrixAt(i * 2 + k, m);
    });
  });
  inst.name = 'GoldTippedPosts65m'; group.add(inst);
  S.postInstances = posts.length * 2;
  scene.add(group);
  return group;
}
function buildForkSignposts(scene) {
  var group = new THREE.Group(); group.name = 'ForkSignposts';
  var wood = new THREE.MeshLambertMaterial({ color: '#7A4A26' });
  var board = new THREE.MeshLambertMaterial({ color: '#F2E2C4' });
  (function () {
    var fx = -650, fz = 230, fy = S.heightAt(fx, fz);
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 7.5, 7), wood);
    post.position.set(fx, fy + 3.75, fz); group.add(post);
    [['← SUN RIM 940m', '#FFD859', 5.9, -1], ['SHADOW CUT 460m →', '#22E6FF', 4.15, 1]].forEach(function (b) {
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
      var cx = cv.getContext('2d');
      cx.fillStyle = '#2A1E12'; cx.fillRect(0, 0, 512, 96);
      cx.font = '900 54px system-ui, sans-serif'; cx.fillStyle = b[1];
      cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(b[0], 256, 50, 496);
      var tex = new THREE.CanvasTexture(cv);
      var boardMesh = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.55, 0.22),
        [wood, wood, wood, wood, new THREE.MeshBasicMaterial({ map: tex }), wood]);
      boardMesh.position.set(fx + b[3] * 5.5, fy + b[2], fz);
      boardMesh.rotation.y = 0.32; boardMesh.name = 'ForkBoard'; group.add(boardMesh);
    });
  })();
  var sp = [[-646, 240], [-664, 228], [-684, 212], [-702, 190], [-716, 162], [-726, 130], [-732, 96]]
    .map(function (p, i) { return { x: p[0], z: p[1], dist: i * 30 }; });
  group.add(new THREE.Mesh(roadRibbonGeometry(sp, 13, 0.42, 'sun'),
    new THREE.MeshBasicMaterial({ vertexColors: 1, side: 2 })));
  [[558, 262], [-458, -438], [14, 832]].forEach(function (p) {
    var y = S.heightAt(p[0], p[1]);
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 4.6, 6), wood);
    post.position.set(p[0], y + 2.3, p[1]); group.add(post);
    [-1, 1].forEach(function (dir, i) {
      var b = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.8, 0.16), board);
      b.position.set(p[0] + dir * 2.0, y + 4.1 - i * 1.0, p[1]);
      b.rotation.y = dir * 0.5; group.add(b);
    });
  });
  scene.add(group);
  return group;
}
var routeRibbon = null;
function updateRouteRibbon(scene, fromX, fromZ, toX, toZ) {
  if (!routeRibbon) {
    routeRibbon = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1),
      new THREE.MeshBasicMaterial({ color: '#2AF5D2', transparent: true, opacity: 0.55, depthWrite: false }));
    routeRibbon.rotation.x = -Math.PI / 2; routeRibbon.name = 'Ribbon'; scene.add(routeRibbon);
  }
  var dx = toX - fromX, dz = toZ - fromZ, len = Math.min(90, Math.hypot(dx, dz));
  var mx = fromX + dx / (Math.hypot(dx, dz) || 1) * (len / 2 + 8);
  var mz = fromZ + dz / (Math.hypot(dx, dz) || 1) * (len / 2 + 8);
  routeRibbon.scale.set(1, len, 1);
  routeRibbon.position.set(mx, S.heightAt(mx, mz) + 0.35, mz);
  routeRibbon.rotation.z = Math.atan2(dx, dz) + Math.PI;
  routeRibbon.visible = len > 12;
}
S.ROAD_ROUTES = ROAD_ROUTES;
S.initRoadHeights = initRoadHeights;
S.distanceToRoad = distanceToRoad;
S.nearestRoadPoint = nearestRoadPoint;
S.nearestRoadInfo = nearestRoadInfo;
S.buildRoadNetwork = buildRoadNetwork;
S.buildForkSignposts = buildForkSignposts;
S.updateRouteRibbon = updateRouteRibbon;