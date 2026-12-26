var S = window.SOLSPAN; function part(geo, color, x, y, z){var m = meshOf(geo, mkMat({color, map:S.grainTex(), bumpMap:S.grainTex(), bumpScale:0.02, roughness:0.82, metalness:0.05}));
  m.position.set(x, y, z); m.castShadow = true; return m; }function buildTraveler(cfg){cfg = cfg||{}; var coat = cfg.coat||'#29536E', scarfC = cfg.scarf||'#D99B3C';
  var rig = groupOf(); rig.name = 'Traveler';
  function add(geo, color, x, y, z, parent){var m = part(geo, color, x||0, y||0, z||0);
  (parent||rig).add(m); return m; }
  function lathe(pts, seg){return new THREE.LatheGeometry(pts.map(function (q){
  return new THREE.Vector2(q[0], q[1]); }), seg||28); }
  var ao = meshOf(circleGeo(0.32, 14),
  mkBasic({color:'#1A1E26', transparent:true, opacity:0.22, depthWrite:false}));
  ao.rotation.x = -PI/2; ao.position.y = 0.025; rig.add(ao);
  var robe = add(lathe([[.26,.30],[.19,.48],[.145,.64],[.125,.80],[.14,.92],[.165,1.04],[.24,1.17],[.27,1.27],[.19,1.35],[.105,1.40]]), coat);
  add(cylinderGeo(0.170, 0.175, 0.07, 14), '#4A3222', 0, 0.85, 0);
  add(boxGeo(0.09, 0.06, 0.03), '#D9A74A', 0, 0.85, -0.175);
  robe.scale.set(1.06,1,.74);robe.rotation.z=.035;
  var collar = add(torusGeo(0.155, 0.05, 8, 18), scarfC, 0, 1.35, 0); collar.rotation.x = PI/2;
  [-1, 1].forEach(function (sg){var coatTail = add(boxGeo(0.17, 0.54, 0.035), coat, sg*0.10, 0.58, 0.19);
  coatTail.rotation.x = 0.24; coatTail.rotation.z = sg*0.09;
  add(boxGeo(0.11, 0.16, 0.08), '#6E4A2E', sg*0.23, 0.81, 0.04); }); var scarf = add(lathe([[.17, 1.22], [.16, 1.30], [.13, 1.38], [.12, 1.42]]), scarfC);
  var tails = [];
  [-0.13, 0.13].forEach(function (tx){var tail = add(planeGeo(0.17, 0.72), scarfC, tx, 1.10, 0.30);
  tail.material.side = THREE.DoubleSide; tail.rotation.set(.22,0,tx*1.4); tails.push(tail); });
  var legs = [], arms = [], elbows = [];
  [-1, 1].forEach(function (sg){var leg = groupOf(); leg.position.set(sg*0.115, 0.72, 0); rig.add(leg);
  add(cylinderGeo(0.092, 0.072, 0.60, 10), cfg.pants||'#4A3B2E', 0, -0.28, 0, leg);
  add(cylinderGeo(0.084, 0.090, 0.17, 10), '#7A5A3E', 0, -0.47, 0, leg);
  add(boxGeo(0.13, 0.12, 0.28), '#3B2920', 0, -0.64, -0.035, leg);
  add(sphereGeo(0.055, 8, 6), '#3B2920', 0, -0.66, -0.12, leg); leg.rotation.set(sg*.20,0,sg*.13); legs.push(leg);
  var arm = groupOf(); arm.position.set(sg*0.26, 1.28, 0); rig.add(arm);
  add(sphereGeo(0.105, 10, 8), coat, 0, 0, 0, arm);
  add(cylinderGeo(0.088, 0.066, 0.28, 10), coat, 0, -0.14, 0, arm);
  var elbow = groupOf(); elbow.position.y = -0.28; arm.add(elbow);
  add(sphereGeo(0.045, 8, 8), coat, 0, 0, 0, elbow);
  add(cylinderGeo(0.068, 0.052, 0.26, 10), coat, 0, -0.13, 0, elbow);
  add(cylinderGeo(0.075, 0.075, 0.08, 10), scarfC, 0, -0.24, 0, elbow);
  add(sphereGeo(0.060, 8, 8), '#C98A5E', 0, -0.28, 0, elbow);
  arm.rotation.set(.10+sg*.34,0,sg*.42);elbow.rotation.x=.78+sg*.42; arms.push(arm); elbows.push(elbow); });
  add(cylinderGeo(0.072, 0.082, 0.09, 10), '#D8AA85', 0, 1.38, 0);
  var head = add(sphereGeo(0.176, 18, 14), '#B87A4E', 0, 1.54, 0);
  head.scale.set(0.90, 1.10, 0.94);
  var nose = add(coneGeo(0.035, 0.10, 8), '#B87A4E', 0, 1.51, -0.19); nose.rotation.x = -PI/2;
  var hair = add(sphereGeo(.168,12,9),'#432',0,1.58,.070);
  hair.scale.set(0.94, 0.96, 0.92);
  add(cylinderGeo(0.168, 0.168, 0.025, 14), '#3D2B22', 0, 1.55, 0);
  [-0.068, 0.068].forEach(function (lx){
  var ring = add(torusGeo(.056,.014,6,16),'#FC6', lx, 1.55, -0.165);
  var lens = add(circleGeo(.043,16),'#2BC', lx, 1.55, -0.169);
  lens.material.metalness = 0.4; lens.material.roughness = 0.15; lens.material.side = THREE.DoubleSide; });
  var hat = add(lathe([[.275,1.57],[.23,1.615],[.135,1.66],[.10,1.82],[.05,1.90],[.001,1.92]], 24),
  cfg.hat||'#D4B983');
  hat.rotation.z=.15; if (cfg.hatScale)hat.scale.set(cfg.hatScale, 1, cfg.hatScale);
  add(cylinderGeo(0.132, 0.132, 0.05, 14), scarfC, 0, 1.66, 0);
  var pack = add(sphereGeo(0.27, 14, 11), '#B8843E', 0, 1.04, 0.22); pack.scale.set(.66, .90, .40);
  var roll = add(cylinderGeo(0.09, 0.09, 0.38, 10), '#E8C84E', 0, 1.31, 0.24);
  roll.rotation.z = PI/2;
  var flap = add(boxGeo(0.36, 0.22, 0.05), '#5E3A1E', 0, 1.17, 0.32); flap.rotation.x = 0.18; var strap=add(boxGeo(.09,.62,.035),'#4A3222',0,1.08,.25); strap.rotation.z=.65;
  [-0.11, 0.11].forEach(function (sx){add(boxGeo(0.06, 0.44, 0.03), '#4A3222', sx, 1.02, 0.345); });
  add(cylinderGeo(0.07, 0.07, 0.20, 10), '#2E7A8A', 0.27, 0.90, 0.17);
  add(boxGeo(0.10, 0.14, 0.10), '#F2C96B', 0.23, 0.94, 0.24);
  var staffParts = [];
  if (cfg.staff!==false){var staff = add(cylinderGeo(0.022, 0.022, 1.68, 6), '#5E422C', 0.42, 0.86, -0.06);
  var sring = add(torusGeo(0.07, 0.018, 6, 14), '#D6A549', 0.56, 1.70, -0.06);
  var gem = add(octaGeo(0.045), '#E8B955', 0.56, 1.70, -0.06);
  staff.rotation.z=-.17; staffParts = [staff, sring, gem]; }
  rig.traverse(function (o){o.castShadow = true; }); ao.castShadow = false;
  rig.userData = {legs, arms, elbows, scarf, tails, robe,
  staffParts}; return rig; }
  function travelerGeometry(cfg){var rig = buildTraveler(cfg); rig.updateMatrixWorld(true);
  var parts = []; rig.traverse(function (o){if (!o.isMesh||o.name==='SolarGliderWings')return;
  var g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
  parts.push({geo:g, color:'#'+o.material.color.getHexString()}); });
  return mergeGeo(parts); }
  function createPlayerRig(){var rig = buildTraveler({coat:'#D95A2B', scarf:'#D99B3C', hat:'#8A5A2E'});
  rig.name = 'Surveyor';
  var glider = groupOf(); glider.name = 'SolarGliderWings';
  var pos = [], col = [], idx = [], vi = 0;
  [-1, 1].forEach(function (sg){var cols=['#F0A838','#D96A24','#8A3418'];
  for (var k = 0; k<3; k++){var x0 = sg*(0.12+k*0.92), x1 = sg*(1.04+k*0.92);
  var y0 = 0.04+k*0.11, y1 = 0.15+k*0.11, zf = -1.06+k*0.60, zb = 0.72-k*0.20;
  pos.push(0, 0.14, -0.72, x0, y0+.07, zf, x0, y0, zb, x1, y1+.07, zf+0.44, x1, y1, zb-0.10);
  var c = colorOf(cols[k]);
  for (var q = 0; q<5; q++)col.push(c.r*(.90+q*.03), c.g*(.90+q*.03), c.b*(.90+q*.03));
  if (sg>0)idx.push(vi, vi+1, vi+3, vi+1, vi+2, vi+4, vi+1, vi+4, vi+3);
  else idx.push(vi, vi+3, vi+1, vi+1, vi+4, vi+2, vi+1, vi+3, vi+4);
  vi+=5; }
  var rib = part(cylinderGeo(0.034, 0.040, 1.80, 6), '#6E4526', sg*1.05, 0.14, -0.20);
  rib.rotation.z = sg*(PI/2-0.14); rib.rotation.y = -sg*0.30; glider.add(rib);
  var streamer = part(planeGeo(0.11, 0.46), '#E85A24', sg*2.85, 0.22, 0.72);
  streamer.material.side = THREE.DoubleSide; streamer.rotation.x = 1.25; glider.add(streamer); });
  var wingGeo = new THREE.BufferGeometry();
  setAttr(wingGeo, 'position', pos, 3);
  setAttr(wingGeo, 'color', col, 3); var wuv=[]; for (var wi=0;wi<pos.length;wi+=3)wuv.push(pos[wi]/6+.5,pos[wi+2]/2+.5); setAttr(wingGeo,'uv',wuv,2); var wtx=S.grainTex().clone(); wtx.repeat.set(3,3); wtx.needsUpdate=true;
  wingGeo.setIndex(idx); wingGeo.computeVertexNormals();
  var wing = meshOf(wingGeo, mkMat({vertexColors:true,side:2,roughness:.75,emissive:'#431C08'})); wing.castShadow = true; glider.add(wing);
  var bar = part(cylinderGeo(0.04, 0.04, 1.5, 6), '#4E3524', 0, -0.40, -0.42);
  bar.rotation.z = PI/2; glider.add(bar);
  [-0.22, 0.22].forEach(function (sx){var st = part(cylinderGeo(0.025, 0.025, 0.78, 5),
  '#4A3222', sx, -0.34, -0.18); st.rotation.x = 0.62; glider.add(st); });
  glider.position.set(0, 1.88, 0.08); glider.visible = false; rig.add(glider);
  var rings = [0.28, 0.14].map(function (op, i){var ring = meshOf(
  torusGeo(1.15+i*0.30, 0.035, 8, 40), mkBasic({color:'#FFE2A8',
  transparent:true, opacity:op, blending:THREE.AdditiveBlending, depthWrite:false}));
  ring.castShadow = ring.receiveShadow = false; ring.rotation.x = PI/2+0.92; ring.position.set(0, -0.97-i*0.2, -1.27); ring.visible = false; rig.add(ring); return ring; });
  rig.userData.glider = glider; rig.userData.thermalRings = rings;
  rig.userData.thermalRing = rings[0]; return rig; }
  function poseSeatedDriver(rig){rig.position.set(0, 0.48, 0.52);
  rig.scale.setScalar(CFG.foot.surveyorScaleInBuggy); rig.rotation.set(0, 0, 0);
  rig.userData.legs.forEach(function (leg, li){leg.rotation.set(1.35, 0, li?-0.06:0.06); });
  rig.userData.arms.forEach(function (arm, ai){arm.rotation.set(1.02, 0, ai?0.30:-0.30); });
  rig.userData.elbows.forEach(function (el){el.rotation.x = 0.35; });
  rig.userData.staffParts.forEach(function (o){o.visible = false; }); }
  function resetStandingPose(rig){rig.userData.staffParts.forEach(function (o){o.visible = true; }); }
  function solarTex(){return S.canvasTex(128, function (c, n){c.fillStyle = '#1B3B52'; c.fillRect(0, 0, n, n); for (var x = 0; x<=n;
  x+=16){c.fillStyle = '#FFD24D'; c.fillRect(x, 0, 2, n); }for (var y = 0; y<=n; y+=16){c.fillStyle = '#7CD4EC'; c.fillRect(0, y, n, 2);
  }c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, 0, n, 26); }, 1, 1); }function spokeTex(){return S.canvasTex(128, function (c, n){c.fillStyle = '#2B2C30'; c.fillRect(0, 0, n, n);
  c.strokeStyle = '#C9B68E'; c.lineWidth = 9;
  for (var i = 0; i<8; i++){var a = i/8*PI*2; c.beginPath(); c.moveTo(64, 64);
  c.lineTo(64+Math.cos(a)*58, 64+Math.sin(a)*58); c.stroke(); }
  c.fillStyle = '#9E783D'; c.beginPath(); c.arc(64, 64, 17, 0, 7); c.fill(); }, 1, 1); }
  function createSolarBuggy(){var P = CFG.palette;
  var buggy = groupOf(); buggy.name = 'SOL4SolarSailBuggy'; var body = groupOf(); body.name = 'BuggyBody';
  body.position.y = 0.12; buggy.add(body); body.add(part(boxGeo(2.2, 0.55, 3.8), P.buggyCream, 0, 0.72, 0));
  var nose = part(boxGeo(2.0, 0.42, 1.35), P.buggy, 0, 0.98, -1.35);
  nose.rotation.x = -0.49; body.add(nose);
  var bumper = part(cylinderGeo(0.09, 0.09, 2.15, 8), '#9E783D', 0, 0.62, -2.02);
  bumper.rotation.z = PI/2; body.add(bumper); [-1.02,
  1.02].forEach(function (off){body.add(part(boxGeo(0.18, 0.58, 2.2), P.buggyCream, off, 1.02, 0.35)); });
  body.add(part(boxGeo(1.15, 0.85, 0.28), '#6B4E37', 0, 1.28, 1.05)); [-0.65, 0.65].forEach(function (hx){var headlamp = meshOf(sphereGeo(0.17, 10, 8), mkBasic({color:'#FFF3B8'})); headlamp.position.set(hx, 0.88, -1.92); body.add(headlamp);
  var lring = part(torusGeo(0.21, 0.045, 6, 16), '#D6A549', hx, 0.88, -1.94); body.add(lring); }); body.add(part(boxGeo(1.15, 0.22, 0.95),
  '#24365E', 0, 0.98, 0.62)); var wheel2 = meshOf(torusGeo(0.22, 0.04, 8, 20),
  mkLambert({color:'#3E4454'})); wheel2.position.set(0, 1.58, 0.02); wheel2.rotation.x = -0.45; body.add(wheel2); var column = part(cylinderGeo(0.05, 0.07, 0.65, 7), '#3E4454', 0, 1.36, -0.24); column.rotation.x = 1.05; body.add(column);
  var sail = groupOf(); sail.position.set(0, 1.72, 1.98); sail.rotation.x = -0.3; body.add(sail); [-0.82,
  0.82].forEach(function (off){var panel = meshOf(boxGeo(1.05, 0.08, 1.05),
  mkLambert({map:solarTex()})); panel.position.set(off, 0, 0); panel.castShadow = true; sail.add(panel);
  sail.add(part(boxGeo(1.13, 0.05, 0.09), '#FFD24D', off, 0.03, -0.52)); sail.add(part(boxGeo(1.13, 0.05,
  0.09), '#FFD24D', off, 0.03, 0.52)); sail.add(part(boxGeo(0.07, 0.1, 1.02), '#7CD4EC', off, 0.02, 0)); });
  var sailTrim = part(boxGeo(2.42, 0.1, 0.16), P.brass, 0, 1.88, 1.52); sailTrim.rotation.x = -0.3; body.add(sailTrim);
  var leds = []; for (var i = 0; i<8; i++){var led = meshOf(boxGeo(0.2, 0.16, 0.06),
  mkBasic({color:P.batteryLed})); led.position.set(-0.84+i*0.24, 0.82, 1.94); body.add(led); leds.push(led);
  }var flagPole = part(cylinderGeo(0.035, 0.035, 1.7, 5), '#3E4454', 0.95, 1.9, 1.8); body.add(flagPole);
  var flag = meshOf(coneGeo(0.20, 0.72, 3), mkBasic({color:'#C94A38', side:THREE.DoubleSide})); flag.scale.z = 0.18; flag.rotation.z = PI/2;
  flag.position.set(1.32, 2.55, 1.8); flag.rotation.y = -0.25; body.add(flag); var wheels = []; [[-1.05, -1.32, true], [1.05, -1.32, true], [-1.05, 1.32, false],
  [1.05, 1.32, false]].forEach(function (w){var holder = groupOf(); holder.position.set(w[0], 0.52, w[1]);
  var tyre = meshOf(cylinderGeo(0.56, 0.56, 0.54, 20), mkMat({color:'#2B2C30', roughness:0.9}));
  tyre.rotation.z = PI/2; tyre.castShadow = true; holder.add(tyre); var hub = meshOf(cylinderGeo(0.27, 0.27, 0.58, 16),
  mkMat({map:spokeTex(), roughness:0.55, metalness:0.35})); hub.rotation.z = PI/2; holder.add(hub); buggy.add(holder);
  wheels.push({holder, tyre, front:w[2]}); }); [-1.05, 1.05].forEach(function (fx){[-1.32,
  1.32].forEach(function (fz){var fender = meshOf(torusGeo(0.68, 0.13, 8, 18, PI),
  mkMat({color:P.buggyCream, roughness:0.8})); fender.position.set(fx, 0.56, fz); fender.rotation.y = PI/2;
  fender.castShadow = true; body.add(fender); }); }); var rollBar = meshOf(torusGeo(0.92, 0.09, 8, 20, PI),
  mkMat({color:'#4A3E35', roughness:0.6, metalness:0.4})); rollBar.position.set(0, 1.18, 0.92); rollBar.castShadow = true; body.add(rollBar);
  [-0.72, 0.72].forEach(function (sx){var strut = part(cylinderGeo(0.055, 0.055, 1.35, 6),
  '#4A3E35', sx, 1.72, 1.42); strut.rotation.x = 0.95; body.add(strut); });
  var flames = []; [-0.55, 0.55].forEach(function (fx){var flame = meshOf(coneGeo(0.34, 2.1, 10),
  mkBasic({color:'#FFB82E', transparent:true, opacity:0.9, blending:THREE.AdditiveBlending, depthWrite:false}));
  flame.position.set(fx, 0.68, 2.95); flame.rotation.x = PI/2; flame.visible = false; body.add(flame); flames.push(flame); });
  var dust = []; for (var d = 0; d<4; d++){var puff = meshOf(sphereGeo(0.65, 8, 6),
  mkBasic({color:'#E8C996', transparent:true, opacity:0})); puff.visible = false; buggy.add(puff);
  dust.push({mesh:puff, life:0}); }buggy.userData = {body, wheels, leds, sail, flag, dust, dustIndex:0,
  flames, steering:wheel2}; return buggy; }function createPlayerState(){return{mode:'buggy', x:CFG.spawn.x, z:CFG.spawn.z,
  y:CFG.spawn.y, yaw:0, speed:0, steer:0, vy:0, grounded:true, walkPhase:0, buggyX:CFG.spawn.x,
  buggyZ:CFG.spawn.z, buggyYaw:0, battery:CFG.solar.startBattery, batteryCap:100, windTimer:0, aimBeacon:null,
  aimAngle:0, displaySpeedKmh:null, displayBattery:null, displayRate:null, gliding:false, glideSpeed:0, thermalRate:0, sunSurge:false,
  beamCorridor:null, routeAssist:false}; }function slopeAhead(x, z, yaw){var fx = Math.sin(yaw), fz = -Math.cos(yaw);
  var h0 = hAt(x, z), h1 = hAt(x+fx*7, z+fz*7); return Math.atan2(h1-h0, 7)*180/PI; }function updateBuggyPhysics(state,
  input, dt, upgrades){var B = CFG.buggy; var top = B.topSpeed*(upgrades&&upgrades.speed?1.12:1); if (S.biomeAt(state.x,
  state.z).id==='salt')top*=B.saltBonus; if (state.windTimer>0){top*=B.windBonus; state.windTimer-=dt;
  }if (state.sunSurge)top = Math.max(top*1.25, 110/3.6); var boosting = input.shift&&input.forward&&state.battery>0;
  if (boosting)top = Math.max(top, B.boostSpeed*(upgrades&&upgrades.speed?1.12:1)); if (state.battery<=0)top = Math.min(top, B.limpSpeed);
  var slope = slopeAhead(state.x, state.z, state.yaw); if (input.forward)state.speed+=B.accel*dt*(slope>B.slopeHeavyDeg?0.45:1);
  else if (input.back)state.speed-=(state.speed>0.5?B.brake:B.accel*0.7)*dt; else state.speed-=state.speed*0.55*dt;
  if (input.space)state.speed-=state.speed*2.4*dt; state.speed-=Math.sin(slope*PI/180)*4.2*dt; state.speed = Math.max(-7,
  Math.min(top, state.speed)); if (slope>B.slopeBlockDeg&&state.speed>0)state.speed = Math.min(state.speed, 1.2);
  var steerTarget = (input.left?-1:0)+(input.right?1:0); state.routeAssist = false;
  if (!steerTarget&&input.shift&&input.forward&&state.assistX!=null&&Math.abs(state.speed)>2){var wantYaw = Math.atan2(state.assistX-state.x, -(state.assistZ-state.z)); var yawDiff = Math.atan2(Math.sin(wantYaw-state.yaw), Math.cos(wantYaw-state.yaw)); if (Math.abs(yawDiff)<0.45){steerTarget = Math.max(-1, Math.min(1, yawDiff*2.2)); state.routeAssist = true; }}state.steer+=(steerTarget-state.steer)*Math.min(1, dt*7); if (Math.abs(state.speed)>0.2){state.yaw+=state.steer*dt*1.05*Math.sign(state.speed)*Math.min(1, Math.abs(state.speed)/9); }state.x+=Math.sin(state.yaw)*state.speed*dt; state.z+=-Math.cos(state.yaw)*state.speed*dt; state.x = Math.max(-1150, Math.min(1150, state.x)); state.z = Math.max(-1150, Math.min(1150, state.z)); state.y = hAt(state.x, state.z); state.buggyX = state.x; state.buggyZ = state.z; state.buggyYaw = state.yaw; state.boosting = boosting; return state; }function deployGlider(state){if (state.mode!=='foot'||(!state.gliding&&state.grounded))return false; state.gliding = !state.gliding; if (state.gliding){state.glideSpeed = Math.max(13, Math.abs(state.speed)); state.vy = Math.max(state.vy, -1.5); }return true; }function updateFootPhysics(state, input, dt, camYaw, missions){var F = CFG.foot; if (state.gliding){if (input.left)state.yaw-=1.05*dt; if (input.right)state.yaw+=1.05*dt; state.glideSpeed+=((input.forward?4.5:0)-(input.back?5:0))*dt; state.glideSpeed = Math.max(10, Math.min(24, state.glideSpeed)); var corridor = missions&&S.beamCorridorAt?S.beamCorridorAt(missions, state.x, state.z):null; state.thermalRate = corridor?14:0; var targetVy = corridor?5.5:-2.3; state.vy+=(targetVy-state.vy)*Math.min(1, dt*1.8); state.x+=Math.sin(state.yaw)*state.glideSpeed*dt; state.z+=-Math.cos(state.yaw)*state.glideSpeed*dt; state.x = Math.max(-1150, Math.min(1150, state.x)); state.z = Math.max(-1150, Math.min(1150, state.z)); state.y+=state.vy*dt; state.speed = state.glideSpeed; state.walkPhase+=dt*2; var gGround = hAt(state.x, state.z); if (state.y<=gGround+0.05){state.y = gGround; state.vy = 0; state.grounded = true; state.gliding = false; state.speed = 0; }else state.grounded = false; return state; }var speed = input.shift?F.sprint:F.walk; var mx = (input.right?1:0)-(input.left?1:0); var mz = (input.back?1:0)-(input.forward?1:0); var len = Math.hypot(mx, mz); if (len>0){mx/=len; mz/=len; var sin = Math.sin(camYaw), cos = Math.cos(camYaw); var wx = mx*cos-mz*sin, wz = -mx*sin-mz*cos; wx = Math.sin(camYaw)*(-mz)+Math.cos(camYaw)*mx; wz = -Math.cos(camYaw)*(-mz)+Math.sin(camYaw)*mx; state.x+=wx*speed*dt; state.z+=wz*speed*dt; state.yaw = Math.atan2(wx, -wz); state.walkPhase+=dt*speed*1.55; state.speed = speed; }else state.speed = 0; state.x = Math.max(-1150, Math.min(1150, state.x)); state.z = Math.max(-1150, Math.min(1150, state.z)); var ground = hAt(state.x, state.z); if (state.terraceY!=null&&Math.hypot(state.x-state.terraceX, state.z-state.terraceZ)<17){ground = Math.max(ground, state.terraceY); }if (input.space&&state.grounded){state.vy = F.jumpVy; state.grounded = false; }if (!state.grounded||state.y>ground+0.02){state.vy-=F.gravity*dt; state.y+=state.vy*dt; if (state.y<=ground){state.y = ground; state.vy = 0; state.grounded = true; }}else {state.y = ground; state.vy = 0; state.grounded = true; }return state; }function toggleMountMode(state){if (state.mode==='buggy'){if (Math.abs(state.speed)*3.6>=20)return false; state.mode = 'foot'; state.x+=Math.cos(state.yaw)*-2.4; state.z+=Math.sin(state.yaw)*-2.4; state.y = hAt(state.x, state.z); state.speed = 0; return true; }if (Math.hypot(state.x-state.buggyX, state.z-state.buggyZ)<=6){state.mode = 'buggy'; state.x = state.buggyX; state.z = state.buggyZ; state.yaw = state.buggyYaw; state.y = hAt(state.x, state.z); state.speed = 0; return true; }return false; }function recoverToRoad(state){var n = S.nearestRoadPoint(state.x, state.z); state.x = n.x; state.z = n.z; state.y = hAt(n.x, n.z); state.speed = 0; state.vy = 0; state.grounded = true; if (state.mode==='buggy'){state.buggyX = n.x; state.buggyZ = n.z; }state.battery = Math.max(0, state.battery-10); return n; }function summonBuggy(state){var n = S.nearestRoadPoint(state.x, state.z); state.buggyX = n.x; state.buggyZ = n.z; state.buggyYaw = state.yaw; return n; }function syncPlayerMeshes(state, rig, buggy, time){var u = buggy.userData;
  var cy = Math.cos(state.buggyYaw), sy = Math.sin(state.buggyYaw), grounds = [];
  [[-1.05, -1.32], [1.05, -1.32], [-1.05, 1.32], [1.05, 1.32]].forEach(function (w){
  var wx = state.buggyX+w[0]*cy+w[1]*sy, wz = state.buggyZ-w[0]*sy+w[1]*cy;
  grounds.push(S.roadSurfaceY(wx, wz)); });
  var gAvg = (grounds[0]+grounds[1]+grounds[2]+grounds[3])/4;
  var gFront = (grounds[0]+grounds[1])/2, gRear = (grounds[2]+grounds[3])/2;
  var gLeft = (grounds[0]+grounds[2])/2, gRight = (grounds[1]+grounds[3])/2;
  var pitch = THREE.MathUtils.clamp(Math.atan2(gFront-gRear, 2.64), -0.65, 0.65);
  var roll = THREE.MathUtils.clamp(Math.atan2(gRight-gLeft, 2.1), -0.65, 0.65);
  var need = 0;
  [[-1.05, -1.32], [1.05, -1.32], [-1.05, 1.32], [1.05, 1.32]].forEach(function (w, i){
  need = Math.max(need, grounds[i]-(gAvg-w[1]*Math.tan(pitch)+w[0]*Math.tan(roll))); });
  buggy.rotation.order = 'YXZ';
  buggy.rotation.set(pitch, state.buggyYaw, roll);
  buggy.position.set(state.buggyX, gAvg+0.02+Math.min(0.28, Math.max(0, need-0.03)*0.45), state.buggyZ);
  if (u.steering)u.steering.rotation.z = -state.steer*0.85; u.body.rotation.x = state.mode==='buggy'&&state.speed>1?-0.03:0;
  u.body.rotation.z = state.mode==='buggy'?-state.steer*Math.min(1, Math.abs(state.speed)/18)*0.08:0; u.wheels.forEach(function (w){w.tyre.rotation.x+=(state.mode==='buggy'?state.speed:0)*0.016/0.52; if (w.front)w.holder.rotation.y = state.steer*0.42; }); var lit = Math.round(state.battery/state.batteryCap*8); u.leds.forEach(function (led, i){led.material.color.set(i<lit?'#2AF5D2':'#274B4A'); }); u.sail.rotation.x = state.mode==='foot'?-0.95:-0.3-(state.charging?0.12:0); u.flag.rotation.y = Math.sin(time*6)*0.4; if (u.flames)u.flames.forEach(function (fl){fl.visible = !!state.boosting; fl.scale.set(1, 1+Math.sin(time*31)*0.22, 1); }); if (state.mode==='buggy'){if (rig.parent!==u.body)u.body.add(rig); poseSeatedDriver(rig); }else {resetStandingPose(rig);if (rig.parent!==S.scene)S.scene.add(rig); rig.position.set(state.x, state.y, state.z); rig.scale.setScalar(state.rigScale||1); rig.rotation.set(0, state.yaw, 0); var swing = Math.sin(state.walkPhase)*Math.min(1, state.speed/6)*0.75; if (state.gliding){rig.rotation.x = -0.92; rig.userData.legs[0].rotation.x = -0.30; rig.userData.legs[1].rotation.x = -0.38;
  rig.userData.arms[0].rotation.set(2.05, 0, -0.38); rig.userData.arms[1].rotation.set(2.05, 0, 0.38);
  rig.userData.elbows.forEach(function (el){el.rotation.x = 0.18; });
  rig.userData.staffParts.forEach(function (o){o.visible = false; }); }
  else {rig.userData.legs[0].rotation.x = swing; rig.userData.legs[1].rotation.x = -swing;
  rig.userData.arms[0].rotation.set(state.aimBeacon?.95:-swing*.8,0,-.58);
  rig.userData.arms[1].rotation.set(state.aimBeacon?.10:.35+swing*.5,0,.34);
  rig.userData.elbows[0].rotation.x = state.aimBeacon?.30:.90; rig.userData.elbows[1].rotation.x = state.aimBeacon?.58:.34; }}if (rig.userData.glider)rig.userData.glider.visible = !!state.gliding&&state.mode==='foot'; if (rig.userData.thermalRings)rig.userData.thermalRings.forEach(function (ring, ri){
  ring.visible = !!state.gliding&&state.thermalRate>0; ring.rotation.z = time*(2.2-ri*0.5); });
  rig.userData.tails.forEach(function (tail, ti){tail.rotation.x = 0.18+Math.sin(time*7+ti)*0.14+
  Math.min(0.55, Math.abs(state.speed)*0.025); }); if (state.mode==='buggy'&&(Math.abs(state.speed)*3.6>25||Math.abs(state.steer)>0.7)){var puff = u.dust[u.dustIndex++%u.dust.length]; puff.life = 1; puff.mesh.visible = true; puff.mesh.position.set((Math.random()-0.5)*2, 0.5, 2.1); puff.mesh.scale.setScalar(0.7); }u.dust.forEach(function (p){if (p.life>0){p.life-=0.03; p.mesh.position.z+=0.12; p.mesh.position.y+=0.03; p.mesh.scale.multiplyScalar(1.04); p.mesh.material.opacity = Math.max(0, p.life*0.16); if (p.life<=0)p.mesh.visible = false; }}); }exportS({buildTraveler, travelerGeometry, createPlayerRig, createSolarBuggy, createPlayerState, updateBuggyPhysics, updateFootPhysics, toggleMountMode, recoverToRoad, summonBuggy, syncPlayerMeshes, deployGlider}); 