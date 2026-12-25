var skyVfxState = { clouds: null, sun: null, halos: [], beams: [], dust: [], dustIndex: 0, thermals: [] };
function skySeeded(seed) {
  var s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function mergeColoredGeometries(parts) {
  var pos = [], nor = [], col = [];
  parts.forEach(function (p) {
    var g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    var m = new THREE.Matrix4().compose(
      new THREE.Vector3(p.x || 0, p.y || 0, p.z || 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx || 0, p.ry || 0, p.rz || 0)),
      new THREE.Vector3(p.sx == null ? 1 : p.sx, p.sy == null ? 1 : p.sy, p.sz == null ? 1 : p.sz));
    g.applyMatrix4(m);
    var pa = g.attributes.position, na = g.attributes.normal, c = new THREE.Color(p.color);
    for (var i = 0; i < pa.count; i++) {
      pos.push(pa.getX(i), pa.getY(i), pa.getZ(i));
      nor.push(na.getX(i), na.getY(i), na.getZ(i));
      col.push(c.r, c.g, c.b);
    }
  });
  var out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
function buildCloudLayer(scene) {
  var rnd = skySeeded(90210), parts = [];
  for (var i = 0; i < 16; i++) {
    var ang = i / 16 * Math.PI * 2 + rnd() * 0.35;
    var rad = 500 + rnd() * 800;
    var cx = Math.cos(ang) * rad, cz = Math.sin(ang) * rad;
    var cy = 230 + rnd() * 80;
    var puffs = 3 + Math.floor(rnd() * 3);
    for (var j = 0; j < puffs; j++) {
      var pr = 15 + rnd() * 19;
      parts.push({
        geo: new THREE.IcosahedronGeometry(pr, 1),
        color: j === puffs - 1 ? '#CBE7F5' : '#FFFDF5',
        x: cx + (j - (puffs - 1) / 2) * pr * 1.15, y: cy + (rnd() - 0.5) * 12,
        z: cz + (rnd() - 0.5) * 36, ry: rnd() * Math.PI, sy: 0.55
      });
    }
  }
  var mesh = new THREE.Mesh(mergeColoredGeometries(parts),
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.96 }));
  mesh.name = 'StylizedCloudLayer16';
  scene.add(mesh);
  skyVfxState.clouds = mesh;
  return mesh;
}
function buildSunDisc(scene) {
  var az = -38 * Math.PI / 180, el = 24 * Math.PI / 180, dist = 2100;
  var dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  var group = new THREE.Group(); group.name = 'SunDisc';
  group.position.copy(dir).multiplyScalar(dist);
  group.lookAt(0, 0, 0);
  var disc = new THREE.Mesh(new THREE.CircleGeometry(36, 36),
    new THREE.MeshBasicMaterial({ color: '#FFFBE0', fog: false, depthWrite: false }));
  disc.name = 'SunDisc36m'; group.add(disc);
  [[75, 0.38], [140, 0.15]].forEach(function (h) {
    var halo = new THREE.Mesh(new THREE.CircleGeometry(h[0], 36),
      new THREE.MeshBasicMaterial({ color: '#FFE9A8', transparent: true, opacity: h[1],
        blending: THREE.AdditiveBlending, fog: false, depthWrite: false }));
    halo.position.z = -2; group.add(halo); skyVfxState.halos.push(halo);
  });
  scene.add(group);
  skyVfxState.sun = group;
  return group;
}
function buildStylizedSkyDome(scene) {
  var dome = window.SOLSPAN.buildSkyDome(scene);
  buildCloudLayer(scene);
  buildSunDisc(scene);
  return dome;
}
function beamCylinder(a, b, r0, r1, color, opacity, blending) {
  var dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  var mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity,
      blending: blending, depthWrite: false, fog: false }));
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.userData.baseOpacity = opacity;
  return mesh;
}
function createVolumetricSunbeam(a, b, flareScale) {
  var group = new THREE.Group(); group.name = 'Sunbeam';
  group.add(beamCylinder(a, b, 1.0, 2.4, '#FFF3B8', 0.95, THREE.NormalBlending));
  group.add(beamCylinder(a, b, 2.2, 5.2, '#FFA818', 0.65, THREE.NormalBlending));
  group.add(beamCylinder(a, b, 3.8, 8.8, '#FF8814', 0.20, THREE.AdditiveBlending));
  [[a, 5.5, 11.0], [b, 13.0, 23.0]].forEach(function (f) {
    [[f[1], '#FFF2AE', 0.85, THREE.NormalBlending], [f[2], '#FFA420', 0.26, THREE.AdditiveBlending]]
    .forEach(function (L) {
      var flare = new THREE.Mesh(new THREE.SphereGeometry(L[0] * (flareScale || 1), 18, 14),
        new THREE.MeshBasicMaterial({ color: L[1], transparent: true, opacity: L[2],
          blending: L[3], depthWrite: false, fog: false }));
      flare.position.copy(f[0]); flare.userData.baseOpacity = L[2];
      flare.name = 'Flare'; group.add(flare);
    });
  });
  skyVfxState.beams.push(group);
  return group;
}
function updateSunbeamPulse(time) {
  var pulse = 0.92 + Math.sin(time * 2.4) * 0.08;
  skyVfxState.beams.forEach(function (g) {
    if (!g.parent) return;
    g.children.forEach(function (m) {
      if (m.userData.baseOpacity != null) m.material.opacity = m.userData.baseOpacity * pulse;
    });
  });
  if (skyVfxState.clouds) skyVfxState.clouds.rotation.y = time * 0.0016;
  skyVfxState.thermals.forEach(function (m, i) { m.material.opacity = 0.68 + Math.sin(time * 3 + i) * 0.18; });
  skyVfxState.dust.forEach(function (p) {
    if (p.life > 0) {
      p.life -= 0.022;
      p.mesh.position.y += 0.05; p.mesh.scale.multiplyScalar(1.035);
      p.mesh.material.opacity = Math.max(0, p.life * 0.16);
      if (p.life <= 0) p.mesh.visible = false;
    }
  });
}
function updateSkyLighting(dusk) {
  if (skyVfxState.sun) {
    var az = (-38 - dusk * 26) * Math.PI / 180, el = (24 - dusk * 17) * Math.PI / 180;
    skyVfxState.sun.position.set(
      Math.sin(az) * Math.cos(el) * 2100, Math.sin(el) * 2100, -Math.cos(az) * Math.cos(el) * 2100);
    skyVfxState.sun.lookAt(0, 0, 0);
  }
  if (skyVfxState.clouds) {
    skyVfxState.clouds.material.color.set('#FFFFFF').lerp(new THREE.Color('#F7B98A'), dusk * 0.75);
  }
  skyVfxState.halos.forEach(function (h, i) { h.material.opacity = (i ? 0.15 : 0.38) * (1 + dusk * 0.7); });
}
function spawnDustBurst(scene, x, y, z) {
  for (var i = 0; i < 2; i++) {
    var puff = skyVfxState.dust[skyVfxState.dustIndex++ % 24];
    if (!puff) {
      puff = { mesh: new THREE.Mesh(new THREE.SphereGeometry(0.65, 9, 7),
        new THREE.MeshBasicMaterial({ color: '#E8C996', transparent: true, opacity: 0.16, depthWrite: false })),
        life: 0 };
      skyVfxState.dust.push(puff); scene.add(puff.mesh);
    }
    puff.life = 1; puff.mesh.visible = true;
    puff.mesh.position.set(x + (i ? 1.05 : -1.05), y, z);
    puff.mesh.scale.setScalar(1);
    puff.mesh.material.opacity = 0.16;
  }
  return 2;
}
window.SOLSPAN.mergeColoredGeometries = mergeColoredGeometries;
window.SOLSPAN.buildStylizedSkyDome = buildStylizedSkyDome;
window.SOLSPAN.buildCloudLayer = buildCloudLayer;
window.SOLSPAN.createVolumetricSunbeam = createVolumetricSunbeam;
window.SOLSPAN.updateSkyLighting = updateSkyLighting;
window.SOLSPAN.spawnDustBurst = spawnDustBurst;
window.SOLSPAN.updateSunbeamPulse = updateSunbeamPulse;

function buildBeamThermals(scene, lm) {
  var parts = [];
  [0.28, 0.52, 0.76].forEach(function (u, i) {
    var x = lm.x + (SOLSPAN_CONFIG.crown.x - lm.x) * u;
    var z = lm.z + (SOLSPAN_CONFIG.crown.z - lm.z) * u;
    parts.push({ geo: new THREE.TorusGeometry(7.5 - i, 0.38, 8, 28), color: i === 1 ? '#FFF3B8' : '#FFB82E',
      x: x, y: window.SOLSPAN.heightAt(x, z) + 20 + i * 9, z: z, rx: Math.PI / 2.25 });
  });
  var mesh = new THREE.Mesh(mergeColoredGeometries(parts), new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending, depthWrite: false }));
  mesh.name = 'BeamThermalRings_' + lm.id;
  scene.add(mesh); skyVfxState.thermals.push(mesh); return mesh;
}
function buildLaunchPads(scene) {
  var parts = [];
  ['harbor', 'arch', 'astrolabe'].forEach(function (id) {
    var lm = landmarkById(id), x = lm.x + 24, z = lm.z + 20, y = window.SOLSPAN.heightAt(x, z);
    parts.push({ geo: new THREE.CylinderGeometry(5.2, 5.8, 0.7, 18), color: '#24365E', x: x, y: y + 0.35, z: z });
    parts.push({ geo: new THREE.TorusGeometry(3.9, 0.28, 6, 24), color: '#FFD24D', x: x, y: y + 0.78, z: z, rx: Math.PI / 2 });
  });
  var mesh = new THREE.Mesh(mergeColoredGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.name = 'SolarGliderLaunchPads3'; mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh); return mesh;
}
window.SOLSPAN.buildBeamThermals = buildBeamThermals;
window.SOLSPAN.buildLaunchPads = buildLaunchPads;
