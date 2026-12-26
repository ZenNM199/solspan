window.SOLSPAN = window.SOLSPAN||{};
  function mkMat(o){o = o||{}; if (o.roughness==null)o.roughness = 0.88;
  if (o.metalness==null)o.metalness = 0.04; return new THREE.MeshStandardMaterial(o); }
  function mkBasic(o){return new THREE.MeshBasicMaterial(o); }
  function mkLambert(o){return new THREE.MeshLambertMaterial(o); }
  function mkPhong(o){return new THREE.MeshPhongMaterial(o); }
  function meshOf(geo, mat){var m = new THREE.Mesh(geo, mat);
  return m; }
  function groupOf(name){var g = new THREE.Group(); if (name)g.name = name; return g; }
  function colorOf(c){return new THREE.Color(c); }
  function cylinderGeo(a, b, h, seg, hs, open){return new THREE.CylinderGeometry(a, b, h, seg, hs, open); }
  function boxGeo(w, h, d){return new THREE.BoxGeometry(w, h, d); }
  function sphereGeo(r, w, h){return new THREE.SphereGeometry(r, w, h); }
  function coneGeo(r, h, seg){return new THREE.ConeGeometry(r, h, seg); }
  function icoGeo(r, detail){return new THREE.IcosahedronGeometry(r, detail); }
  function torusGeo(r, tube, a, b, arc){return new THREE.TorusGeometry(r, tube, a, b, arc); }
  function el(id){return document.getElementById(id); }
 var SOLSPAN_CONFIG = {bannerMain:'ALIGN 6 SUN-BEACONS TO LIGHT THE HORIZON',
  bannerSubShort:'SUN ROADS CHARGE · SHADOW CUTS SAVE TIME · BUGGY + FOOT + GLIDER', worldSize:2400, half:1200, islandRadius:1020, seaLevel:0,
  spawn:{x:0, z:910, y:12, yaw:0}, crown:{x:0, z:-220, baseY:145, height:110, peakY:255}, palette:{skyZenith:'#2C65A8',
  skyHorizon:'#B7D2E2', fogWarm:'#F2D8B2', fogDay:'#E3D4BC', duskZenith:'#283360', duskHorizon:'#DF7D46', fogDusk:'#8F665D', sea:'#2B7A8C',
  foam:'#D6C396', harborStone:'#F2E2C4', harborRoof:'#D95B38', harborTree:'#3B7A4A', canyonWall:'#B96A42', canyonTerrace:'#D18B5A',
  canyonShadow:'#3A355C', salt:'#CFC6B4', saltPool:'#87A8B5', ridgeGrass:'#6E8C4A', ridgePine:'#1E5941', ridgeCliff:'#EAE4D6',
  basalt:'#3E4454', brass:'#F5B82E', road:'#AE7530', roadEdge:'#B56E2C', beam:'#FFD859', beamCore:'#FFFCE6', beaconIdle:'#38E8FF',
  buggy:'#C46B33', buggyCream:'#E2D7C1', batteryLed:'#2AF5D2', robe:'#33526E', robeWhite:'#F2E2C4', sunHat:'#DEC078'},
  light:{hemiSky:'#78A9DF', hemiGround:'#B58E62', hemiIntensity:0.62, sun:'#FFE6B8', sunIntensity:2.30, shadowMap:1024, shadowRadius:78},
  fogDensityDay:0.00062, buggy:{length:3.8, width:2.2, height:2.1, topSpeed:18.3, boostSpeed:24.4, limpSpeed:5, accel:5.2, brake:14,
  boostDrain:9, saltBonus:1.15, windBonus:1.4, windSeconds:3, pitchAccelDeg:3.5, pitchBrakeDeg:-4, rollMaxDeg:7, slopeHeavyDeg:18,
  slopeBlockDeg:34}, foot:{walk:6.5, sprint:11.0, accelTime:0.18, jumpVy:9.2, gravity:22, step:0.85, height:2.0,
  surveyorScaleInBuggy:1.16}, camera:{fov:49, fovBoost:60, buggyDist:9.2, buggyHeight:3.9, lookUp:2.8, lookAhead:18, footDist:5.8,
  footHeight:2.7, shoulder:0.9}, solar:{sunlitRate:8, driftRate:3, eclipseRate:-1, corridorRate:12, shadowRate:-5, boostRate:-9,
  startBattery:84, cycleSeconds:120}, score:{beacon:600, beaconFirst:500, waystone:250, cairn:150, shortcut:300, ignition:1500}};
  var CFG = SOLSPAN_CONFIG; var BIOMES = [{id:'harbor', name:'SUNCOAST HARBOR', x0:-420, x1:480, z0:320, z1:980}, {id:'canyon', name:'AMBER CANYON', x0:-1020,
  x1:-240, z0:-340, z1:520}, {id:'salt', name:'MIRROR SALT FLATS', x0:-940, x1:-140, z0:-960, z1:-280}, {id:'ridge',
  name:'EMERALD PINE RIDGE', x0:220, x1:1000, z0:-820, z1:440}, {id:'caldera', name:'OBSIDIAN CALDERA', cx:0, cz:-220, radius:300}];
  var LANDMARKS = [{id:'harbor', name:'Harbor Sundial Gate', short:'Harbor Sundial', x:0, z:740, baseY:14, height:48, beacon:1,
  kind:'sundial'}, {id:'arch', name:'Terracotta Sky-Arch', short:'Terracotta Arch', x:-560, z:420, baseY:36, height:62, beacon:2,
  kind:'skyarch'}, {id:'astrolabe', name:'Astrolabe Spire', short:'Astrolabe Spire', x:520, z:340, baseY:48, height:78, beacon:3,
  kind:'astrolabe'}, {id:'mills', name:'Twin Aqueduct Mills', short:'Aqueduct Mills', x:660, z:-360, baseY:72, height:68, beacon:4,
  kind:'mills'}, {id:'lighthouse', name:'Salt-Mirror Lighthouse', short:'Salt Lighthouse', x:-640, z:-540, baseY:6, height:84, beacon:5,
  kind:'lighthouse'}, {id:'monolith', name:'Canyon Monolith Bridge', short:'Canyon Monolith', x:-720, z:-40, baseY:54, height:64, beacon:6,
  kind:'monolith'}, {id:'crown', name:'Great Heliostat Crown', short:'Crown', x:0, z:-220, baseY:145, height:110, beacon:0, kind:'crown'}];
  var WAYSTONES = [[-120, 860], [210, 700], [430, 560], [-330, 640], [-700, 470], [-652, 212], [-760, -160], [-520, -420], [-820, -700],
  [-300, -760], [90, -640], [420, -560], [700, -120], [610, 90], [760, 300], [434, 512], [-90, 300], [150, -60]].map(function (p,
  i){return{id:i+1, x:p[0], z:p[1], height:4.5}; }); var SUN_CAIRNS = [[60, 800], [-420, 500], [-680, 120], [-460, -470], [560, 40], [180,
  -300]].map(function (p, i){return{id:i+1, x:p[0], z:p[1]}; }); var WIND_GATES = [[565, 140], [610, -40], [645, -230]].map(function (p,
  i){return{id:i+1, x:p[0], z:p[1]}; }); var SHORTCUT_ROUTES = [{id:'shadow', name:'Amber Shadow Cut', label:'SHADOW CUT', from:'arch',
  to:'monolith', endX:-720, endZ:-40, length:460, sunLength:940, solar:-28, sunSolar:18, sunLabel:'SUN RIM ROAD'}, {id:'salt',
  name:'Salt-Brine Sprint', label:'SALT-BRINE SPRINT', from:'lighthouse', to:'crown', endX:-220, endZ:-240, length:510, sunLength:1040,
  solar:12, sunSolar:18, sunLabel:'NORTH SUN ROAD'}, {id:'wind', name:'Pine Wind-Ridge', label:'PINE WIND-RIDGE', from:'astrolabe',
  to:'mills', endX:660, endZ:-360, length:640, sunLength:980, solar:18, sunSolar:18, sunLabel:'VALLEY SUN ROAD'}];
  function landmarkById(id){for (var i = 0; i<LANDMARKS.length; i++)if (LANDMARKS[i].id===id)return LANDMARKS[i]; return null;
  }function beaconLandmarks(){return LANDMARKS.filter(function (l){return l.beacon>0; }); }Object.assign(window.SOLSPAN,
  {config:SOLSPAN_CONFIG, BIOMES, LANDMARKS, WAYSTONES, SUN_CAIRNS, WIND_GATES,
  SHORTCUT_ROUTES}); 