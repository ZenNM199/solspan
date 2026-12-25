var scene, camera, renderer, sunLight, hemiLight, skyDome, oceanMesh;
var playerState, missionState, cameraCtrl, surveyorRig, solarBuggy;
var inputState = { forward: false, back: false, left: false, right: false, shift: false, space: false };
var timeOfDay = 0.34, atlasOpen = false, lastStep = 0, accumulator = 0, footstepTimer = 0;
function initScene() {
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(SOLSPAN_CONFIG.palette.fogDay, SOLSPAN_CONFIG.fogDensityDay);
  camera = new THREE.PerspectiveCamera(SOLSPAN_CONFIG.camera.fov, 1280 / 720, 0.1, 6000);
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  document.getElementById('game').appendChild(renderer.domElement);
  hemiLight = new THREE.HemisphereLight(SOLSPAN_CONFIG.light.hemiSky, SOLSPAN_CONFIG.light.hemiGround, SOLSPAN_CONFIG.light.hemiIntensity);
  scene.add(hemiLight);
  sunLight = new THREE.DirectionalLight(SOLSPAN_CONFIG.light.sun, SOLSPAN_CONFIG.light.sunIntensity);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(SOLSPAN_CONFIG.light.shadowMap, SOLSPAN_CONFIG.light.shadowMap);
  var r = SOLSPAN_CONFIG.light.shadowRadius;
  sunLight.shadow.camera.left = -r; sunLight.shadow.camera.right = r;
  sunLight.shadow.camera.top = r; sunLight.shadow.camera.bottom = -r;
  sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 700;
  scene.add(sunLight); scene.add(sunLight.target);
  skyDome = window.SOLSPAN.buildStylizedSkyDome(scene);
  window.SOLSPAN.initRoadHeights();
  window.SOLSPAN.buildTerrainMesh(scene);
  oceanMesh = window.SOLSPAN.buildOceanMesh(scene);
  window.SOLSPAN.buildRoadNetwork(scene);
  window.SOLSPAN.buildForkSignposts(scene);
  window.SOLSPAN.buildAllLandmarks(scene);
  window.SOLSPAN.buildWorldProps(scene);
  if (window.SOLSPAN.buildLaunchPads) window.SOLSPAN.buildLaunchPads(scene);
  surveyorRig = window.SOLSPAN.createPlayerRig();
  solarBuggy = window.SOLSPAN.createSolarBuggy();
  scene.add(solarBuggy);
  playerState = window.SOLSPAN.createPlayerState();
  playerState.y = window.SOLSPAN.heightAt(playerState.x, playerState.z);
  missionState = window.SOLSPAN.createMissionState();
  cameraCtrl = window.SOLSPAN.createCameraController(camera);
  cameraCtrl.yaw = 0;
  window.SOLSPAN.scene = scene;
  window.SOLSPAN.camera = camera;
  window.SOLSPAN.renderer = renderer;
  window.SOLSPAN.state = playerState;
  window.SOLSPAN.cameraCtrl = cameraCtrl;
  window.SOLSPAN.missions = missionState;
  window.SOLSPAN.initHud();
  setTimeOfDay(0.34);
  window.SOLSPAN.bakeWorldMapCanvas();
  return scene;
}
function setTimeOfDay(t) {
  timeOfDay = t;
  var P = SOLSPAN_CONFIG.palette;
  var dusk = THREE.MathUtils.clamp((t - 0.55) / 0.25, 0, 1);
  if (skyDome) {
    skyDome.material.uniforms.zenith.value.set(P.skyZenith).lerp(new THREE.Color(P.duskZenith), dusk);
    skyDome.material.uniforms.horizon.value.set(P.skyHorizon).lerp(new THREE.Color(P.duskHorizon), dusk);
    skyDome.material.uniforms.warm.value.set(P.fogWarm).lerp(new THREE.Color(P.fogDusk), dusk);
  }
  scene.fog.color.set(P.fogDay).lerp(new THREE.Color(P.fogDusk), dusk);
  scene.fog.density = SOLSPAN_CONFIG.fogDensityDay + dusk * 0.0002;
  if (window.SOLSPAN.updateSkyLighting) window.SOLSPAN.updateSkyLighting(dusk);
  var ang = (t - 0.25) * Math.PI * 1.15;
  sunLight.position.set(Math.cos(ang) * 420, 260 + Math.cos(ang) * 160, -260);
  sunLight.intensity = SOLSPAN_CONFIG.light.sunIntensity * (1 - dusk * 0.32);
  sunLight.color.set(P.light ? '#FFF3D6' : '#FFF3D6').lerp(new THREE.Color('#FFB36B'), dusk);
  hemiLight.intensity = SOLSPAN_CONFIG.light.hemiIntensity * (1 - dusk * 0.25);
}
function toggleAtlas(force) {
  atlasOpen = force != null ? force : !atlasOpen;
  var atlas = document.getElementById('atlas');
  atlas.style.display = atlasOpen ? 'flex' : 'none';
  document.body.classList.toggle('atlas-open', atlasOpen);
  if (atlasOpen) {
    window.SOLSPAN.renderWorldAtlas(document.getElementById('atlasCanvas'), missionState, playerState);
    window.SOLSPAN.updateAtlasPanel(missionState, playerState);
  }
  return atlasOpen;
}
function nearestDial() {
  var best = null, bestD = 1e9;
  beaconLandmarks().forEach(function (lm) {
    if (missionState.litSet[lm.id]) return;
    var dial = window.SOLSPAN.landmarkObjects[lm.id].dial;
    var d = Math.hypot(playerState.x - dial.x, playerState.z - dial.z);
    if (d < bestD) { bestD = d; best = lm; }
  });
  return { lm: best, dist: bestD };
}
function interact() {
  window.SOLSPAN.initAudio();
  if (playerState.aimBeacon) {
    var lm = landmarkById(playerState.aimBeacon);
    var diff = window.SOLSPAN.angleDiff(playerState.aimAngle, window.SOLSPAN.bearingToCrown(lm));
    if (diff <= 5) {
      if (window.SOLSPAN.alignBeacon(missionState, playerState, lm, scene)) window.SOLSPAN.playBeaconLockChord();
    } else {
      window.SOLSPAN.showMissionBanner(missionState, 'MIRROR DIAL · AIM AT CROWN (' + Math.max(0, Math.round(100 - diff * 2.2)) + '% LOCK)');
    }
    return;
  }
  if (playerState.mode === 'buggy') {
    if (window.SOLSPAN.toggleMountMode(playerState)) window.SOLSPAN.playMountClick();
    return;
  }
  if (missionState.lit.length >= 6 && Math.hypot(playerState.x - 0, playerState.z - (-220)) < 42) {
    if (window.SOLSPAN.completeSolstice(missionState, playerState, scene)) {
      window.SOLSPAN.playVictoryFanfare();
      window.SOLSPAN.showVictorySummary(missionState);
      setTimeOfDay(0.3);
    }
    return;
  }
  var near = nearestDial();
  if (near.lm && near.dist < 16) {
    playerState.aimBeacon = near.lm.id;
    playerState.aimAngle = (window.SOLSPAN.bearingToCrown(near.lm) + 38) % 360;
    playerState.terraceX = near.lm.x; playerState.terraceZ = near.lm.z;
    playerState.terraceY = near.lm.baseY + 2;
    window.SOLSPAN.setAimCamera(cameraCtrl, playerState, near.lm);
    window.SOLSPAN.aimMirrorBeam(scene, near.lm, playerState.aimAngle);
    return;
  }
  if (window.SOLSPAN.toggleMountMode(playerState)) { window.SOLSPAN.playMountClick(); return; }
  SUN_CAIRNS.forEach(function (c) {
    if (Math.hypot(playerState.x - c.x, playerState.z - c.z) < 10) playerState.battery = playerState.batteryCap;
  });
}
function bindControls() {
  var keyMap = { KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back',
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    ShiftLeft: 'shift', ShiftRight: 'shift', Space: 'space' };
  window.addEventListener('keydown', function (ev) {
    if (keyMap[ev.code]) { inputState[keyMap[ev.code]] = true; ev.preventDefault(); }
    if (ev.repeat) return;
    window.SOLSPAN.initAudio();
    if (ev.code === 'Space' && playerState.mode === 'foot' && !playerState.grounded) {
      if (window.SOLSPAN.deployGlider(playerState))
        window.SOLSPAN.showMissionBanner(missionState, playerState.gliding ?
          'SOLAR GLIDER · THERMALS +14/s' : 'WINGS FOLDED');
    }
    else if (ev.code === 'KeyE') interact();
    else if (ev.code === 'KeyM') toggleAtlas();
    else if (ev.code === 'Tab') { ev.preventDefault(); window.SOLSPAN.cycleTarget(missionState, playerState); }
    else if (ev.code === 'KeyR') {
      document.getElementById('victory').style.display = 'none';
      if (missionState.stallActive) {
        window.SOLSPAN.recoverFromStall(missionState, playerState);
      } else {
        window.SOLSPAN.recoverToRoad(playerState);
        window.SOLSPAN.showMissionBanner(missionState, 'RECOVERING TO ROAD');
      }
      window.SOLSPAN.playRecoverTone();
    } else if (ev.code === 'KeyV') {
      window.SOLSPAN.summonBuggy(playerState);
      window.SOLSPAN.showMissionBanner(missionState, 'SOL-4 SUMMONED TO NEAREST ROAD');
    } else if (ev.code === 'Digit1') window.SOLSPAN.selectPlannedRoute(missionState, 'shortcut');
    else if (ev.code === 'Digit2') window.SOLSPAN.selectPlannedRoute(missionState, 'sun');
    else if (ev.code === 'KeyQ' && playerState.aimBeacon) turnMirror(-4);
    else if (ev.code === 'Escape' && playerState.aimBeacon) {
      window.SOLSPAN.clearAimPreview(scene, landmarkById(playerState.aimBeacon));
      playerState.aimBeacon = null;
    }
  });
  window.addEventListener('keyup', function (ev) {
    if (keyMap[ev.code]) inputState[keyMap[ev.code]] = false;
  });
  window.SOLSPAN.bindCameraMouse(cameraCtrl, renderer.domElement);
  window.SOLSPAN.onCameraDrag = function (dx) { if (playerState.aimBeacon) turnMirror(dx * 0.14); };
  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
function turnMirror(deltaDeg) {
  playerState.aimAngle = ((playerState.aimAngle + deltaDeg) % 360 + 360) % 360;
  window.SOLSPAN.aimMirrorBeam(scene, landmarkById(playerState.aimBeacon), playerState.aimAngle);
}
function stepSimulation(dt) {
  if (atlasOpen || window.SOLSPAN.staged) return;
  var target0 = landmarkById(missionState.targetId) || window.SOLSPAN.nextTarget(missionState, playerState);
  playerState.assistX = target0.x; playerState.assistZ = target0.z;
  window.SOLSPAN.updateSolarEconomy(missionState, playerState, dt);
  var phase = window.SOLSPAN.solarPhaseAt(missionState.cycleT);
  var tod = phase.id === 'high' ? 0.34 + (phase.t / 75) * 0.18
    : phase.id === 'drift' ? 0.52 + ((phase.t - 75) / 20) * 0.2
    : 0.72 + ((phase.t - 95) / 25) * 0.1;
  setTimeOfDay(tod);
  if (playerState.aimBeacon) {
    if (inputState.left) turnMirror(-42 * dt);
    if (inputState.right) turnMirror(42 * dt);
  } else if (playerState.mode === 'buggy') {
    window.SOLSPAN.updateBuggyPhysics(playerState, inputState, dt, missionState.upgrades);
  } else {
    window.SOLSPAN.updateFootPhysics(playerState, inputState, dt, cameraCtrl.yaw, missionState);
    if (playerState.speed > 0.5 && !playerState.gliding) {
      footstepTimer -= dt;
      if (footstepTimer <= 0) { window.SOLSPAN.playFootstep(playerState.speed > 8); footstepTimer = playerState.speed > 8 ? 0.3 : 0.42; }
    }
  }
  var events = window.SOLSPAN.updateProximityEvents(missionState, playerState, scene, dt);
  if (events.indexOf('waystone') >= 0) window.SOLSPAN.playWaystoneChime();
  if (events.indexOf('wind') >= 0) window.SOLSPAN.playWindBoostWhoosh();
  var target = landmarkById(missionState.targetId) || window.SOLSPAN.nextTarget(missionState, playerState);
  window.SOLSPAN.updateRouteRibbon(scene, playerState.x, playerState.z, target.x, target.z);
}
function renderFrame(time) {
  var t = time / 1000;
  window.SOLSPAN.syncPlayerMeshes(playerState, surveyorRig, solarBuggy, t);
  window.SOLSPAN.updateLandmarkAnimations(t, missionState.lit);
  window.SOLSPAN.updatePropAnimations(t);
  window.SOLSPAN.updateSunbeamPulse(t);
  if (oceanMesh) oceanMesh.position.y = Math.sin(t * 0.7) * 0.12;
  sunLight.position.x = playerState.x + 320;
  sunLight.position.z = playerState.z - 240;
  sunLight.target.position.set(playerState.x, playerState.y, playerState.z);
  window.SOLSPAN.updateHorizonCamera(cameraCtrl, playerState, 1 / 60);
  window.SOLSPAN.updateHud(missionState, playerState, cameraCtrl.yaw);
  window.SOLSPAN.renderMinimap(document.getElementById('minimap'), missionState, playerState);
  window.SOLSPAN.updateVehicleSound(playerState);
  renderer.render(scene, camera);
}
function startGameLoop() {
  function frame(time) {
    requestAnimationFrame(frame);
    if (!lastStep) lastStep = time;
    var dt = Math.min(0.1, (time - lastStep) / 1000);
    lastStep = time;
    accumulator += dt;
    var fixed = 1 / 60, guard = 0;
    while (accumulator >= fixed && guard++ < 5) { stepSimulation(fixed); accumulator -= fixed; }
    renderFrame(time);
  }
  requestAnimationFrame(frame);
}
function resetForShot() {
  missionState = window.SOLSPAN.createMissionState();
  window.SOLSPAN.missions = missionState;
  playerState.displaySpeedKmh = null; playerState.displayBattery = null;
  playerState.displayRate = null; playerState.routeCardHtml = null;
  playerState.aimBeacon = null; playerState.terraceY = null; missionState.bannerSub = null;
  playerState.gliding = false; playerState.thermalRate = 0; playerState.rigScale = 1; playerState.sunSurge = false; playerState.beamCorridor = null;
  document.getElementById('victory').style.display = 'none';
  toggleAtlas(false);
  cameraCtrl.showcase = null;
}
function lightBeacons(ids) {
  ids.forEach(function (id) {
    missionState.lit.push(id); missionState.litSet[id] = true;
    window.SOLSPAN.lockBeaconBeam(scene, landmarkById(id));
  });
}
function stageShowcaseShot(n) {
  window.SOLSPAN.staged = true;
  document.getElementById('intro').style.display = 'none';
  resetForShot();
  if (n === 1) {
    setTimeOfDay(0.34);
    lightBeacons(['harbor', 'arch', 'astrolabe']);
    missionState.cycleT = 67;
    missionState.score = 2150; missionState.targetId = 'mills';
    playerState.mode = 'buggy';
    playerState.x = 348; playerState.z = 622; playerState.yaw = 0.26;
    playerState.buggyX = 348; playerState.buggyZ = 622; playerState.buggyYaw = playerState.yaw;
    playerState.y = window.SOLSPAN.heightAt(348, 622);
    playerState.routeCardHtml = '<div class="routeTitle">NEXT: AQUEDUCT MILLS · 1030m</div>' +
      '<div style="color:#5CE6B8">SUN ROAD ACTIVE · +8%/s SOLAR</div>' +
      '<div style="color:#FFD859">ALT AHEAD: PINE WIND-RIDGE</div>';
    window.SOLSPAN.spawnDustBurst(scene, 348, playerState.y + 0.55, 625.4);
    playerState.speed = 62 / 3.6; playerState.battery = 86;
    playerState.displaySpeedKmh = 62; playerState.displayBattery = 86; playerState.displayRate = 8;
    playerState.inShadowNow = false; playerState.charging = true;
    window.SOLSPAN.setShowcaseCamera(cameraCtrl, [338, playerState.y + 6.30, 652], [345, playerState.y + 19, 470], 63);
  } else if (n === 2) {
    setTimeOfDay(0.38);
    skyDome.material.uniforms.zenith.value.set('#1C559A');
    skyDome.material.uniforms.horizon.value.set('#3A82BE');
    lightBeacons(['harbor', 'arch', 'astrolabe', 'lighthouse']);
    missionState.score = 3100; missionState.targetId = 'mills';
    playerState.mode = 'foot';
    playerState.x = -736; playerState.z = -500; playerState.y = window.SOLSPAN.heightAt(-736, -500);
    playerState.displayBattery = 78; playerState.displayRate = 8; missionState.cycleT = 40;
    playerState.yaw = Math.atan2(0 - (-632), -(-220 - (-532)));
    playerState.buggyX = -729; playerState.buggyZ = -489; playerState.buggyYaw = 1.1;
    playerState.speed = 0; playerState.battery = 78;
    playerState.aimBeacon = 'lighthouse';
    playerState.aimAngle = window.SOLSPAN.bearingToCrown(landmarkById('lighthouse'));
    playerState.routeCardHtml = '<div class="routeTitle">MIRROR DIAL · LOCKED ON CROWN (100%)</div><div>BEACON 4/6 · SALT-BRINE OPEN</div>';
    window.SOLSPAN.showMissionBanner(missionState, 'BEACON 4/6 ALIGNED +650 · SALT-BRINE SHORTCUT UNLOCKED');
    missionState.bannerUntil = Infinity;
    window.SOLSPAN.aimMirrorBeam(scene, landmarkById('lighthouse'), playerState.aimAngle);
    window.SOLSPAN.setShowcaseCamera(cameraCtrl, [-758, playerState.y + 1.2, -500], [-658, playerState.y + 20.6, -500], 36);
  } else if (n === 3) {
    setTimeOfDay(0.72);
    lightBeacons(['harbor', 'arch']);
    missionState.cycleT = 81;
    missionState.discovered = ['harbor', 'arch', 'astrolabe', 'monolith'];
    missionState.score = 1900; missionState.targetId = 'monolith';
    missionState.plannedRoute = 'shortcut';
    missionState.upgrades.radar = true;
    playerState.mode = 'foot';
    playerState.gliding = true; playerState.grounded = false;
    playerState.glideSpeed = 17; playerState.thermalRate = 14;
    playerState.rigScale = 1.85;
    playerState.x = -642; playerState.z = 238; playerState.yaw = Math.atan2(-72, 268);
    playerState.buggyX = -640; playerState.buggyZ = 244; playerState.buggyYaw = Math.atan2(-80, 284);
    playerState.y = window.SOLSPAN.heightAt(-640, 244) + 15;
    playerState.routeCardHtml = '<div class="routeTitle routeTitleBig">SOLAR GLIDER · BEAM THERMAL +14/s</div>' +
      '<div style="color:#38E8FF;font-weight:800;font-size:13px">[1] SHADOW CUT · 460m (-28% SOLAR)</div>' +
      '<div style="color:#FFD859;font-weight:800;font-size:13px">[SPACE] FOLD WINGS · [2] SUN RIM 940m</div>';
    window.SOLSPAN.showMissionBanner(missionState, 'LANDMARK DISCOVERED: CANYON MONOLITH (4/7 · +150 PTS)');
    missionState.bannerSub = 'BEAM-THERMAL LIVE · ECLIPSE IN 0:14';
    missionState.bannerUntil = Infinity;
    playerState.speed = 17; playerState.battery = 58;
    playerState.displaySpeedKmh = 61; playerState.displayBattery = 58; playerState.displayRate = -5;
    playerState.inShadowNow = true;
    window.SOLSPAN.setShowcaseCamera(cameraCtrl, [-622, playerState.y + 5, 270], [-680, playerState.y - 14, 158], 58);
  } else if (n === 4) {
    setTimeOfDay(0.34);
    lightBeacons(['harbor', 'arch', 'astrolabe', 'mills', 'lighthouse']);
    missionState.score = 4200; missionState.targetId = 'monolith';
    for (var i = 1; i <= 11; i++) {
      missionState.waystonesFound.push(i);
      var obj = window.SOLSPAN.propObjects.waystones[i - 1];
      if (obj) { obj.stone.visible = false; obj.gem.visible = false; }
    }
    missionState.upgrades.battery = true; missionState.upgrades.speed = true; missionState.upgrades.radar = true;
    playerState.batteryCap = 125;
    missionState.shortcutsCleared = ['shadow', 'salt'];
    playerState.mode = 'buggy';
    playerState.x = -585; playerState.z = 255; playerState.buggyX = -585; playerState.buggyZ = 255;
    playerState.y = window.SOLSPAN.heightAt(-585, 255);
    toggleAtlas(true);
  }
  renderFrame(performance.now());
  return n;
}
window.SOLSPAN.initScene = initScene;
window.SOLSPAN.bindControls = bindControls;
window.SOLSPAN.stepSimulation = stepSimulation;
window.SOLSPAN.stageShowcaseShot = stageShowcaseShot;
window.SOLSPAN.stageShot = stageShowcaseShot;
window.SOLSPAN.startGameLoop = startGameLoop;
window.SOLSPAN.toggleAtlas = toggleAtlas;
window.SOLSPAN.setTimeOfDay = setTimeOfDay;
document.addEventListener('DOMContentLoaded', function () {
  initScene();
  bindControls();
  var hash = window.location.hash.match(/shot([1-4])/);
  if (hash) stageShowcaseShot(parseInt(hash[1], 10));
  else {
    document.getElementById('intro').style.display = 'flex';
    setTimeout(function () { document.getElementById('intro').style.display = 'none'; }, 5200);
  }
  startGameLoop();
  window.SOLSPAN.ready = true;
});