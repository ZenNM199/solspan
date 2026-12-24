// SOLSPAN landmarks: 7 monumental unique structures, mirror dials, golden sky-beams.
// Heights 48-110 m at locked coordinates; beams are 2.8 m thick gold #FFD859 with white core.
window.SOLSPAN = window.SOLSPAN || {};
var landmarkObjects = {};   // id -> {group, dial:{x,y,z}, orb, beam, beamCore, spinners:[]}
function mat(color, opts) {
  var o = { color: color }; if (opts) for (var k in opts) o[k] = opts[k];
  return new THREE.MeshLambertMaterial(o);
}
function box(w, h, d, color, x, y, z, ry) {
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z); if (ry) m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true; return m;
}
function cyl(rt, rb, h, seg, color, x, y, z) {
  var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function cone(r, h, seg, color, x, y, z) {
  var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(color));
  m.position.set(x, y, z); m.castShadow = true; return m;
}
function torus(r, tube, color, x, y, z) {
  var m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 36),
    new THREE.MeshPhongMaterial({ color: color, shininess: 70, specular: 0xFFE9A8 }));
  m.position.set(x, y, z); m.castShadow = true; return m;
}
// Wide stone ramp (3.6 m, max 22 deg) with visual steps only: collision is the smooth slope.
function buildRamp(group, lm, dirX, dirZ, topY) {
  // Wide stone ramp (3.6 m) with visual step blocks, smooth slope collision in play.
  var run = 44, rise = Math.max(4, topY - lm.baseY);
  var len = Math.hypot(run, rise), ang = Math.atan2(rise, run);
  var midX = lm.x + dirX * 26, midZ = lm.z + dirZ * 26;
  var slab = box(3.6, 1.4, len, '#EAE4D6', midX, lm.baseY + rise / 2, midZ, Math.atan2(dirX, dirZ));
  slab.rotation.order = 'YXZ'; slab.rotation.x = ang;
  group.add(slab);
  for (var i = 0; i < 16; i++) {
    var t = i / 15, d = 44 - t * 36;
    var step = box(3.6, 0.55, 2.4, i % 2 ? '#D95B38' : '#EAE4D6',
      lm.x + dirX * d, lm.baseY + rise * t + 0.7, lm.z + dirZ * d, Math.atan2(dirX, dirZ));
    group.add(step);
  }
  return run;
}
function addMirrorDial(group, lm, x, y, z) {
  var dial = new THREE.Group(); dial.position.set(x, y, z);
  var post = cyl(0.35, 0.5, 2.2, 8, '#8A5A20', 0, 1.1, 0); dial.add(post);
  var wheel = torus(1.9, 0.28, '#F5B82E', 0, 3.1, 0); dial.add(wheel);
  var mirror = new THREE.Mesh(new THREE.CircleGeometry(1.65, 28),
    new THREE.MeshPhongMaterial({ color: '#FFF3B0', shininess: 120, specular: 0xFFFFFF, side: THREE.DoubleSide, emissive: 0x665511 }));
  mirror.position.set(0, 3.1, 0); dial.add(mirror);
  [-1, 1].forEach(function (s) { dial.add(box(0.3, 3.4, 0.3, '#8A5A20', s * 2.0, 1.7, 0)); });
  dial.name = 'MirrorDial_' + lm.id;
  group.add(dial);
  return { group: dial, wheel: wheel, x: x, y: y + 3.1, z: z };
}
function addBeaconOrb(group, lm, y) {
  var orb = new THREE.Mesh(new THREE.SphereGeometry(2.1, 18, 14),
    new THREE.MeshBasicMaterial({ color: SOLSPAN_CONFIG.palette.beaconIdle }));
  orb.position.set(lm.x, y, lm.z); orb.name = 'IdleBeaconOrb_' + lm.id;
  group.add(orb);
  var halo = new THREE.Mesh(new THREE.SphereGeometry(3.6, 18, 14),
    new THREE.MeshBasicMaterial({ color: SOLSPAN_CONFIG.palette.beaconIdle, transparent: true, opacity: 0.22, depthWrite: false }));
  halo.position.copy(orb.position); group.add(halo);
  return { orb: orb, halo: halo };
}
function beamBetween(a, b, radius, color, opacity) {
  var dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  var geo = new THREE.CylinderGeometry(radius, radius, len, 10, 1, true);
  var mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    color: color, transparent: true, opacity: opacity, depthWrite: false }));
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}
function buildSundialGate(lm) {
  var g = new THREE.Group(), P = SOLSPAN_CONFIG.palette;
  [-11, 11].forEach(function (off) {
    g.add(box(4.5, lm.height * 0.72, 4.5, P.harborStone, lm.x + off, lm.baseY + lm.height * 0.36, lm.z));
    g.add(cone(4.2, 7, 4, P.harborRoof, lm.x + off, lm.baseY + lm.height * 0.72 + 3.5, lm.z));
  });
  var arch = torus(11, 1.5, P.brass, lm.x, lm.baseY + lm.height * 0.72, lm.z); g.add(arch);
  var needle = box(0.7, 17, 0.7, P.brass, lm.x, lm.baseY + lm.height * 0.86, lm.z);
  needle.rotation.z = 0.6; g.add(needle);
  g.add(cyl(9, 11, 2.5, 24, P.harborStone, lm.x, lm.baseY + 1.2, lm.z));
  return g;
}
function buildSkyArch(lm) {
  var g = new THREE.Group(), P = SOLSPAN_CONFIG.palette;
  [-16, 16].forEach(function (off) {
    g.add(box(6, lm.height * 0.8, 7, P.canyonWall, lm.x + off, lm.baseY + lm.height * 0.4, lm.z));
    g.add(box(8, 4, 9, P.canyonTerrace, lm.x + off, lm.baseY + lm.height * 0.8 + 2, lm.z));
  });
  [0, 7].forEach(function (dz) {
    var arch = torus(16, 2.0, P.canyonWall, lm.x, lm.baseY + lm.height * 0.8, lm.z + dz - 3.5);
    g.add(arch);
  });
  g.add(box(38, 2.4, 9, P.canyonTerrace, lm.x, lm.baseY + lm.height * 0.8 + 3.2, lm.z));
  var ring = torus(5.5, 0.7, '#B87333', lm.x, lm.baseY + lm.height - 2, lm.z); g.add(ring);
  return g;
}
function buildAstrolabeSpire(lm) {
  var g = new THREE.Group(), P = SOLSPAN_CONFIG.palette, spinners = [];
  g.add(cyl(13, 16, lm.height * 0.4, 8, '#F7F1DE', lm.x, lm.baseY + lm.height * 0.2, lm.z));
  g.add(cyl(14.5, 15.5, 3.2, 8, '#D95B38', lm.x, lm.baseY + lm.height * 0.4, lm.z));
  g.add(cyl(10, 13, lm.height * 0.42, 8, '#F7F1DE', lm.x, lm.baseY + lm.height * 0.6, lm.z));
  g.add(cyl(17, 21, 4, 8, P.ridgeCliff, lm.x, lm.baseY + 2, lm.z));
  [19, 14.5, 9].forEach(function (r, i) {
    var ring = torus(r, 1.7, P.brass, lm.x, lm.baseY + lm.height * 0.86, lm.z);
    ring.rotation.x = i * 0.7; ring.rotation.y = i * 1.1;
    g.add(ring); spinners.push(ring);
  });
  g.add(cone(3.4, 12, 8, P.brass, lm.x, lm.baseY + lm.height + 2, lm.z));
  g.userData.spinners = spinners;
  return g;
}
function buildAqueductMills(lm) {
  var g = new THREE.Group(), P = SOLSPAN_CONFIG.palette, spinners = [];
  [-24, 24].forEach(function (off) {
    g.add(cyl(6, 9, lm.height * 0.82, 10, P.harborStone, lm.x + off, lm.baseY + lm.height * 0.41, lm.z));
    g.add(cone(8, 9, 10, P.harborRoof, lm.x + off, lm.baseY + lm.height * 0.82 + 4.5, lm.z));
    var wheel = new THREE.Group(); wheel.position.set(lm.x + off, lm.baseY + lm.height * 0.72, lm.z + 8);
    for (var i = 0; i < 4; i++) {
      var sail = box(2.2, 15, 0.25, '#D93A2B', 0, 7.5, 0);
      var holder = new THREE.Group(); holder.rotation.z = i * Math.PI / 2; holder.add(sail); wheel.add(holder);
    }
    g.add(wheel); spinners.push(wheel);
  });
  g.add(box(56, 3, 5, P.harborStone, lm.x, lm.baseY + lm.height * 0.78, lm.z));
  for (var i = -2; i <= 2; i++) g.add(torus(6.5, 1.1, P.harborStone, lm.x + i * 11, lm.baseY + lm.height * 0.62, lm.z));
  g.userData.spinners = spinners;
  return g;
}
function buildSaltLighthouse(lm) {
  var g = new THREE.Group(), P = SOLSPAN_CONFIG.palette;
  var bands = 7;
  for (var i = 0; i < bands; i++) {
    var t = i / bands, r = 9 - t * 4.2, bh = lm.height * 0.86 / bands;
    g.add(cyl(r - 0.5, r, bh, 8, i % 2 ? '#35C8D8' : '#FFF6E0', lm.x, lm.baseY + bh * (i + 0.5), lm.z));
  }
  g.add(cyl(11.5, 11.5, 2.0, 16, P.brass, lm.x, 47, lm.z)); // mirror balcony deck y=48
  var rail = torus(11.3, 0.32, P.brass, lm.x, 49.6, lm.z); rail.rotation.x = Math.PI / 2; g.add(rail);
  addMirrorDial(g, lm, lm.x + 10, 48, lm.z + 3); // balcony dial beside the Surveyor
  g.add(cyl(8.5, 8.5, 2.2, 8, P.brass, lm.x, lm.baseY + lm.height * 0.86 + 1, lm.z));
  g.add(cyl(4.2, 5, 7, 8, '#FFF3B0', lm.x, lm.baseY + lm.height * 0.86 + 5.5, lm.z));
  g.add(cone(6, 8, 8, '#D95B38', lm.x, lm.baseY + lm.height + 1, lm.z));
  for (var s = 0; s < 26; s++) {  // outer spiral stair visual
    var a = s / 26 * Math.PI * 4, rr = 10.5 - s * 0.12;
    g.add(box(3.2, 0.8, 2.0, '#EAE4D6', lm.x + Math.cos(a) * rr, lm.baseY + 2 + s * 1.75, lm.z + Math.sin(a) * rr, -a));
  }
  g.add(cyl(26, 30, 1.2, 28, P.saltPool, lm.x, lm.baseY + 0.4, lm.z));
  return g;
}
function buildMonolithBridge(lm) {
  var g = new THREE.Group(), P = SOLSPAN_CONFIG.palette;
  g.add(box(9, lm.height, 9, P.canyonWall, lm.x, lm.baseY + lm.height / 2, lm.z));
  g.add(box(13, 5, 13, P.canyonTerrace, lm.x, lm.baseY + lm.height + 2, lm.z));
  g.add(cone(8, 10, 4, P.basalt, lm.x, lm.baseY + lm.height + 9, lm.z));
  var deck = box(76, 2.2, 7, '#8A5A3A', lm.x + 30, lm.baseY + lm.height * 0.62, lm.z + 18, 0.45); g.add(deck);
  [-30, 30].forEach(function (off) {
    var cable = beamBetween(
      new THREE.Vector3(lm.x, lm.baseY + lm.height, lm.z),
      new THREE.Vector3(lm.x + 30 + off * Math.cos(0.45), lm.baseY + lm.height * 0.62, lm.z + 18 - off * Math.sin(0.45)),
      0.22, '#3E4454', 0.9);
    cable.material.blending = THREE.NormalBlending; g.add(cable);
  });
  return g;
}
function buildHeliostatCrown(lm) {
  var g = new THREE.Group(), P = SOLSPAN_CONFIG.palette, spinners = [];
  g.add(cyl(34, 46, 10, 12, P.basalt, lm.x, lm.baseY + 5, lm.z));
  for (var i = 0; i < 6; i++) {
    var a = i / 6 * Math.PI * 2;
    var petal = box(9, lm.height * 0.82, 3.2, P.basalt,
      lm.x + Math.cos(a) * 26, lm.baseY + lm.height * 0.42, lm.z + Math.sin(a) * 26, -a);
    petal.rotation.x = Math.sin(a) * 0.32; petal.rotation.z = -Math.cos(a) * 0.32;
    g.add(petal);
    g.add(box(9.6, 3, 3.8, P.brass, lm.x + Math.cos(a) * 20, lm.baseY + lm.height * 0.8, lm.z + Math.sin(a) * 20, -a));
  }
  var prism = new THREE.Mesh(new THREE.OctahedronGeometry(20),
    new THREE.MeshPhongMaterial({ color: '#FFD859', emissive: 0x997711, shininess: 120, specular: 0xFFFFFF, flatShading: true }));
  prism.position.set(lm.x, lm.baseY + lm.height * 0.78, lm.z);
  prism.scale.y = 1.7; prism.name = 'SolarPrism';
  g.add(prism); spinners.push(prism);
  var ring = torus(30, 1.2, P.brass, lm.x, lm.baseY + lm.height * 0.55, lm.z);
  ring.rotation.x = Math.PI / 2.4; g.add(ring); spinners.push(ring);
  g.userData.spinners = spinners;
  g.userData.prism = prism;
  return g;
}
var LANDMARK_BUILDERS = { sundial: buildSundialGate, skyarch: buildSkyArch, astrolabe: buildAstrolabeSpire,
  mills: buildAqueductMills, lighthouse: buildSaltLighthouse, monolith: buildMonolithBridge, crown: buildHeliostatCrown };
function buildAllLandmarks(scene) {
  var group = new THREE.Group(); group.name = 'SevenLandmarks';
  LANDMARKS.forEach(function (lm) {
    var g = LANDMARK_BUILDERS[lm.kind](lm);
    g.name = lm.name;
    var dial = null, orb = null;
    if (lm.beacon > 0) {
      var topY = lm.baseY + lm.height * 0.86;
      dial = addMirrorDial(g, lm, lm.x + 13, lm.baseY + 2, lm.z + 13);
      orb = addBeaconOrb(g, lm, lm.baseY + lm.height + 6);
      var rd = { lighthouse: [-0.85, 0.45], astrolabe: [0.25, -1], sundial: [0.7, 0.7],
        skyarch: [0.7, 0.7], mills: [-0.7, 0.7], monolith: [0.85, 0.4] }[lm.id] || [0.7, 0.7];
      buildRamp(g, lm, rd[0], rd[1], topY);
    }
    landmarkObjects[lm.id] = { group: g, dial: dial, orb: orb ? orb.orb : null, halo: orb ? orb.halo : null,
      beam: null, beamCore: null, preview: null, spinners: g.userData.spinners || [], prism: g.userData.prism || null };
    group.add(g);
  });
  scene.add(group);
  return group;
}
function crownPoint() { return new THREE.Vector3(SOLSPAN_CONFIG.crown.x, SOLSPAN_CONFIG.crown.baseY + SOLSPAN_CONFIG.crown.height * 0.78, SOLSPAN_CONFIG.crown.z); }
function lockBeaconBeam(scene, lm) {
  var obj = landmarkObjects[lm.id];
  if (obj.beam) return obj.beam;
  var from = new THREE.Vector3(lm.x, lm.baseY + lm.height + 6, lm.z);
  obj.beamGlow = beamBetween(from, crownPoint(), 3.6, '#FFD859', 0.52); scene.add(obj.beamGlow);
  obj.beam = beamBetween(from, crownPoint(), 1.4, SOLSPAN_CONFIG.palette.beam, 0.98);
  obj.beam.name = 'GoldenSkyBeam_' + lm.id;
  obj.beamCore = beamBetween(from, crownPoint(), 0.7, SOLSPAN_CONFIG.palette.beamCore, 0.95);
  scene.add(obj.beam); scene.add(obj.beamCore);
  if (obj.orb) { obj.orb.material.color.set('#FFD859'); obj.halo.material.color.set('#FFD859'); }
  return obj.beam;
}
function aimMirrorBeam(scene, lm, angleDeg) {
  var obj = landmarkObjects[lm.id];
  if (obj.preview) { scene.remove(obj.preview); obj.preview.geometry.dispose(); }
  var from = new THREE.Vector3(obj.dial.x, obj.dial.y, obj.dial.z);
  var rad = angleDeg * Math.PI / 180;
  var to = new THREE.Vector3(from.x + Math.sin(rad) * 700, from.y + 90, from.z - Math.cos(rad) * 700);
  obj.preview = beamBetween(from, to, 0.8, '#FFF3B0', 0.65);
  obj.preview.name = 'MirrorAimPreview_' + lm.id;
  scene.add(obj.preview);
  if (obj.dial.wheel) obj.dial.wheel.rotation.y = rad;
  return obj.preview;
}
function clearAimPreview(scene, lm) {
  var obj = landmarkObjects[lm.id];
  if (obj && obj.preview) { scene.remove(obj.preview); obj.preview = null; }
}
function igniteSolsticeCrown(scene) {
  var pillar = beamBetween(crownPoint(), new THREE.Vector3(0, 900, -220), 7, '#FFD859', 0.55);
  pillar.name = 'SolsticeIgnitionPillar'; scene.add(pillar);
  var core = beamBetween(crownPoint(), new THREE.Vector3(0, 900, -220), 2.6, '#FFFCE6', 0.95);
  scene.add(core);
  return pillar;
}
function updateLandmarkAnimations(time, litIds) {
  LANDMARKS.forEach(function (lm) {
    var obj = landmarkObjects[lm.id]; if (!obj) return;
    obj.spinners.forEach(function (s, i) { s.rotation.y += 0.0016 * (i + 1); s.rotation.x += 0.0007 * i; });
    if (obj.orb) {
      var lit = litIds && litIds.indexOf(lm.id) >= 0;
      var pulse = lit ? 1 : 1 + Math.sin(time * 3.2 + lm.beacon) * 0.22;
      obj.orb.scale.setScalar(pulse);
      obj.halo.scale.setScalar(pulse * (1 + Math.sin(time * 2.1) * 0.12));
    }
    if (obj.beam) obj.beam.material.opacity = 0.9 + Math.sin(time * 2.4) * 0.08;
  });
}
window.SOLSPAN.landmarkObjects = landmarkObjects;
window.SOLSPAN.buildAllLandmarks = buildAllLandmarks;
window.SOLSPAN.updateLandmarkAnimations = updateLandmarkAnimations;
window.SOLSPAN.aimMirrorBeam = aimMirrorBeam;
window.SOLSPAN.lockBeaconBeam = lockBeaconBeam;
window.SOLSPAN.clearAimPreview = clearAimPreview;
window.SOLSPAN.igniteSolsticeCrown = igniteSolsticeCrown;
window.SOLSPAN.crownPoint = crownPoint;
