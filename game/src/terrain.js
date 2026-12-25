var S = window.SOLSPAN;
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function smoothstep(a, b, v) { var t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }
function hashNoise(x, z) {
  return Math.sin(x * 0.011 + Math.sin(z * 0.013) * 2.1) * 0.55 +
         Math.sin(z * 0.017 + Math.sin(x * 0.009) * 1.7) * 0.3 +
         Math.sin((x + z) * 0.004) * 0.45;
}
function boxWeight(x, z, x0, x1, z0, z1, feather) {
  return smoothstep(x0 - feather, x0 + feather, x) * (1 - smoothstep(x1 - feather, x1 + feather, x)) *
         smoothstep(z0 - feather, z0 + feather, z) * (1 - smoothstep(z1 - feather, z1 + feather, z));
}
var SHADOW_LINE = [[-560, 420], [-625, 300], [-655, 170], [-690, 60], [-720, -40]];
function distToShadowLine(x, z) {
  var best = 1e9;
  for (var i = 0; i < SHADOW_LINE.length - 1; i++) {
    var a = SHADOW_LINE[i], b = SHADOW_LINE[i + 1];
    var dx = b[0] - a[0], dz = b[1] - a[1], len2 = dx * dx + dz * dz;
    var t = clamp01(((x - a[0]) * dx + (z - a[1]) * dz) / len2);
    best = Math.min(best, Math.hypot(x - (a[0] + dx * t), z - (a[1] + dz * t)));
  }
  return best;
}
function inShadow(x, z) {
  return x > -790 && x < -520 && z > -90 && z < 460 && distToShadowLine(x, z) < 52;
}
function biomeAt(x, z) {
  var dc = Math.hypot(x - 0, z - (-220));
  if (dc < 300) return BIOMES[4];
  if (x >= -940 && x <= -140 && z >= -960 && z <= -280) return BIOMES[2];
  if (x >= -1020 && x <= -240 && z >= -340 && z <= 520) return BIOMES[1];
  if (x >= 220 && x <= 1000 && z >= -820 && z <= 440) return BIOMES[3];
  return BIOMES[0];
}
function baseHeight(x, z) {
  var r = Math.hypot(x, z);
  var th = Math.atan2(z, x);
  var coastR = 960 + 115 * Math.sin(3 * th - 0.4) + 75 * Math.cos(5 * th + 0.8) + 45 * Math.sin(2 * th + 1.2);
  var coast = 1 - smoothstep(coastR - 90, coastR + 90, r);
  var lagoon = Math.exp(-(Math.pow(x + 760, 2) + Math.pow(z + 760, 2)) / (2 * 190 * 190));
  var bay = Math.exp(-(Math.pow(x - 60, 2) + Math.pow(z - 1010, 2)) / (2 * 240 * 240));
  coast = clamp01(coast - lagoon * 0.55 - bay * 0.4);
  var hills = 26 + hashNoise(x, z) * 13;
  var ridgeW = boxWeight(x, z, 220, 1000, -820, 440, 160);
  hills += ridgeW * (34 + hashNoise(x * 1.4, z * 1.4) * 16);
  var canyonW = boxWeight(x, z, -1020, -240, -340, 520, 150);
  hills += canyonW * (30 + Math.abs(hashNoise(x * 0.8, z * 0.8)) * 26);
  var h = hills * coast - (1 - coast) * 16;
  var saltW = boxWeight(x, z, -940, -140, -960, -280, 130);
  h = lerp(h, 4.5 + hashNoise(x * 2, z * 2) * 1.6, saltW * 0.92);
  var harborW = boxWeight(x, z, -420, 480, 320, 980, 150);
  h = lerp(h, 15 + hashNoise(x, z) * 6 + Math.max(0, 700 - z) * 0.012, harborW * 0.75);
  var spawnD = Math.hypot(x - 0, z - 910);
  h = lerp(h, 12, (1 - smoothstep(40, 190, spawnD)) * 0.9);
  var bayD = Math.pow((x - 250) / 340, 2) + Math.pow((z - 560) / 250, 2);
  bayD *= 1 + hashNoise(x * 6, z * 6) * 0.45;
  if (bayD < 1.6) {
    var rd = 1e9, seg = [[170, 660, 345, 615], [345, 615, 520, 340]];
    for (var si = 0; si < 2; si++) { var e = seg[si], dx = e[2] - e[0], dz = e[3] - e[1];
      var t = clamp01(((x - e[0]) * dx + (z - e[1]) * dz) / (dx * dx + dz * dz));
      rd = Math.min(rd, Math.hypot(x - e[0] - dx * t, z - e[1] - dz * t)); }
    var pd = Math.min(Math.hypot(x - 475, z - 640), Math.hypot(x - 430, z - 560),
      Math.hypot(x - 400, z - 520), Math.hypot(x - 210, z - 700));
    h = lerp(h, -6, (1 - smoothstep(0.5, 1.5, bayD)) * 0.96 * smoothstep(9, 30, rd) *
      smoothstep(10, 30, pd)); }
  var sd = distToShadowLine(x, z);
  if (canyonW > 0.05 && z > -120 && z < 500) {
    var wall = 62 * Math.exp(-Math.pow((sd - 105) / 62, 2));
    h += wall * canyonW;
    h = lerp(h, 6, (1 - smoothstep(26, 58, sd)) * canyonW);
  }
  var dc = Math.hypot(x, z + 220);
  var cone = 145 * Math.exp(-Math.pow(dc / 235, 2)) + 30 * Math.exp(-Math.pow(dc / 430, 2));
  var terraced = Math.round(cone / 14) * 14;
  h = Math.max(h, lerp(cone, terraced, 0.35) * (1 - smoothstep(430, 620, dc)) + h * smoothstep(430, 620, dc));
  if (dc < 70) h = lerp(h, 145, 1 - smoothstep(24, 70, dc));
  for (var i = 0; i < LANDMARKS.length; i++) {
    var lm = LANDMARKS[i]; if (lm.id === 'crown') continue;
    var dd = Math.hypot(x - lm.x, z - lm.z);
    if (dd < 110) h = lerp(h, lm.baseY, (1 - smoothstep(38, 110, dd)) * 0.92);
  }
  return h;
}
function heightAt(x, z) {
  var h = baseHeight(x, z);
  if (S.roadSegments && S.roadSegments.length) {
    var n = S.nearestRoadInfo(x, z);
    if (n.dist < 26) {
      var w = 1 - smoothstep(10, 22, n.dist);
      h = lerp(h, n.h, w * w * 0.96);
    }
  }
  return h;
}
function normalAt(x, z) {
  var e = 2.5, hl = heightAt(x - e, z), hr = heightAt(x + e, z), hd = heightAt(x, z - e), hu = heightAt(x, z + e);
  var nx = hl - hr, nz = hd - hu, ny = 2 * e, len = Math.hypot(nx, ny, nz) || 1;
  return { x: nx / len, y: ny / len, z: nz / len };
}
function terrainColor(x, z, h) {
  var P = SOLSPAN_CONFIG.palette, c;
  var bx = x + hashNoise(x * 0.6, z * 0.6) * 75, bz = z + hashNoise(z * 0.6, x * 0.6) * 75;
  var b = biomeAt(bx, bz);
  if (h < -0.4) c = new THREE.Color(P.sea).lerp(new THREE.Color('#0A6E8C'), clamp01(-h / 14));
  else if (h <= 1.2 + hashNoise(x * 2.2, z * 2.2) * 2.4) c = new THREE.Color(P.foam);
  else if (h <= 3.4) c = new THREE.Color('#E8D9A8');
  else if (inShadow(x, z) && h < 16) c = new THREE.Color(P.canyonShadow);
  else if (b.id === 'salt') {
    var lakes = [[-760, -650, 70, 32.5], [-430, -760, 55, 25], [-320, -430, 45, 21]];
    var pool = lakes.some(function (L) {
      return Math.pow((x - L[0]) / L[2], 2) + Math.pow((z - L[1]) / L[3], 2) < 1;
    });
    c = new THREE.Color(pool ? P.saltPool : P.salt)
      .lerp(new THREE.Color('#AFCFD8'), pool ? 0 : clamp01((h - 6) / 8) * 0.55);
  } else if (b.id === 'canyon') c = new THREE.Color(h > 55 ? P.canyonTerrace : P.canyonWall);
  else if (b.id === 'ridge') c = new THREE.Color(h > 82 ? '#B8A888' : '#2F7A38');
  else if (b.id === 'caldera') c = new THREE.Color(Math.floor(h / 16) % 2 === 0 ? '#3E4454' : '#252B38').lerp(new THREE.Color(P.brass), h > 122 ? 0.3 : 0.06);
  else c = new THREE.Color(h > 30 ? '#C9A961' : '#BFA15E').lerp(new THREE.Color('#3E7D32'), 0.58 + clamp01((h - 8) / 40) * 0.3);
  var shade = (0.8 + clamp01(h / 150) * 0.16 + hashNoise(x * 3, z * 3) * 0.035) * (b.id === 'salt' ? 0.66 : 1);
  return [Math.min(1, c.r * shade), Math.min(1, c.g * shade), Math.min(1, c.b * shade)];
}
function canvasTex(size, draw, rx, ry) {
  var cv = document.createElement('canvas'); cv.width = cv.height = size;
  draw(cv.getContext('2d'), size);
  var t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function grainTex() {
  return canvasTex(256, function (c, n) {
    c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, n, n);
    for (var i = 0; i < 5200; i++) {
      var x = (i * 73) % n, y = (i * 149) % n;
      c.fillStyle = i % 3 ? 'rgba(90,70,45,0.10)' : 'rgba(255,255,255,0.16)';
      c.fillRect(x, y, 2, 2);
    }
    c.strokeStyle = 'rgba(80,60,40,0.12)'; c.lineWidth = 1;
    for (var k = -n; k < n * 2; k += 32) {
      c.beginPath(); c.moveTo(k, 0);
      c.bezierCurveTo(k + 28, 70, k - 24, 170, k + 12, n); c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,0.20)';
    for (var hx = 0; hx <= n; hx += 32) for (var hy = 0; hy <= n; hy += 28) {
      c.beginPath();
      for (var a = 0; a < 6; a++) {
        var px = hx + ((hy / 28) % 2) * 16 + Math.cos(a * Math.PI / 3) * 15;
        var py = hy + Math.sin(a * Math.PI / 3) * 13;
        if (a) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.closePath(); c.stroke();
    }
  }, 24, 24);
}
function waterTex() {
  return canvasTex(256, function (c, n) {
    var g = c.createLinearGradient(0, 0, n, n);
    g.addColorStop(0, '#1B7EA8'); g.addColorStop(0.55, '#2498B8'); g.addColorStop(1, '#38B5C8');
    c.fillStyle = g; c.fillRect(0, 0, n, n);
    for (var i = 0; i < 90; i++) {
      var y = (i * 37) % n, x = (i * 91) % n, w = 24 + (i % 5) * 13;
      c.strokeStyle = i % 4 ? 'rgba(220,250,255,0.20)' : 'rgba(255,255,255,0.34)';
      c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke();
    }
  }, 36, 36);
}
S.canvasTex = canvasTex;
function buildTerrainMesh(scene) {
  var seg = 216, size = SOLSPAN_CONFIG.worldSize;
  var geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  var pos = geo.attributes.position, colors = new Float32Array(pos.count * 3);
  for (var i = 0; i < pos.count; i++) {
    var x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z);
    pos.setY(i, h);
    var c = terrainColor(x, z, h);
    colors[i * 3] = c[0]; colors[i * 3 + 1] = c[1]; colors[i * 3 + 2] = c[2];
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  var mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: false, map: grainTex() }));
  mesh.name = 'SolspanIslandTerrain2400m'; mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
function buildOceanMesh(scene) {
  var geo = new THREE.PlaneGeometry(5200, 5200, 1, 1);
  geo.rotateX(-Math.PI / 2);
  var mesh = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({
    map: waterTex(), shininess: 90, specular: 0x99E6FF, transparent: true, opacity: 0.96 }));
  mesh.position.y = 0; mesh.name = 'Sea';
  scene.add(mesh);
  return mesh;
}
function buildSkyDome(scene) {
  var geo = new THREE.SphereGeometry(3400, 24, 14);
  var mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      zenith: { value: new THREE.Color(SOLSPAN_CONFIG.palette.skyZenith) },
      horizon: { value: new THREE.Color(SOLSPAN_CONFIG.palette.skyHorizon) },
      warm: { value: new THREE.Color(SOLSPAN_CONFIG.palette.fogWarm) }
    },
    vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 zenith; uniform vec3 horizon; uniform vec3 warm; varying vec3 vP;' +
      'void main(){ float h=normalize(vP).y; vec3 c=mix(warm,horizon,smoothstep(-0.02,0.16,h));' +
      'c=mix(c,zenith,smoothstep(0.45,1.0,h)); gl_FragColor=vec4(c,1.0); }'
  });
  var mesh = new THREE.Mesh(geo, mat); mesh.name = 'SkyDome';
  scene.add(mesh);
  return mesh;
}
S.baseHeight = baseHeight;
S.heightAt = heightAt;
S.normalAt = normalAt;
S.biomeAt = biomeAt;
S.inShadow = inShadow;
S.buildTerrainMesh = buildTerrainMesh;
S.buildOceanMesh = buildOceanMesh;
S.buildSkyDome = buildSkyDome;
S.terrainColor = terrainColor;