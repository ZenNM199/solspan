var S = window.SOLSPAN;
var hudEls = {};
function el(id) { return document.getElementById(id); }
function initHud() {
  ['compass', 'banner', 'bannerMain', 'bannerSub', 'taskPanel', 'modeBadge', 'taskList',
   'minimap', 'biomeName', 'scoreLine', 'vehiclePanel', 'speedLine', 'solarBarFill',
   'solarLine', 'mountLine', 'routeCard', 'atlas', 'atlasProgress', 'atlasRoute',
   'victory', 'victoryBody', 'intro', 'forecastPanel', 'stallPanel'].forEach(function (id) { hudEls[id] = el(id); });
  return hudEls;
}
function compassText(yawDeg, target, dist, relicDist, radar) {
  var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  var deg = ((Math.round(yawDeg) % 360) + 360) % 360;
  var dir = dirs[Math.round(deg / 45) % 8];
  var text = dir + ' ' + ('00' + deg).slice(-3) + '° · ◆ ' + target.short.toUpperCase() + ' ' + Math.round(dist) + 'm';
  if (radar && relicDist != null && relicDist < 180) text += ' · ◇ RELIC ' + Math.round(relicDist) + 'm';
  return text;
}
function taskListHtml(missions, state) {
  var target = landmarkById(missions.targetId) || nextTarget(missions, state);
  var rows = [];
  beaconLandmarks().forEach(function (lm) {
    if (missions.litSet[lm.id]) rows.push('<div class="done">✓ ' + lm.short + '</div>');
  });
  if (missions.lit.length < 6) {
    var d = Math.round(Math.hypot(state.x - target.x, state.z - target.z));
    rows.push('<div class="active">◆ ' + target.short + ' · ' + d + 'm</div>');
    rows.push('<div>○ ' + (6 - missions.lit.length) + ' More + Crown (' + missions.lit.length + '/6 Beams)</div>');
  } else {
    var dc = Math.round(Math.hypot(state.x - 0, state.z - (-220)));
    rows.push('<div class="active">◆ Great Heliostat Crown · ' + dc + 'm</div>');
    rows.push('<div>○ Solstice Altar [E] (6/6 Beams)</div>');
  }
  return rows.slice(0, 4).join('');
}
function forecastHtml(missions, state) {
  var phase = S.solarPhaseAt(missions.cycleT);
  var mm = function (sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); };
  var row = function (a, c, b) { return '<div class="fcRow"><span>' + a + '</span><span class="' + c + '">' + b + '</span></div>'; };
  if (phase.id === 'high') return '<div class="fcHead">SOLAR FORECAST · HIGH SUN · ECLIPSE ' + mm(phase.toEclipse) + '</div>' +
    row('SUN COAST', 'fcGood', '+8%/s CHARGE') + row('SHADOW CUT', 'fcWarn', '-5%/s · -480m') +
    row('BEAM-GLIDER', 'fcGold', missions.lit.length + ' CORRIDORS LIVE');
  if (phase.id === 'drift') return '<div class="fcHead">SOLAR FORECAST · ECLIPSE IN ' + mm(phase.toEclipse) + '</div>' +
    row('SUN RIM', 'fcWarn', 'FADING ' + mm(phase.toEclipse)) + row('SHADOW CUT', 'fcCyan', 'FAST -28%') +
    row('BEAM-THERMAL', 'fcGold', 'OVERCHARGE +14/s');
  return '<div class="fcHead">SOLAR FORECAST · ECLIPSE ' + mm(phase.eclipseLeft) + '</div>' +
    row('SUN COAST', 'fcWarn', '-1%/s DARK') + row('SHADOW CUT', 'fcCyan', 'FAST -28%') +
    row('BEAM CORRIDOR', 'fcGold', '+12%/s · SURGE 110');
}
function updateHud(missions, state, camYaw) {
  if (!hudEls.compass) initHud();
  var target = landmarkById(missions.targetId) || nextTarget(missions, state);
  var dist = Math.hypot(state.x - target.x, state.z - target.z);
  var nearestRelic = null;
  WAYSTONES.forEach(function (w) {
    if (missions.waystonesFound.indexOf(w.id) >= 0) return;
    var d = Math.hypot(state.x - w.x, state.z - w.z);
    if (nearestRelic == null || d < nearestRelic) nearestRelic = d;
  });
  var yawDeg = (state.mode === 'buggy' ? state.buggyYaw : state.yaw) * 180 / Math.PI;
  hudEls.compass.textContent = compassText(yawDeg, target, dist, nearestRelic, missions.upgrades.radar);
  var bannerActive = missions.banner && performance.now() < missions.bannerUntil;
  hudEls.bannerMain.textContent = bannerActive ? missions.banner : SOLSPAN_CONFIG.bannerMain;
  hudEls.bannerSub.textContent = bannerActive ? (missions.bannerSub || 'SOLSPAN · ' + missions.lit.length + '/6 BEACONS LIT') : SOLSPAN_CONFIG.bannerSubShort;
  hudEls.banner.classList.toggle('action', !!bannerActive);
  hudEls.modeBadge.textContent = state.gliding ? 'SOLAR GLIDER' : state.mode === 'buggy' ? 'BUGGY' : 'ON FOOT';
  if (hudEls.forecastPanel) hudEls.forecastPanel.innerHTML = forecastHtml(missions, state);
  if (hudEls.stallPanel) {
    hudEls.stallPanel.style.display = missions.stallActive ? 'block' : 'none';
    if (missions.stallActive) hudEls.stallPanel.innerHTML =
      '<div class="stallBig">SOLAR STALL</div>' +
      '<div>Battery empty in ' + (S.solarPhaseAt(missions.cycleT).id === 'eclipse' ? 'the Eclipse window' : 'shadow') +
      ' — sun roads cannot charge you. Beam corridors stay live at +12%/s.</div>' +
      '<div><b>[R] Recover at lit beacon · Solar 35%</b></div>';
  }
  hudEls.taskList.innerHTML = taskListHtml(missions, state);
  hudEls.biomeName.textContent = S.biomeAt(state.x, state.z).name;
  hudEls.scoreLine.textContent = missions.score.toLocaleString('en-US') + ' PTS';
  var kmh = state.displaySpeedKmh != null ? state.displaySpeedKmh : Math.abs(state.speed) * 3.6;
  if (state.mode === 'buggy' || state.gliding) hudEls.speedLine.textContent = Math.round(kmh) + ' KM/H' + (state.sunSurge ? ' SURGE' : '');
  else hudEls.speedLine.textContent = state.speed > 8 ? 'SPRINT' : state.speed > 0.5 ? 'WALK' : 'ON FOOT';
  var batt = state.displayBattery != null ? state.displayBattery : state.battery;
  var pct = Math.max(0, Math.min(100, batt / state.batteryCap * 100));
  hudEls.solarBarFill.style.width = pct.toFixed(1) + '%';
  hudEls.solarBarFill.className = (state.inShadowNow || (state.displayRate != null ? state.displayRate : state.solarRate || 0) < 0) ? 'shadow' : '';
  var rate = state.displayRate != null ? state.displayRate : (state.solarRate || 0);
  var rateText = (rate >= 0 ? '+' : '') + rate.toFixed(rate % 1 ? 1 : 0) + '%/s ' + (state.thermalRate ? 'THERMAL' : state.beamCorridor ? 'BEAM CORRIDOR' : state.inShadowNow ? 'SHADOW' : S.solarPhaseAt(missions.cycleT).id === 'eclipse' ? 'ECLIPSE' : 'SUNLIT');
  hudEls.solarLine.textContent = Math.round(batt) + '% · ' + rateText;
  hudEls.solarLine.className = rate < 0 ? 'warn' : 'good';
  if (state.gliding) hudEls.mountLine.textContent = '[SPACE] FOLD';
  else if (state.mode === 'buggy') hudEls.mountLine.textContent = '[E] PARK · SHIFT ASSIST';
  else {
    var bd = Math.round(Math.hypot(state.x - state.buggyX, state.z - state.buggyZ));
    hudEls.mountLine.textContent = bd <= 6 ? '[E] BOARD BUGGY' : 'BUGGY ' + bd + 'm · SPACE GLIDER';
  }
  if (state.battery <= 0 && state.mode === 'buggy') {
    hudEls.mountLine.textContent = 'LOW SOLAR — SEEK SUNLIGHT OR CAIRN';
  }
  updateRouteCard(missions, state);
}
function showRouteChoiceCard(html) {
  if (!hudEls.routeCard) initHud();
  if (html) { hudEls.routeCard.innerHTML = html; hudEls.routeCard.style.display = 'block'; }
  else hudEls.routeCard.style.display = 'none';
}
function updateRouteCard(missions, state) {
  if (state.routeCardHtml) { showRouteChoiceCard(state.routeCardHtml); return; }
  if (state.aimBeacon) {
    var lm = landmarkById(state.aimBeacon);
    var lock = Math.max(0, Math.round(100 - S.angleDiff(state.aimAngle, S.bearingToCrown(lm)) * 2.2));
    var locked = S.angleDiff(state.aimAngle, S.bearingToCrown(lm)) <= 5;
    showRouteChoiceCard('<div class="routeTitle">MIRROR DIAL · ' + (locked ? 'LOCKED ON CROWN (100%)' : 'AIM AT CROWN (' + lock + '% LOCK)') + '</div>' +
      '<div>A/D OR DRAG MOUSE TO TURN · [E] CONFIRM WHEN ALIGNED</div>');
    return;
  }
  var fork = S.routeChoiceFor(missions, state);
  if (fork) {
    var r = fork.route;
    showRouteChoiceCard('<div class="routeTitle">ROUTE CHOICE · ' + fork.target + '</div>' +
      '<div class="' + (missions.plannedRoute === 'shortcut' ? 'picked' : '') + '">[1] ' + r.label + ' · ' + r.length + 'm (' + (r.solar >= 0 ? '+' : '') + r.solar + '% SOLAR)</div>' +
      '<div class="' + (missions.plannedRoute === 'sun' ? 'picked' : '') + '">[2] ' + r.sunLabel + ' · ' + r.sunLength + 'm (+' + r.sunSolar + '% SOLAR)</div>');
    return;
  }
  var target = landmarkById(missions.targetId);
  if (target && state.mode === 'buggy') {
    showRouteChoiceCard('<div class="routeTitle">NEXT: ' + target.name.toUpperCase() + ' · SUN ROAD ACTIVE</div>' +
      '<div>DRIVE THE SUN RING · [M] ATLAS · [TAB] TARGET</div>');
  } else if (target) {
    showRouteChoiceCard('<div class="routeTitle">NEXT: ' + target.name.toUpperCase() + '</div>' +
      '<div>CLIMB ON FOOT · [E] MIRROR DIAL AT THE TERRACE</div>');
  } else showRouteChoiceCard(null);
}
function showVictorySummary(missions) {
  if (!hudEls.victory) initHud();
  var mins = Math.floor(missions.elapsed / 60), secs = Math.round(missions.elapsed % 60);
  hudEls.victoryBody.innerHTML =
    '<div class="big">EXPEDITION COMPLETE</div>' +
    '<div>6/6 SUN-BEACONS ALIGNED · SOLSTICE IGNITION</div>' +
    '<div>SCORE ' + missions.score.toLocaleString('en-US') + ' PTS · TIME ' + mins + ':' + ('0' + secs).slice(-2) + '</div>' +
    '<div>RELICS ' + missions.waystonesFound.length + '/18 · SHORTCUTS ' + missions.shortcutsCleared.length + '/3</div>' +
    '<div class="medal">' + missions.medal + '</div>' +
    '<div class="small">THE ISLAND STAYS LIT</div>' +
    '<button id="freeRoamBtn" type="button">CONTINUE FREE-ROAM</button>';
  hudEls.victory.style.display = 'flex';
  var btn = document.getElementById('freeRoamBtn');
  if (btn) btn.onclick = function () {
    missions.freeRoam = true;
    hudEls.victory.style.display = 'none';
    S.showMissionBanner(missions, 'FREE ROAM · RELICS, TRIALS & SURVEY');
  };
}
function updateAtlasPanel(missions, state) {
  if (!hudEls.atlasProgress) initHud();
  var m = missions;
  var tier = m.upgrades.radar ? 'TIER 3 BUGGY'
    : m.upgrades.speed ? 'TIER 2 BUGGY'
    : m.upgrades.battery ? 'TIER 1 BUGGY' : 'SOL-4 STANDARD BUGGY';
  hudEls.atlasProgress.innerHTML =
    '<div class="atlasCardTitle">EXPEDITION PROGRESS</div>' +
    '<div class="sunRoute" style="font-size:24px">' + m.lit.length + ' / 6 BEACONS LIT</div>' +
    '<div style="font-size:18px;font-weight:800">' + m.waystonesFound.length + ' / 18 RELICS · ' + tier + '</div>' +
    '<div>' + m.shortcutsCleared.length + ' / 3 SHORTCUTS CLEARED</div>' +
    '<div style="font-size:20px;font-weight:800">SCORE ' + m.score.toLocaleString('en-US') + ' PTS</div>';
  var r = SHORTCUT_ROUTES[0];
  hudEls.atlasRoute.innerHTML =
    '<div class="atlasCardTitle">ROUTE PLANNER · NEXT BEACON</div>' +
    '<div class="sunRoute" style="font-size:17px">SUN ROAD ' + r.sunLength + 'm · +' + r.sunSolar + '% SOLAR</div>' +
    '<div class="shadowRoute" style="font-size:17px">SHADOW CUT ' + r.length + 'm · ' + r.solar + '% SOLAR</div>' +
    '<button id="atlasReturn" type="button">[M] RETURN TO VALLEY</button>';
  var btn = document.getElementById('atlasReturn');
  if (btn) btn.onclick = function () { if (S.toggleAtlas) S.toggleAtlas(false); };
}
S.initHud = initHud;
S.updateHud = updateHud;
S.showRouteChoiceCard = showRouteChoiceCard;
S.showVictorySummary = showVictorySummary;
S.updateAtlasPanel = updateAtlasPanel;
S.forecastHtml = forecastHtml;