window.SOLSPAN = window.SOLSPAN||{};
  function mkMat(o){o = o||{}; if (o.roughness==null)o.roughness = 0.88;
  if (o.metalness==null)o.metalness = 0.04; return new THREE.MeshStandardMaterial(o); }
  function threeFactory(kind, name){return function (){var C = THREE[name+kind];
  return new C(...arguments); }; }
  var mkBasic = threeFactory('Material', 'MeshBasic'), mkLambert = threeFactory('Material', 'MeshLambert'),
  mkPhong = threeFactory('Material', 'MeshPhong'), cylinderGeo = threeFactory('Geometry', 'Cylinder'),
  boxGeo = threeFactory('Geometry', 'Box'), sphereGeo = threeFactory('Geometry', 'Sphere'),
  coneGeo = threeFactory('Geometry', 'Cone'), icoGeo = threeFactory('Geometry', 'Icosahedron'),
  torusGeo = threeFactory('Geometry', 'Torus'), planeGeo = threeFactory('Geometry', 'Plane'),
  circleGeo = threeFactory('Geometry', 'Circle'), octaGeo = threeFactory('Geometry', 'Octahedron');
  var PI = Math.PI;
  function meshOf(geo, mat){return new THREE.Mesh(geo, mat); }
  function groupOf(name){var g = new THREE.Group(); if (name)g.name = name; return g; }
  function colorOf(c){return new THREE.Color(c); }
  function exportS(o){Object.assign(window.SOLSPAN, o); }
  function setAttr(geo, name, arr, size){geo.setAttribute(name, new THREE.Float32BufferAttribute(arr, size)); }
  function el(id){return document.getElementById(id); }
 var SOLSPAN_CONFIG = {bannerMain:'ALIGN 6 SUN-BEACONS TO LIGHT THE HORIZON',
  bannerSubShort:'SUN ROADS CHARGE · SHADOW CUTS SAVE TIME · BUGGY + FOOT + GLIDER', worldSize:2400,
  spawn:{x:0, z:910, y:12}, crown:{x:0, z:-220, baseY:145, height:110}, palette:{fogDay:'#D9AC72', fogDusk:'#8F665D', harborStone:'#D9B98A', harborRoof:'#D95B38', canyonWall:'#9A4E28', canyonTerrace:'#BE6E38',
  saltPool:'#4E9DB4', ridgeCliff:'#EAE4D6',
  basalt:'#463C34', brass:'#F5B82E', beaconIdle:'#38E8FF',
  buggy:'#C46B33', buggyCream:'#E2D7C1', batteryLed:'#2AF5D2'},
  light:{hemiSky:'#4A86D8', hemiGround:'#C08A52', hemiIntensity:0.34, sun:'#FFE2A8', sunIntensity:2.55, shadowMap:1024, shadowRadius:78},
  fogDensityDay:0.00050, buggy:{topSpeed:18.3, boostSpeed:24.4, limpSpeed:5, accel:5.2, brake:14,
  boostDrain:9, saltBonus:1.15, windBonus:1.4, windSeconds:3, slopeHeavyDeg:18,
  slopeBlockDeg:34}, foot:{walk:6.5, sprint:11.0, jumpVy:9.2, gravity:22, surveyorScaleInBuggy:1.16}, camera:{fov:49, fovBoost:60, buggyDist:9.2, buggyHeight:3.9, lookUp:2.8, lookAhead:18, footDist:5.8,
  footHeight:2.7, shoulder:0.9}, solar:{sunlitRate:8, driftRate:3, eclipseRate:-1, corridorRate:12, shadowRate:-5, boostRate:-9,
  startBattery:84, cycleSeconds:120}, score:{beacon:600, beaconFirst:500, waystone:250, cairn:150, shortcut:300, ignition:1500}};
  var CFG = SOLSPAN_CONFIG; var BIOMES = [{id:'harbor', name:'SUNCOAST HARBOR'}, {id:'canyon', name:'AMBER CANYON'}, {id:'salt', name:'MIRROR SALT FLATS'}, {id:'ridge',
  name:'EMERALD PINE RIDGE'}, {id:'caldera', name:'OBSIDIAN CALDERA'}];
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
  }function beaconLandmarks(){return LANDMARKS.filter(function (l){return l.beacon>0; }); }exportS({config:SOLSPAN_CONFIG, BIOMES, LANDMARKS, WAYSTONES, SUN_CAIRNS, WIND_GATES,
  SHORTCUT_ROUTES}); 