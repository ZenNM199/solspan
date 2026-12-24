// SOLSPAN config: world constants, palette, biomes, landmarks, relics, cairns, shortcuts.
// Every number here is locked by the design: 2400x2400 m island, 5 biomes, 7 landmarks,
// 6 outer beacons + Great Heliostat Crown, 3 named shortcuts, 18 waystones, 6 sun-cairns.
window.SOLSPAN = window.SOLSPAN || {};
var SOLSPAN_CONFIG = {
  title: 'SOLSPAN — Aim 6 Sun-Beacons: 2.4km Open World, 5 Biomes, 7 Landmarks, Solar Buggy & Foot, 18 Relics',
  bannerMain: 'ALIGN 6 SUN-BEACONS TO LIGHT THE HORIZON',
  bannerSub: 'SUN ROADS CHARGE YOUR BUGGY · SHADOW CANYONS CUT THE DISTANCE · DRIVE & CLIMB ON FOOT',
  bannerSubShort: 'SUN ROADS CHARGE · SHADOW CUTS SAVE TIME · BUGGY + FOOT',
  worldSize: 2400, half: 1200, islandRadius: 1020, seaLevel: 0,
  spawn: { x: 0, z: 910, y: 12, yaw: 0 },
  crown: { x: 0, z: -220, baseY: 145, height: 110, peakY: 255 },
  palette: {
    skyZenith: '#1B75C4', skyHorizon: '#7CD4EC', fogWarm: '#FFE3A8', fogDay: '#D8ECF2',
    duskZenith: '#2B3B6E', duskHorizon: '#F48C42', fogDusk: '#E8A878',
    sea: '#0E8FA8', foam: '#EAFBFF',
    harborStone: '#F2E2C4', harborRoof: '#D95B38', harborTree: '#3B7A4A',
    canyonWall: '#C85A34', canyonTerrace: '#E89B4B', canyonShadow: '#3A355C',
    salt: '#DCEAE9', saltPool: '#2AC4D6',
    ridgeGrass: '#56A65A', ridgePine: '#1E5941', ridgeCliff: '#EAE4D6',
    basalt: '#3E4454', brass: '#F5B82E',
    road: '#E5B869', roadEdge: '#FAF0D7',
    beam: '#FFD859', beamCore: '#FFFCE6', beaconIdle: '#38E8FF',
    buggy: '#FF6B2B', buggyCream: '#FFF4E0', batteryLed: '#2AF5D2',
    robe: '#1E56D9', robeWhite: '#FFFFFF', sunHat: '#FFCC33'
  },
  light: { hemiSky: '#9BE2FF', hemiGround: '#C48A5A', hemiIntensity: 0.85, sun: '#FFF3D6', sunIntensity: 1.35, shadowMap: 1024, shadowRadius: 120 },
  fogDensityDay: 0.00038,
  buggy: {
    length: 3.8, width: 2.2, height: 2.1, topSpeed: 18.3, boostSpeed: 24.4, limpSpeed: 5,
    accel: 5.2, brake: 14, boostDrain: 9, saltBonus: 1.15, windBonus: 1.4, windSeconds: 3,
    pitchAccelDeg: 3.5, pitchBrakeDeg: -4, rollMaxDeg: 7, slopeHeavyDeg: 18, slopeBlockDeg: 34
  },
  foot: { walk: 6.5, sprint: 11.0, accelTime: 0.18, jumpVy: 9.2, gravity: 22, step: 0.85, height: 2.0, surveyorScaleInBuggy: 1.18 },
  camera: { fov: 54, fovBoost: 60, buggyDist: 9.2, buggyHeight: 3.9, lookUp: 2.8, lookAhead: 18, footDist: 5.8, footHeight: 2.7, shoulder: 0.9 },
  solar: { sunlitRate: 6, shadowRate: -5.5, boostRate: -9, startBattery: 84 },
  score: { beacon: 600, beaconFirst: 500, waystone: 250, cairn: 150, shortcut: 300, ignition: 1500 }
};
var BIOMES = [
  { id: 'harbor', name: 'SUNCOAST HARBOR', x0: -420, x1: 480, z0: 320, z1: 980, elev: [2, 38], ground: '#F2E2C4', accent: '#D95B38' },
  { id: 'canyon', name: 'AMBER CANYON', x0: -1020, x1: -240, z0: -340, z1: 520, elev: [6, 92], ground: '#C85A34', accent: '#E89B4B' },
  { id: 'salt', name: 'MIRROR SALT FLATS', x0: -940, x1: -140, z0: -960, z1: -280, elev: [1.5, 10], ground: '#F3F7F5', accent: '#35C8D8' },
  { id: 'ridge', name: 'EMERALD PINE RIDGE', x0: 220, x1: 1000, z0: -820, z1: 440, elev: [24, 112], ground: '#56A65A', accent: '#1E5941' },
  { id: 'caldera', name: 'OBSIDIAN CALDERA', cx: 0, cz: -220, radius: 300, elev: [55, 145], ground: '#3E4454', accent: '#F5B82E' }
];
// 7 landmarks: coordinates, base elevation and height are exact design values.
var LANDMARKS = [
  { id: 'harbor', name: 'Harbor Sundial Gate', short: 'Harbor Sundial', x: 0, z: 740, baseY: 14, height: 48, beacon: 1, kind: 'sundial' },
  { id: 'arch', name: 'Terracotta Sky-Arch', short: 'Terracotta Arch', x: -560, z: 420, baseY: 36, height: 62, beacon: 2, kind: 'skyarch' },
  { id: 'astrolabe', name: 'Astrolabe Spire', short: 'Astrolabe Spire', x: 520, z: 340, baseY: 48, height: 78, beacon: 3, kind: 'astrolabe' },
  { id: 'mills', name: 'Twin Aqueduct Mills', short: 'Aqueduct Mills', x: 660, z: -360, baseY: 72, height: 68, beacon: 4, kind: 'mills' },
  { id: 'lighthouse', name: 'Salt-Mirror Lighthouse', short: 'Salt Lighthouse', x: -640, z: -540, baseY: 6, height: 84, beacon: 5, kind: 'lighthouse' },
  { id: 'monolith', name: 'Canyon Monolith Bridge', short: 'Canyon Monolith', x: -720, z: -40, baseY: 54, height: 64, beacon: 6, kind: 'monolith' },
  { id: 'crown', name: 'Great Heliostat Crown', short: 'Crown', x: 0, z: -220, baseY: 145, height: 110, beacon: 0, kind: 'crown' }
];
// 18 waystone relics, 4.5 m turquoise monoliths at scenic edges.
var WAYSTONES = [
  [-120, 860], [210, 700], [430, 560], [-330, 640], [-700, 470], [-620, 180],
  [-760, -160], [-520, -420], [-820, -700], [-300, -760], [90, -640], [420, -560],
  [700, -120], [610, 90], [760, 300], [400, 520], [-90, 300], [150, -60]
].map(function (p, i) { return { id: i + 1, x: p[0], z: p[1], height: 4.5 }; });
// 6 roadside sun-cairns: full charge + reveal shortcut line on the atlas.
var SUN_CAIRNS = [
  [60, 800], [-420, 500], [-680, 120], [-460, -470], [560, 40], [180, -300]
].map(function (p, i) { return { id: i + 1, x: p[0], z: p[1] }; });
// 3 wind-boost gates on the Pine Wind-Ridge shortcut.
var WIND_GATES = [[565, 140], [610, -40], [645, -230]].map(function (p, i) { return { id: i + 1, x: p[0], z: p[1] }; });
var SHORTCUT_ROUTES = [
  { id: 'shadow', name: 'Amber Shadow Cut', label: 'SHADOW CUT', from: 'arch', to: 'monolith', endX: -720, endZ: -40, length: 460, sunLength: 940, solar: -28, sunSolar: 18, sunLabel: 'SUN RIM ROAD' },
  { id: 'salt', name: 'Salt-Brine Sprint', label: 'SALT-BRINE SPRINT', from: 'lighthouse', to: 'crown', endX: -220, endZ: -240, length: 510, sunLength: 1040, solar: 12, sunSolar: 18, sunLabel: 'NORTH SUN ROAD' },
  { id: 'wind', name: 'Pine Wind-Ridge', label: 'PINE WIND-RIDGE', from: 'astrolabe', to: 'mills', endX: 660, endZ: -360, length: 640, sunLength: 980, solar: 18, sunSolar: 18, sunLabel: 'VALLEY SUN ROAD' }
];
function landmarkById(id) { for (var i = 0; i < LANDMARKS.length; i++) if (LANDMARKS[i].id === id) return LANDMARKS[i]; return null; }
function beaconLandmarks() { return LANDMARKS.filter(function (l) { return l.beacon > 0; }); }
window.SOLSPAN.config = SOLSPAN_CONFIG;
window.SOLSPAN.BIOMES = BIOMES; window.SOLSPAN.LANDMARKS = LANDMARKS;
window.SOLSPAN.WAYSTONES = WAYSTONES; window.SOLSPAN.SUN_CAIRNS = SUN_CAIRNS;
window.SOLSPAN.WIND_GATES = WIND_GATES; window.SOLSPAN.SHORTCUT_ROUTES = SHORTCUT_ROUTES;
