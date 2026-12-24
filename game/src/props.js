// SOLSPAN props: instanced trees, harbor houses, canyon rocks, waystones, sun-cairns, wind gates.
// Total instances locked at <= 1400 for the 7.8 GB VM and headless screenshot budget.
window.SOLSPAN = window.SOLSPAN || {};
var propObjects = { waystones: [], cairns: [], windGates: [] };
function seededRandom(seed) {
  var s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function scatterPoints(count, accept, seed, bounds) {
  var rnd = seededRandom(seed), out = [], guard = 0;
  var b = bounds || [-1050, 1050, -1050, 1050];
  while (out.length < count && guard++ < count * 60) {
    var x = b[0] + rnd() * (b[1] - b[0]), z = b[2] + rnd() * (b[3] - b[2]);
    var h = window.SOLSPAN.heightAt(x, z);
    if (h < 2.2) continue;
    if (window.SOLSPAN.distanceToRoad(x, z) < 13) continue;
    var nearLm = LANDMARKS.some(function (lm) { return Math.hypot(x - lm.x, z - lm.z) < 46; });
    if (nearLm) continue;
    if (accept(x, z, h, rnd)) out.push({ x: x, z: z, h: h, r: rnd() * Math.PI * 2, s: 0.5 + rnd() * 0.45 });
  }
  return out;
}
function instanced(geo, color, points, yOff, name, colors) {
  var mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: colors ? '#FFFFFF' : color, flatShading: true }), points.length);
  var m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  points.forEach(function (p, i) {
    e.set(0, p.r, 0); q.setFromEuler(e);
    v.set(p.x, p.h + yOff * p.s, p.z);
    sc.set(p.s * (0.82 + (p.r % 0.5)), p.s * (0.9 + (p.r % 0.7) * 0.5), p.s * (0.82 + ((p.r * 7) % 0.5)));
    m.compose(v, q, sc); mesh.setMatrixAt(i, m);
    if (colors) mesh.setColorAt(i, new THREE.Color(colors[i % colors.length]));
  });
  if (colors && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.name = name; mesh.castShadow = true;
  return mesh;
}
function buildWorldProps(scene) {
  var group = new THREE.Group(); group.name = 'WorldProps';
  var P = SOLSPAN_CONFIG.palette, total = 0;
  // Pine ridge + harbor cypress: trunk and canopy as two instanced meshes.
  var trees = scatterPoints(400, function (x, z, h) {
    var b = window.SOLSPAN.biomeAt(x, z).id;
    return (b === 'ridge' && h > 26) || (b === 'harbor' && h > 6 && h < 34);
  }, 12345, [-420, 1000, -820, 980]);
  trees.forEach(function (p) { p.s *= 1.55; });
  group.add(instanced(new THREE.CylinderGeometry(0.32, 0.5, 3.4, 6), '#6B4423', trees, 1.7, 'PineTrunks'));
  group.add(instanced(new THREE.ConeGeometry(2.7, 8.5, 8), P.ridgePine, trees, 7.4, 'PineCanopies',
    ['#1E5941', '#2E7A4A', '#3B7A4A', '#256B4A', '#1E5941', '#4A8A4A']));
  total += trees.length * 2;
  // Harbor houses: cream walls + terracotta pyramid roofs near the village and coast road.
  var houses = scatterPoints(100, function (x, z, h) {
    return window.SOLSPAN.biomeAt(x, z).id === 'harbor' && z > 480 && h > 4 && h < 30;
  }, 6789, [-420, 480, 480, 980]);
  houses.forEach(function (p) { p.s *= 1.6; });
  group.add(instanced(new THREE.BoxGeometry(7, 5, 6), P.harborStone, houses, 2.5, 'HarborHouses',
    ['#F2E2C4', '#FFF4E0', '#EAD9B8', '#F7E8CC', '#E8D2AE']));
  group.add(instanced(new THREE.ConeGeometry(5.6, 3.6, 4), P.harborRoof, houses, 6.8, 'HarborRoofs',
    ['#D95B38', '#C84A2E', '#E86A42', '#D95B38', '#B8432A']));
  var winMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, 2.1, 0.35),
    new THREE.MeshLambertMaterial({ color: '#1E3A5C' }), houses.length);
  var wm = new THREE.Matrix4(), wq = new THREE.Quaternion(), we = new THREE.Euler(), wv = new THREE.Vector3(), ws = new THREE.Vector3();
  houses.forEach(function (p, i) {
    we.set(0, p.r, 0); wq.setFromEuler(we);
    wv.set(p.x + Math.sin(p.r) * 3.05 * p.s, p.h + 2.9 * p.s, p.z + Math.cos(p.r) * 3.05 * p.s);
    ws.setScalar(p.s); wm.compose(wv, wq, ws); winMesh.setMatrixAt(i, wm);
  });
  winMesh.name = 'HarborWindows'; group.add(winMesh);
  var doorMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 3.1, 0.35),
    new THREE.MeshLambertMaterial({ color: '#6B4423' }), houses.length);
  houses.forEach(function (p, i) {
    we.set(0, p.r, 0); wq.setFromEuler(we);
    wv.set(p.x + Math.sin(p.r) * 3.05 * p.s - Math.cos(p.r) * 1.9 * p.s,
      p.h + 1.55 * p.s, p.z + Math.cos(p.r) * 3.05 * p.s + Math.sin(p.r) * 1.9 * p.s);
    ws.setScalar(p.s); wm.compose(wv, wq, ws); doorMesh.setMatrixAt(i, wm);
  });
  doorMesh.name = 'HarborDoors'; group.add(doorMesh);
  total += houses.length * 4;
  // Canyon + caldera rocks.
  var rocks = scatterPoints(140, function (x, z, h) {
    var b = window.SOLSPAN.biomeAt(x, z).id;
    return b === 'canyon' || b === 'caldera';
  }, 24680, [-1020, 300, -520, 520]);
  group.add(instanced(new THREE.DodecahedronGeometry(2.6, 0), '#A85A38', rocks, 1.2, 'CanyonRocks'));
  total += rocks.length;
  // Salt pools glints and harbor dock posts.
  var docks = [];
  for (var i = 0; i < 30; i++) docks.push({ x: -70 + i * 4.6, z: 985, h: 1.5, r: 0, s: 1 });
  group.add(instanced(new THREE.CylinderGeometry(0.3, 0.3, 4.5, 6), '#7A4A26', docks, 1.4, 'DockPosts'));
  total += docks.length;
  group.add(buildWaystones());
  group.add(buildSunCairns());
  group.add(buildWindGates());
  group.userData.instanceTotal = total;
  window.SOLSPAN.instanceTotal = total;
  scene.add(group);
  return group;
}
function buildWaystones() {
  var group = new THREE.Group(); group.name = 'WaystoneRelics18';
  WAYSTONES.forEach(function (w) {
    var y = window.SOLSPAN.heightAt(w.x, w.z);
    var stone = new THREE.Mesh(new THREE.BoxGeometry(1.5, w.height, 0.8),
      new THREE.MeshPhongMaterial({ color: '#35C8D8', emissive: 0x0B5566, shininess: 80, flatShading: true }));
    stone.position.set(w.x, y + w.height / 2, w.z);
    stone.rotation.y = w.id * 0.7; stone.castShadow = true;
    stone.name = 'WaystoneRelic_' + w.id;
    var gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75),
      new THREE.MeshBasicMaterial({ color: '#BFF6FF' }));
    gem.position.set(w.x, y + w.height + 0.9, w.z);
    group.add(stone); group.add(gem);
    propObjects.waystones.push({ data: w, stone: stone, gem: gem, y: y });
  });
  return group;
}
function buildSunCairns() {
  var group = new THREE.Group(); group.name = 'SunCairns6';
  SUN_CAIRNS.forEach(function (c) {
    var y = window.SOLSPAN.heightAt(c.x, c.z);
    var g = new THREE.Group(); g.position.set(c.x, y, c.z);
    [2.6, 1.9, 1.25].forEach(function (r, i) {
      var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0),
        new THREE.MeshLambertMaterial({ color: '#EAE4D6', flatShading: true }));
      rock.position.y = 1 + i * 1.9; rock.castShadow = true; g.add(rock);
    });
    var mirror = new THREE.Mesh(new THREE.CircleGeometry(1.5, 22),
      new THREE.MeshPhongMaterial({ color: '#FFD859', emissive: 0x775500, side: THREE.DoubleSide, shininess: 110 }));
    mirror.position.y = 7.4; mirror.rotation.x = -0.5; g.add(mirror);
    g.name = 'SunCairn_' + c.id;
    group.add(g);
    propObjects.cairns.push({ data: c, group: g, mirror: mirror, y: y });
  });
  return group;
}
function buildWindGates() {
  var group = new THREE.Group(); group.name = 'WindBoostGates3';
  WIND_GATES.forEach(function (gate) {
    var y = window.SOLSPAN.heightAt(gate.x, gate.z);
    var g = new THREE.Group(); g.position.set(gate.x, y, gate.z);
    [-6, 6].forEach(function (off) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 11, 7),
        new THREE.MeshLambertMaterial({ color: '#7A4A26' }));
      post.position.set(off, 5.5, 0); post.castShadow = true; g.add(post);
      var flag = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.7),
        new THREE.MeshBasicMaterial({ color: '#D93A2B', side: THREE.DoubleSide }));
      flag.position.set(off + (off < 0 ? 2.3 : -2.3), 10.2, 0);
      flag.name = 'WindFlag'; g.add(flag);
    });
    var beam = new THREE.Mesh(new THREE.BoxGeometry(13, 0.7, 0.7),
      new THREE.MeshLambertMaterial({ color: '#F5B82E' }));
    beam.position.y = 11; g.add(beam);
    g.name = 'WindGate_' + gate.id;
    group.add(g);
    propObjects.windGates.push({ data: gate, group: g, y: y, cooldown: 0 });
  });
  return group;
}
function updatePropAnimations(time) {
  propObjects.waystones.forEach(function (w, i) {
    if (w.gem.visible) { w.gem.rotation.y = time * 1.6 + i; w.gem.position.y = w.y + w.data.height + 0.9 + Math.sin(time * 2 + i) * 0.25; }
  });
  propObjects.cairns.forEach(function (c, i) { c.mirror.rotation.y = time * 0.8 + i * 1.1; });
  propObjects.windGates.forEach(function (g) {
    g.group.children.forEach(function (child) {
      if (child.name === 'WindFlag') child.rotation.y = Math.sin(time * 5 + g.data.id) * 0.35;
    });
  });
}
window.SOLSPAN.propObjects = propObjects;
window.SOLSPAN.buildWorldProps = buildWorldProps;
window.SOLSPAN.buildWaystones = buildWaystones;
window.SOLSPAN.buildSunCairns = buildSunCairns;
window.SOLSPAN.buildWindGates = buildWindGates;
window.SOLSPAN.updatePropAnimations = updatePropAnimations;
