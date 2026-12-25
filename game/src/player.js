var S = window.SOLSPAN;
function part(geo, color, x, y, z) {
  var m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: color }));
  m.position.set(x, y, z); m.castShadow = true; return m;
}
function createPlayerRig() {
  var P = SOLSPAN_CONFIG.palette;
  var rig = new THREE.Group(); rig.name = 'Surveyor';
  var robe = part(new THREE.CylinderGeometry(0.28, 0.45, 1.15, 12), P.robe, 0, 0.95, 0); rig.add(robe);
  var chest = part(new THREE.BoxGeometry(0.72, 0.5, 0.42), P.robeWhite, 0, 1.42, 0); rig.add(chest);
  var head = part(new THREE.SphereGeometry(0.31, 16, 12), '#F2C49B', 0, 1.86, 0); rig.add(head);
  var hatPts = [[0.01,0.16],[0.34,0.15],[0.58,0.07],[0.78,-0.03],[0.86,-0.10]].map(function(q){return new THREE.Vector2(q[0],q[1]);});
  var hatBrim = part(new THREE.LatheGeometry(hatPts, 20), P.sunHat, 0, 2.04, 0); rig.add(hatBrim);
  var hatTop = part(new THREE.CylinderGeometry(0.34, 0.4, 0.3, 14), P.sunHat, 0, 2.2, 0); rig.add(hatTop);
  var pack = part(new THREE.BoxGeometry(0.55, 0.75, 0.3), '#B87333', 0, 1.35, 0.36); rig.add(pack);
  var packLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 9), new THREE.MeshBasicMaterial({ color: '#FFD859' }));
  packLamp.position.set(0, 1.52, 0.56); rig.add(packLamp);
  var antenna = part(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), '#3E4454', 0.28, 2.15, 0.36); rig.add(antenna);
  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#38E8FF' }));
  lamp.position.set(0.28, 2.74, 0.36); rig.add(lamp);
  var scarf = part(new THREE.BoxGeometry(0.3, 0.09, 1.35), '#FFD859', 0, 1.68, 0.78); rig.add(scarf);
  var legs = [], arms = [];
  [-0.2, 0.2].forEach(function (off) {
    var leg = part(new THREE.CylinderGeometry(0.13, 0.16, 0.85, 7), '#24365E', off, 0.42, 0);
    leg.geometry.translate(0, -0.3, 0); leg.position.y = 0.72; rig.add(leg); legs.push(leg);
    var arm = part(new THREE.CylinderGeometry(0.1, 0.12, 0.78, 7), P.robe, off * 2.4, 1.32, 0);
    arm.geometry.translate(0, -0.28, 0); arm.position.y = 1.58; rig.add(arm); arms.push(arm);
  });
  var staff = part(new THREE.CylinderGeometry(0.035, 0.035, 1.9, 5), '#8A5A20', 0.58, 1.15, -0.1);
  staff.rotation.x = 0.25; rig.add(staff);
  var staffTip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFD859' }));
  staffTip.position.set(0.58, 2.05, -0.34); rig.add(staffTip);
  var glider = new THREE.Group(); glider.name = 'SolarGliderWings';
  [-1, 1].forEach(function (sg) {
    var wing = part(new THREE.BoxGeometry(2.35, 0.07, 0.95), sg < 0 ? '#FFD24D' : '#E86A2B', sg * 1.28, 0, 0.12);
    wing.rotation.z = sg * 0.10; wing.rotation.y = -sg * 0.16; glider.add(wing);
  });
  glider.position.set(0, 1.72, 0.34); glider.visible = false; rig.add(glider);
  var thermalRing = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.14, 8, 32),
    new THREE.MeshBasicMaterial({ color: '#FFD24D', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
  thermalRing.rotation.x = Math.PI / 2.3; thermalRing.position.y = 1.1;
  thermalRing.visible = false; rig.add(thermalRing);
  rig.userData = { legs: legs, arms: arms, scarf: scarf, lamp: lamp, robe: robe, glider: glider, thermalRing: thermalRing };
  return rig;
}
function solarTex() {
  return S.canvasTex(128, function (c, n) {
    c.fillStyle = '#164E8C'; c.fillRect(0, 0, n, n);
    for (var x = 0; x <= n; x += 16) { c.fillStyle = '#FFD24D'; c.fillRect(x, 0, 2, n); }
    for (var y = 0; y <= n; y += 16) { c.fillStyle = '#7CD4EC'; c.fillRect(0, y, n, 2); }
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, 0, n, 26);
  }, 1, 1);
}
function createSolarBuggy() {
  var P = SOLSPAN_CONFIG.palette;
  var buggy = new THREE.Group(); buggy.name = 'SOL4SolarSailBuggy';
  var body = new THREE.Group(); body.name = 'BuggyBody'; body.position.y = 0.12; buggy.add(body);
  body.add(part(new THREE.BoxGeometry(2.2, 0.55, 3.8), P.buggy, 0, 0.72, 0));
  body.add(part(new THREE.BoxGeometry(2.0, 0.5, 1.15), P.buggyCream, 0, 1.05, -1.25));
  [-1.02, 1.02].forEach(function (off) {
    body.add(part(new THREE.BoxGeometry(0.18, 0.58, 2.2), P.buggyCream, off, 1.02, 0.35));
  });
  body.add(part(new THREE.BoxGeometry(1.15, 0.85, 0.28), '#24365E', 0, 1.28, 1.05));
  body.add(part(new THREE.BoxGeometry(1.15, 0.22, 0.95), '#24365E', 0, 0.98, 0.62));
  var wheel2 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 20),
    new THREE.MeshLambertMaterial({ color: '#3E4454' }));
  wheel2.position.set(0, 1.42, -0.28); wheel2.rotation.x = -0.5; body.add(wheel2);
  var sail = new THREE.Group(); sail.position.set(0, 1.72, 1.98); sail.rotation.x = -0.3; body.add(sail);
  [-0.82, 0.82].forEach(function (off) {
    var panel = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 1.05),
      new THREE.MeshLambertMaterial({ map: solarTex() }));
    panel.position.set(off, 0, 0); panel.castShadow = true; sail.add(panel);
    sail.add(part(new THREE.BoxGeometry(1.13, 0.05, 0.09), '#FFD24D', off, 0.03, -0.52));
    sail.add(part(new THREE.BoxGeometry(1.13, 0.05, 0.09), '#FFD24D', off, 0.03, 0.52));
    sail.add(part(new THREE.BoxGeometry(0.07, 0.1, 1.02), '#7CD4EC', off, 0.02, 0));
  });
  var sailTrim = part(new THREE.BoxGeometry(2.42, 0.1, 0.16), P.brass, 0, 1.88, 1.52);
  sailTrim.rotation.x = -0.3; body.add(sailTrim);
  var leds = [];
  for (var i = 0; i < 8; i++) {
    var led = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.06),
      new THREE.MeshBasicMaterial({ color: P.batteryLed }));
    led.position.set(-0.84 + i * 0.24, 0.82, 1.94); body.add(led); leds.push(led);
  }
  var flagPole = part(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 5), '#3E4454', 0.95, 1.9, 1.8); body.add(flagPole);
  var flag = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5),
    new THREE.MeshBasicMaterial({ color: '#D93A2B', side: THREE.DoubleSide }));
  flag.position.set(1.45, 2.55, 1.8); body.add(flag);
  var wheels = [];
  [[-1.05, -1.32, true], [1.05, -1.32, true], [-1.05, 1.32, false], [1.05, 1.32, false]].forEach(function (w) {
    var holder = new THREE.Group(); holder.position.set(w[0], 0.52, w[1]);
    var tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.54, 20),
      new THREE.MeshLambertMaterial({ color: '#1C1F26' }));
    tyre.rotation.z = Math.PI / 2; tyre.castShadow = true; holder.add(tyre);
    var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.58, 14),
      new THREE.MeshLambertMaterial({ color: '#F5B82E' }));
    hub.rotation.z = Math.PI / 2; holder.add(hub);
    buggy.add(holder);
    wheels.push({ holder: holder, tyre: tyre, front: w[2] });
  });
  [-1.05, 1.05].forEach(function (fx) {
    [-1.32, 1.32].forEach(function (fz) {
      var fender = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.13, 8, 18, Math.PI),
        new THREE.MeshLambertMaterial({ color: P.buggyCream }));
      fender.position.set(fx, 0.56, fz); fender.rotation.y = Math.PI / 2;
      fender.castShadow = true; body.add(fender);
    });
  });
  var rollBar = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.09, 8, 20, Math.PI),
    new THREE.MeshLambertMaterial({ color: '#3E4454' }));
  rollBar.position.set(0, 1.18, 0.92); rollBar.castShadow = true; body.add(rollBar);
  var flames = [];
  [-0.55, 0.55].forEach(function (fx) {
    var flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.5, 10),
      new THREE.MeshBasicMaterial({ color: '#FFB82E', transparent: true, opacity: 0.9,
        blending: THREE.AdditiveBlending, depthWrite: false }));
    flame.position.set(fx, 0.68, 2.65); flame.rotation.x = Math.PI / 2;
    flame.visible = false; body.add(flame); flames.push(flame);
  });
  var dust = [];
  for (var d = 0; d < 4; d++) {
    var puff = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#E8C996', transparent: true, opacity: 0 }));
    puff.visible = false; buggy.add(puff); dust.push({ mesh: puff, life: 0 });
  }
  buggy.userData = { body: body, wheels: wheels, leds: leds, sail: sail, flag: flag, dust: dust, dustIndex: 0, flames: flames };
  return buggy;
}
function createPlayerState() {
  return {
    mode: 'buggy', x: SOLSPAN_CONFIG.spawn.x, z: SOLSPAN_CONFIG.spawn.z, y: SOLSPAN_CONFIG.spawn.y,
    yaw: 0, speed: 0, steer: 0, vy: 0, grounded: true, walkPhase: 0,
    buggyX: SOLSPAN_CONFIG.spawn.x, buggyZ: SOLSPAN_CONFIG.spawn.z, buggyYaw: 0,
    battery: SOLSPAN_CONFIG.solar.startBattery, batteryCap: 100, windTimer: 0,
    aimBeacon: null, aimAngle: 0, displaySpeedKmh: null, displayBattery: null, displayRate: null,
    gliding: false, glideSpeed: 0, thermalRate: 0, sunSurge: false, beamCorridor: null, routeAssist: false
  };
}
function slopeAhead(x, z, yaw) {
  var fx = Math.sin(yaw), fz = -Math.cos(yaw);
  var h0 = S.heightAt(x, z), h1 = S.heightAt(x + fx * 7, z + fz * 7);
  return Math.atan2(h1 - h0, 7) * 180 / Math.PI;
}
function updateBuggyPhysics(state, input, dt, upgrades) {
  var B = SOLSPAN_CONFIG.buggy;
  var top = B.topSpeed * (upgrades && upgrades.speed ? 1.12 : 1);
  if (S.biomeAt(state.x, state.z).id === 'salt') top *= B.saltBonus;
  if (state.windTimer > 0) { top *= B.windBonus; state.windTimer -= dt; }
  if (state.sunSurge) top = Math.max(top * 1.25, 110 / 3.6);
  var boosting = input.shift && input.forward && state.battery > 0;
  if (boosting) top = Math.max(top, B.boostSpeed * (upgrades && upgrades.speed ? 1.12 : 1));
  if (state.battery <= 0) top = Math.min(top, B.limpSpeed);
  var slope = slopeAhead(state.x, state.z, state.yaw);
  if (input.forward) state.speed += B.accel * dt * (slope > B.slopeHeavyDeg ? 0.45 : 1);
  else if (input.back) state.speed -= (state.speed > 0.5 ? B.brake : B.accel * 0.7) * dt;
  else state.speed -= state.speed * 0.55 * dt;
  if (input.space) state.speed -= state.speed * 2.4 * dt;
  state.speed -= Math.sin(slope * Math.PI / 180) * 4.2 * dt;
  state.speed = Math.max(-7, Math.min(top, state.speed));
  if (slope > B.slopeBlockDeg && state.speed > 0) state.speed = Math.min(state.speed, 1.2);
  var steerTarget = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  state.routeAssist = false;
  if (!steerTarget && input.shift && input.forward && state.assistX != null && Math.abs(state.speed) > 2) {
    var wantYaw = Math.atan2(state.assistX - state.x, -(state.assistZ - state.z));
    var yawDiff = Math.atan2(Math.sin(wantYaw - state.yaw), Math.cos(wantYaw - state.yaw));
    if (Math.abs(yawDiff) < 0.45) { steerTarget = Math.max(-1, Math.min(1, yawDiff * 2.2)); state.routeAssist = true; }
  }
  state.steer += (steerTarget - state.steer) * Math.min(1, dt * 7);
  if (Math.abs(state.speed) > 0.2) {
    state.yaw += state.steer * dt * 1.05 * Math.sign(state.speed) * Math.min(1, Math.abs(state.speed) / 9);
  }
  state.x += Math.sin(state.yaw) * state.speed * dt;
  state.z += -Math.cos(state.yaw) * state.speed * dt;
  state.x = Math.max(-1150, Math.min(1150, state.x));
  state.z = Math.max(-1150, Math.min(1150, state.z));
  state.y = S.heightAt(state.x, state.z);
  state.buggyX = state.x; state.buggyZ = state.z; state.buggyYaw = state.yaw;
  state.boosting = boosting;
  return state;
}
function deployGlider(state) {
  if (state.mode !== 'foot' || (!state.gliding && state.grounded)) return false;
  state.gliding = !state.gliding;
  if (state.gliding) { state.glideSpeed = Math.max(13, Math.abs(state.speed)); state.vy = Math.max(state.vy, -1.5); }
  return true;
}
function updateFootPhysics(state, input, dt, camYaw, missions) {
  var F = SOLSPAN_CONFIG.foot;
  if (state.gliding) {
    if (input.left) state.yaw -= 1.05 * dt;
    if (input.right) state.yaw += 1.05 * dt;
    state.glideSpeed += ((input.forward ? 4.5 : 0) - (input.back ? 5 : 0)) * dt;
    state.glideSpeed = Math.max(10, Math.min(24, state.glideSpeed));
    var corridor = missions && S.beamCorridorAt ? S.beamCorridorAt(missions, state.x, state.z) : null;
    state.thermalRate = corridor ? 14 : 0;
    var targetVy = corridor ? 5.5 : -2.3;
    state.vy += (targetVy - state.vy) * Math.min(1, dt * 1.8);
    state.x += Math.sin(state.yaw) * state.glideSpeed * dt;
    state.z += -Math.cos(state.yaw) * state.glideSpeed * dt;
    state.x = Math.max(-1150, Math.min(1150, state.x));
    state.z = Math.max(-1150, Math.min(1150, state.z)); state.y += state.vy * dt;
    state.speed = state.glideSpeed;
    state.walkPhase += dt * 2;
    var gGround = S.heightAt(state.x, state.z);
    if (state.y <= gGround + 0.05) {
      state.y = gGround; state.vy = 0; state.grounded = true; state.gliding = false; state.speed = 0;
    } else state.grounded = false;
    return state;
  }
  var speed = input.shift ? F.sprint : F.walk;
  var mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  var mz = (input.back ? 1 : 0) - (input.forward ? 1 : 0);
  var len = Math.hypot(mx, mz);
  if (len > 0) {
    mx /= len; mz /= len;
    var sin = Math.sin(camYaw), cos = Math.cos(camYaw);
    var wx = mx * cos - mz * sin, wz = -mx * sin - mz * cos;
    wx = Math.sin(camYaw) * (-mz) + Math.cos(camYaw) * mx;
    wz = -Math.cos(camYaw) * (-mz) + Math.sin(camYaw) * mx;
    state.x += wx * speed * dt;
    state.z += wz * speed * dt;
    state.yaw = Math.atan2(wx, -wz);
    state.walkPhase += dt * speed * 1.55;
    state.speed = speed;
  } else state.speed = 0;
  state.x = Math.max(-1150, Math.min(1150, state.x));
  state.z = Math.max(-1150, Math.min(1150, state.z));
  var ground = S.heightAt(state.x, state.z);
  if (state.terraceY != null && Math.hypot(state.x - state.terraceX, state.z - state.terraceZ) < 17) {
    ground = Math.max(ground, state.terraceY);
  }
  if (input.space && state.grounded) { state.vy = F.jumpVy; state.grounded = false; }
  if (!state.grounded || state.y > ground + 0.02) {
    state.vy -= F.gravity * dt;
    state.y += state.vy * dt;
    if (state.y <= ground) { state.y = ground; state.vy = 0; state.grounded = true; }
  } else { state.y = ground; state.vy = 0; state.grounded = true; }
  return state;
}
function toggleMountMode(state) {
  if (state.mode === 'buggy') {
    if (Math.abs(state.speed) * 3.6 >= 20) return false;
    state.mode = 'foot';
    state.x += Math.cos(state.yaw) * -2.4;
    state.z += Math.sin(state.yaw) * -2.4;
    state.y = S.heightAt(state.x, state.z);
    state.speed = 0;
    return true;
  }
  if (Math.hypot(state.x - state.buggyX, state.z - state.buggyZ) <= 6) {
    state.mode = 'buggy';
    state.x = state.buggyX; state.z = state.buggyZ; state.yaw = state.buggyYaw;
    state.y = S.heightAt(state.x, state.z);
    state.speed = 0;
    return true;
  }
  return false;
}
function recoverToRoad(state) {
  var n = S.nearestRoadPoint(state.x, state.z);
  state.x = n.x; state.z = n.z; state.y = S.heightAt(n.x, n.z);
  state.speed = 0; state.vy = 0; state.grounded = true;
  if (state.mode === 'buggy') { state.buggyX = n.x; state.buggyZ = n.z; }
  state.battery = Math.max(0, state.battery - 10);
  return n;
}
function summonBuggy(state) {
  var n = S.nearestRoadPoint(state.x, state.z);
  state.buggyX = n.x; state.buggyZ = n.z; state.buggyYaw = state.yaw;
  return n;
}
function syncPlayerMeshes(state, rig, buggy, time) {
  var u = buggy.userData;
  buggy.position.set(state.buggyX, S.heightAt(state.buggyX, state.buggyZ), state.buggyZ);
  buggy.rotation.y = state.buggyYaw;
  var n = S.normalAt(state.buggyX, state.buggyZ);
  u.body.rotation.x = THREE.MathUtils.clamp(-n.z * 0.55, -0.3, 0.3) + (state.mode === 'buggy' && state.speed > 1 ? -0.06 : 0);
  u.body.rotation.z = THREE.MathUtils.clamp(n.x * 0.55, -0.3, 0.3) + (state.mode === 'buggy' ? -state.steer * Math.min(1, Math.abs(state.speed) / 18) * 0.12 : 0);
  u.wheels.forEach(function (w) {
    w.tyre.rotation.x += (state.mode === 'buggy' ? state.speed : 0) * 0.016 / 0.52;
    if (w.front) w.holder.rotation.y = state.steer * 0.42;
  });
  var lit = Math.round(state.battery / state.batteryCap * 8);
  u.leds.forEach(function (led, i) { led.material.color.set(i < lit ? '#2AF5D2' : '#274B4A'); });
  u.sail.rotation.x = -0.3 - (state.charging ? 0.12 : 0);
  u.flag.rotation.y = Math.sin(time * 6) * 0.4;
  if (u.flames) u.flames.forEach(function (fl) { fl.visible = !!state.boosting; fl.scale.set(1, 1 + Math.sin(time * 31) * 0.22, 1); });
  if (state.mode === 'buggy') {
    rig.position.set(0, 1.02, 0.55);
    rig.scale.setScalar(SOLSPAN_CONFIG.foot.surveyorScaleInBuggy);
    rig.rotation.set(0, 0, 0);
    if (rig.parent !== u.body) u.body.add(rig);
    rig.userData.legs.forEach(function (leg) { leg.rotation.x = -1.25; });
    rig.userData.arms.forEach(function (arm) { arm.rotation.x = -55 * Math.PI / 180; });
  } else {
    if (rig.parent !== S.scene) S.scene.add(rig);
    rig.position.set(state.x, state.y, state.z);
    rig.scale.setScalar(state.rigScale || 1);
    rig.rotation.set(0, state.yaw, 0);
    var swing = Math.sin(state.walkPhase) * Math.min(1, state.speed / 6) * 0.75;
    if (state.gliding) {
      rig.rotation.x = 0.42;
      rig.userData.legs[0].rotation.x = 0.55; rig.userData.legs[1].rotation.x = 0.55;
      rig.userData.arms[0].rotation.z = 1.25; rig.userData.arms[1].rotation.z = -1.25;
      rig.userData.arms[0].rotation.x = 0; rig.userData.arms[1].rotation.x = 0;
    } else {
      rig.userData.legs[0].rotation.x = swing; rig.userData.legs[1].rotation.x = -swing;
      rig.userData.arms[0].rotation.z = 0; rig.userData.arms[1].rotation.z = 0;
      rig.userData.arms[0].rotation.x = state.aimBeacon ? -1.5 : -swing * 0.8;
      rig.userData.arms[1].rotation.x = state.aimBeacon ? -1.5 : swing * 0.8;
    }
  }
  if (rig.userData.glider) rig.userData.glider.visible = !!state.gliding && state.mode === 'foot';
  if (rig.userData.thermalRing) {
    rig.userData.thermalRing.visible = !!state.gliding && state.thermalRate > 0;
    rig.userData.thermalRing.rotation.z = time * 2.2;
  }
  rig.userData.scarf.rotation.x = Math.sin(time * 7) * 0.18 - Math.min(0.5, Math.abs(state.speed) * 0.02);
  if (state.mode === 'buggy' && (Math.abs(state.speed) * 3.6 > 25 || Math.abs(state.steer) > 0.7)) {
    var puff = u.dust[u.dustIndex++ % u.dust.length];
    puff.life = 1; puff.mesh.visible = true;
    puff.mesh.position.set((Math.random() - 0.5) * 2, 0.5, 2.1);
    puff.mesh.scale.setScalar(0.7);
  }
  u.dust.forEach(function (p) {
    if (p.life > 0) {
      p.life -= 0.03;
      p.mesh.position.z += 0.12; p.mesh.position.y += 0.03;
      p.mesh.scale.multiplyScalar(1.04);
      p.mesh.material.opacity = Math.max(0, p.life * 0.16);
      if (p.life <= 0) p.mesh.visible = false;
    }
  });
}
S.createPlayerRig = createPlayerRig;
S.createSolarBuggy = createSolarBuggy;
S.createPlayerState = createPlayerState;
S.updateBuggyPhysics = updateBuggyPhysics;
S.updateFootPhysics = updateFootPhysics;
S.toggleMountMode = toggleMountMode;
S.recoverToRoad = recoverToRoad;
S.summonBuggy = summonBuggy;
S.syncPlayerMeshes = syncPlayerMeshes;
S.deployGlider = deployGlider;