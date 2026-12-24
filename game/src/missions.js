// SOLSPAN missions: 6 beacons + Crown, solar battery economy, waystone upgrades, score, victory.
// Sunlit +6%/s, shadow canyon -5.5%/s, boost -9%/s, limp mode at 0%, no frustrating game over.
window.SOLSPAN = window.SOLSPAN || {};
function createMissionState() {
  return {
    lit: [], litSet: {}, score: 0, startTime: performance.now(), elapsed: 0,
    waystonesFound: [], cairnsUsed: [], shortcutsCleared: [], windGatesUsed: [],
    upgrades: { battery: false, speed: false, radar: false, charge: false, master: false },
    targetId: 'harbor', routeChoice: null, won: false, medal: '', banner: null, bannerUntil: 0,
    plannedRoute: 'sun', forkShownFor: ''
  };
}
function litCount(missions) { return missions.lit.length; }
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
function updateSolarEconomy(missions, state, dt) {
  var rate;
  if (state.boosting) rate = SOLSPAN_CONFIG.solar.boostRate;
  else if (window.SOLSPAN.inShadow(state.x, state.z)) rate = SOLSPAN_CONFIG.solar.shadowRate;
  else rate = SOLSPAN_CONFIG.solar.sunlitRate * (missions.upgrades.charge ? 1.4 : 1);
  state.battery = Math.max(0, Math.min(state.batteryCap, state.battery + rate * dt));
  state.solarRate = rate;
  state.charging = rate > 0;
  state.inShadowNow = window.SOLSPAN.inShadow(state.x, state.z);
  return rate;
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
  if (n >= 3 && !missions.upgrades.battery) {
    missions.upgrades.battery = true; state.batteryCap = 125;
    showMissionBanner(missions, 'WAYSTONE ' + n + '/18 · +25% SOLAR BATTERY');
  } else if (n >= 6 && !missions.upgrades.speed) {
    missions.upgrades.speed = true;
    showMissionBanner(missions, 'WAYSTONE ' + n + '/18 · +12% TOP SPEED');
  } else if (n >= 9 && !missions.upgrades.radar) {
    missions.upgrades.radar = true;
    showMissionBanner(missions, 'WAYSTONE ' + n + '/18 · COMPASS RADAR ONLINE');
  } else if (n >= 12 && !missions.upgrades.charge) {
    missions.upgrades.charge = true;
    showMissionBanner(missions, 'WAYSTONE ' + n + '/18 · +40% SOLAR CHARGE');
  } else if (n >= 15) {
    missions.upgrades.master = n >= 18;
    showMissionBanner(missions, 'WAYSTONE ' + n + '/18 · MASTER SURVEYOR');
  } else {
    showMissionBanner(missions, 'WAYSTONE RELIC ' + n + '/18 · +250 PTS');
  }
  var obj = window.SOLSPAN.propObjects.waystones[w.id - 1];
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
  window.SOLSPAN.lockBeaconBeam(scene, lm);
  window.SOLSPAN.clearAimPreview(scene, lm);
  state.aimBeacon = null;
  var extra = lm.id === 'lighthouse' ? ' · SALT-BRINE SHORTCUT UNLOCKED' : ' · SKY-BEAM LIT';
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
    var obj = window.SOLSPAN.propObjects.windGates[gate.id - 1];
    if (obj.cooldown > 0) obj.cooldown -= dt;
    if (state.mode === 'buggy' && obj.cooldown <= 0 && Math.hypot(state.x - gate.x, state.z - gate.z) < 11) {
      state.windTimer = SOLSPAN_CONFIG.buggy.windSeconds;
      obj.cooldown = 8;
      if (missions.windGatesUsed.indexOf(gate.id) < 0) missions.windGatesUsed.push(gate.id);
      showMissionBanner(missions, 'WIND GATE · +40% SPEED FOR 3s');
      events.push('wind');
    }
  });
  // Shortcut cleared: entered a shortcut corridor and reached its far landmark area.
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
    window.SOLSPAN.recoverToRoad(state);
    showMissionBanner(missions, 'RECOVERING TO ROAD');
    events.push('recover');
  }
  return events;
}
function completeSolstice(missions, state, scene) {
  if (missions.won || missions.lit.length < 6) return false;
  missions.won = true;
  missions.score += SOLSPAN_CONFIG.score.ignition;
  missions.elapsed = (performance.now() - missions.startTime) / 1000;
  missions.medal = missions.elapsed < 600 ? 'GOLD' : missions.elapsed < 840 ? 'SILVER' : 'BRONZE';
  if (missions.waystonesFound.length >= 15) missions.medal += ' · MASTER SURVEYOR';
  window.SOLSPAN.igniteSolsticeCrown(scene);
  showMissionBanner(missions, 'SOLSTICE IGNITION · EXPEDITION COMPLETE');
  return true;
}
function routeChoiceFor(missions, state) {
  // Forks: Amber Canyon fork, Pine ridge fork, salt fork.
  var forks = [
    { x: -585, z: 255, target: 'CANYON MONOLITH', route: SHORTCUT_ROUTES[0] },
    { x: 545, z: 250, target: 'AQUEDUCT MILLS', route: SHORTCUT_ROUTES[2] },
    { x: -470, z: -450, target: 'GREAT CROWN', route: SHORTCUT_ROUTES[1] }
  ];
  for (var i = 0; i < forks.length; i++) {
    if (Math.hypot(state.x - forks[i].x, state.z - forks[i].z) < 95) return forks[i];
  }
  return null;
}
window.SOLSPAN.createMissionState = createMissionState;
window.SOLSPAN.updateSolarEconomy = updateSolarEconomy;
window.SOLSPAN.updateProximityEvents = updateProximityEvents;
window.SOLSPAN.collectWaystone = collectWaystone;
window.SOLSPAN.alignBeacon = alignBeacon;
window.SOLSPAN.completeSolstice = completeSolstice;
window.SOLSPAN.nextTarget = nextTarget;
window.SOLSPAN.cycleTarget = cycleTarget;
window.SOLSPAN.bearingToCrown = bearingToCrown;
window.SOLSPAN.angleDiff = angleDiff;
window.SOLSPAN.routeChoiceFor = routeChoiceFor;
window.SOLSPAN.showMissionBanner = showMissionBanner;
