var S = window.SOLSPAN;
function createMissionState() {
  return {
    lit: [], litSet: {}, score: 0, startTime: performance.now(), elapsed: 0,
    waystonesFound: [], cairnsUsed: [], shortcutsCleared: [], windGatesUsed: [],
    upgrades: { battery: false, speed: false, radar: false, charge: false, master: false },
    targetId: 'harbor', routeChoice: null, won: false, medal: '', banner: null, bannerUntil: 0,
    plannedRoute: 'sun', forkShownFor: '', cycleT: 47, discovered: [],
    stallTimer: 0, stallActive: false, freeRoam: false
  };
}
function nextTarget(missions, state) {
  var best = null, bestD = 1e18;
  beaconLandmarks().forEach(function (lm) {
    if (missions.litSet[lm.id]) return;
    var d = Math.hypot(state.x - lm.x, state.z - lm.z);
    if (d < bestD) { bestD = d; best = lm; }
  });
  return best || landmarkById('crown');
}
function cycleTarget(missions, state) {
  var open = beaconLandmarks().filter(function (lm) { return !missions.litSet[lm.id]; });
  if (!open.length) { missions.targetId = 'crown'; return landmarkById('crown'); }
  var idx = open.findIndex(function (lm) { return lm.id === missions.targetId; });
  var next = open[(idx + 1) % open.length];
  missions.targetId = next.id;
  return next;
}
function showMissionBanner(missions, text) {
  missions.banner = text;
  missions.bannerUntil = performance.now() + 3500;
}
function solarPhaseAt(t) {
  t = ((t % 120) + 120) % 120;
  var c = SOLSPAN_CONFIG.solar;
  if (t < 75) return { id: 'high', name: 'HIGH SUN', t: t, toEclipse: 95 - t, sunRate: c.sunlitRate };
  if (t < 95) return { id: 'drift', name: 'SHADOW DRIFT', t: t, toEclipse: 95 - t, sunRate: c.driftRate };
  return { id: 'eclipse', name: 'ECLIPSE WINDOW', t: t, toEclipse: 0, eclipseLeft: 120 - t, sunRate: c.eclipseRate };
}
function beamCorridorAt(missions, x, z) {
  var best = null, bestD = 30;
  beaconLandmarks().forEach(function (lm) {
    if (!missions.litSet[lm.id]) return;
    var dx = SOLSPAN_CONFIG.crown.x - lm.x, dz = SOLSPAN_CONFIG.crown.z - lm.z;
    var u = Math.max(0, Math.min(1, ((x - lm.x) * dx + (z - lm.z) * dz) / (dx * dx + dz * dz)));
    var d = Math.hypot(x - (lm.x + dx * u), z - (lm.z + dz * u));
    if (d < bestD) { bestD = d; best = lm; }
  });
  return best;
}
function updateSolarEconomy(missions, state, dt) {
  missions.cycleT = (missions.cycleT + dt) % SOLSPAN_CONFIG.solar.cycleSeconds;
  var phase = solarPhaseAt(missions.cycleT);
  missions.phase = phase;
  var corridor = beamCorridorAt(missions, state.x, state.z);
  state.beamCorridor = corridor ? corridor.id : null;
  state.sunSurge = !!corridor && state.mode === 'buggy';
  state.thermalRate = corridor && state.gliding ? 14 : 0;
  var rate;
  if (state.boosting) rate = SOLSPAN_CONFIG.solar.boostRate;
  else if (corridor) rate = SOLSPAN_CONFIG.solar.corridorRate;
  else if (S.inShadow(state.x, state.z)) rate = SOLSPAN_CONFIG.solar.shadowRate;
  else rate = phase.sunRate * (missions.upgrades.charge && phase.sunRate > 0 ? 1.4 : 1);
  state.battery = Math.max(0, Math.min(state.batteryCap, state.battery + rate * dt));
  state.solarRate = rate;
  state.charging = rate > 0;
  state.inShadowNow = S.inShadow(state.x, state.z) && !corridor;
  if (state.battery <= 0 && (phase.id === 'eclipse' || state.inShadowNow) && !corridor) {
    missions.stallTimer += dt;
    if (missions.stallTimer > 4 && !missions.stallActive) {
      missions.stallActive = true;
      showMissionBanner(missions, 'SOLAR STALL · BATTERY EMPTY IN ' + (phase.id === 'eclipse' ? 'ECLIPSE' : 'SHADOW'));
      missions.bannerSub = '[R] RECOVER AT NEAREST LIT BEACON';
    }
  } else if (state.battery > 0) missions.stallTimer = 0;
  return rate;
}
function recoverFromStall(missions, state) {
  var lit = beaconLandmarks().filter(function (lm) { return missions.litSet[lm.id]; });
  var dest = lit.length ? lit.sort(function (a, b) {
    return Math.hypot(state.x - a.x, state.z - a.z) - Math.hypot(state.x - b.x, state.z - b.z); })[0]
    : landmarkById('harbor');
  state.x = state.buggyX = dest.x + 18; state.z = state.buggyZ = dest.z + 18;
  state.y = S.heightAt(state.x, state.z);
  state.speed = state.vy = 0; state.gliding = false; state.grounded = true;
  state.battery = Math.max(state.battery, 35);
  missions.stallActive = false; missions.stallTimer = 0;
  showMissionBanner(missions, 'RECOVERED ' + dest.short.toUpperCase() + ' · SOLAR 35%');
  return dest;
}
function bearingToCrown(lm) {
  var dx = SOLSPAN_CONFIG.crown.x - lm.x, dz = SOLSPAN_CONFIG.crown.z - lm.z;
  var deg = Math.atan2(dx, -dz) * 180 / Math.PI;
  return (deg + 360) % 360;
}
function angleDiff(a, b) {
  var d = Math.abs(((a - b) % 360 + 360) % 360);
  return d > 180 ? 360 - d : d;
}
function collectWaystone(missions, state, w) {
  if (missions.waystonesFound.indexOf(w.id) >= 0) return false;
  missions.waystonesFound.push(w.id);
  missions.score += SOLSPAN_CONFIG.score.waystone;
  var n = missions.waystonesFound.length;
  var t = 'RELIC ' + n + '/18 · ';
  if (n >= 3 && !missions.upgrades.battery) {
    missions.upgrades.battery = true; state.batteryCap = 125;
    showMissionBanner(missions, t + '+25% SOLAR BATTERY');
  } else if (n >= 6 && !missions.upgrades.speed) {
    missions.upgrades.speed = true;
    showMissionBanner(missions, t + '+12% TOP SPEED');
  } else if (n >= 9 && !missions.upgrades.radar) {
    missions.upgrades.radar = true;
    showMissionBanner(missions, t + 'COMPASS RADAR ONLINE');
  } else if (n >= 12 && !missions.upgrades.charge) {
    missions.upgrades.charge = true;
    showMissionBanner(missions, t + '+40% SOLAR CHARGE');
  } else if (n >= 15) {
    missions.upgrades.master = n >= 18;
    showMissionBanner(missions, t + 'MASTER SURVEYOR');
  } else {
    showMissionBanner(missions, t + '+250 PTS');
  }
  var obj = S.propObjects.waystones[w.id - 1];
  if (obj) { obj.stone.visible = false; obj.gem.visible = false; }
  return true;
}
function useSunCairn(missions, state, cairn) {
  state.battery = state.batteryCap;
  if (missions.cairnsUsed.indexOf(cairn.id) < 0) {
    missions.cairnsUsed.push(cairn.id);
    missions.score += SOLSPAN_CONFIG.score.cairn;
  }
  showMissionBanner(missions, 'SUN-CAIRN · SOLAR CHARGE 100% · SHORTCUT REVEALED');
  return true;
}
function alignBeacon(missions, state, lm, scene) {
  if (missions.litSet[lm.id]) return false;
  missions.lit.push(lm.id); missions.litSet[lm.id] = true;
  var points = missions.lit.length === 1 ? SOLSPAN_CONFIG.score.beaconFirst + 150 : SOLSPAN_CONFIG.score.beacon + 50;
  missions.score += points;
  S.lockBeaconBeam(scene, lm);
  S.clearAimPreview(scene, lm);
  state.aimBeacon = null;
  var extra = ' · SKY-THERMAL CORRIDOR OPEN';
  showMissionBanner(missions, 'BEACON ' + missions.lit.length + '/6 ALIGNED +' + points + extra);
  var next = nextTarget(missions, state);
  missions.targetId = next.id;
  return true;
}
function updateProximityEvents(missions, state, scene, dt) {
  var events = [];
  WAYSTONES.forEach(function (w) {
    if (missions.waystonesFound.indexOf(w.id) < 0 && Math.hypot(state.x - w.x, state.z - w.z) < 7) {
      if (collectWaystone(missions, state, w)) events.push('waystone');
    }
  });
  SUN_CAIRNS.forEach(function (c) {
    if (Math.hypot(state.x - c.x, state.z - c.z) < 8 && (state.battery < state.batteryCap - 1 || missions.cairnsUsed.indexOf(c.id) < 0)) {
      useSunCairn(missions, state, c); events.push('cairn');
    }
  });
  WIND_GATES.forEach(function (gate) {
    var obj = S.propObjects.windGates[gate.id - 1];
    if (obj.cooldown > 0) obj.cooldown -= dt;
    if (state.mode === 'buggy' && obj.cooldown <= 0 && Math.hypot(state.x - gate.x, state.z - gate.z) < 11) {
      state.windTimer = SOLSPAN_CONFIG.buggy.windSeconds;
      obj.cooldown = 8;
      if (missions.windGatesUsed.indexOf(gate.id) < 0) missions.windGatesUsed.push(gate.id);
      showMissionBanner(missions, 'WIND GATE · +40% SPEED FOR 3s');
      events.push('wind');
    }
  });
  SHORTCUT_ROUTES.forEach(function (route) {
    if (missions.shortcutsCleared.indexOf(route.id) >= 0) return;
    var from = landmarkById(route.from);
    var midX = (from.x + route.endX) / 2, midZ = (from.z + route.endZ) / 2;
    if (Math.hypot(state.x - midX, state.z - midZ) < 90) state['inShortcut_' + route.id] = true;
    if (state['inShortcut_' + route.id] && (Math.hypot(state.x - route.endX, state.z - route.endZ) < 70 || Math.hypot(state.x - from.x, state.z - from.z) < 70)) {
      missions.shortcutsCleared.push(route.id);
      missions.score += SOLSPAN_CONFIG.score.shortcut;
      showMissionBanner(missions, route.name.toUpperCase() + ' CLEARED · +300 PTS');
      events.push('shortcut');
    }
  });
  if (state.y < -1.4) {
    S.recoverToRoad(state);
    showMissionBanner(missions, 'RECOVERING TO ROAD');
    events.push('recover');
  }
  return events;
}
function completeSolstice(missions, state, scene) {
  if (missions.won || missions.lit.length < 6) return false;
  missions.won = true; missions.freeRoam = false;
  missions.score += SOLSPAN_CONFIG.score.ignition;
  missions.elapsed = (performance.now() - missions.startTime) / 1000;
  missions.medal = missions.elapsed < 600 ? 'GOLD' : missions.elapsed < 840 ? 'SILVER' : 'BRONZE';
  if (missions.waystonesFound.length >= 15) missions.medal += ' · MASTER SURVEYOR';
  S.igniteSolsticeCrown(scene);
  showMissionBanner(missions, 'SOLSTICE IGNITION · EXPEDITION COMPLETE');
  return true;
}
function routeChoiceFor(missions, state) {
  var forks = [
    { x: -660, z: 230, target: 'CANYON MONOLITH', route: SHORTCUT_ROUTES[0] },
    { x: 545, z: 250, target: 'AQUEDUCT MILLS', route: SHORTCUT_ROUTES[2] },
    { x: -470, z: -450, target: 'GREAT CROWN', route: SHORTCUT_ROUTES[1] }
  ];
  for (var i = 0; i < forks.length; i++) {
    if (Math.hypot(state.x - forks[i].x, state.z - forks[i].z) < 95) return forks[i];
  }
  return null;
}
S.createMissionState = createMissionState;
S.updateSolarEconomy = updateSolarEconomy;
S.updateProximityEvents = updateProximityEvents;
S.collectWaystone = collectWaystone;
S.alignBeacon = alignBeacon;
S.completeSolstice = completeSolstice;
S.nextTarget = nextTarget;
S.cycleTarget = cycleTarget;
S.bearingToCrown = bearingToCrown;
S.angleDiff = angleDiff;
S.routeChoiceFor = routeChoiceFor;
S.showMissionBanner = showMissionBanner;
S.solarPhaseAt = solarPhaseAt;
S.beamCorridorAt = beamCorridorAt;
S.recoverFromStall = recoverFromStall;