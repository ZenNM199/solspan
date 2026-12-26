var S = window.SOLSPAN; var ROAD_WIDTH = 11; var ROAD_ROUTES = [{id:'sunring', name:'The Sun Ring', kind:'sun', closed:true, points:[[0,
  910], [0, 740], [170, 660], [345, 615], [520, 340], [640, 60], [660, -360], [430, -610], [90, -700], [-330, -680], [-640, -540], [-730,
  -300], [-720, -40], [-660, 240], [-560, 420], [-330, 640], [-120, 830]]}, {id:'caldera-south', name:'Caldera South Spiral', kind:'sun',
  closed:false, points:[[0, 120], [120, 40], [190, -90], [150, -210], [40, -300], [-60, -270], [-38, -205], [-16, -198]]}, {id:'caldera-west',
  name:'Caldera West Spiral', kind:'sun', closed:false, points:[[-220, -240], [-150, -330], [-40, -360], [60, -300], [40, -190], [-30, -170], [-28, -200]]}, {id:'shadow', name:'Amber Shadow Cut', kind:'shortcut', closed:false, points:[[-560, 420], [-625, 300], [-655, 170], [-690, 60],
  [-720, -40]]}, {id:'salt', name:'Salt-Brine Sprint', kind:'shortcut', closed:false, points:[[-640, -540], [-520, -480], [-400, -400],
  [-290, -310], [-220, -240]]}, {id:'wind', name:'Pine Wind-Ridge', kind:'shortcut', closed:false, points:[[520, 340], [565, 140], [610,
  -40], [645, -230], [660, -360]]}]; var roadSegments = []; var roadSamples = {}; function catmull(p0, p1, p2, p3, t){var t2 = t*t,
  t3 = t2*t; return[0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
  0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)];
  }function sampleRoute(route){var pts = route.points, out = [], n = pts.length, steps = 28; var last = route.closed?n:n-1; for (var i = 0;
  i<last; i++){var p0 = pts[(i-1+n)%n], p1 = pts[i%n], p2 = pts[(i+1)%n], p3 = pts[(i+2)%n]; if (!route.closed){p0 = pts[Math.max(0, i-1)];
  p3 = pts[Math.min(n-1, i+2)]; }for (var s = 0; s<steps; s++){var q = catmull(p0, p1, p2, p3, s/steps); out.push({x:q[0], z:q[1], h:0,
  dist:0}); }}if (!route.closed)out.push({x:pts[n-1][0], z:pts[n-1][1], h:0, dist:0}); var d = 0; for (var j = 0; j<out.length;
  j++){if (j>0)d+=Math.hypot(out[j].x-out[j-1].x, out[j].z-out[j-1].z); out[j].dist = d; }return out;
  }function initRoadHeights(){roadSegments = []; ROAD_ROUTES.forEach(function (route){var samples = sampleRoute(route);
  samples.forEach(function (s){s.h = S.baseHeight(s.x, s.z); }); for (var pass = 0; pass<5;
  pass++){var prev = samples.map(function (s){return s.h; }); samples.forEach(function (s, i){var a = prev[Math.max(0, i-4)],
  b = prev[Math.min(samples.length-1, i+4)]; s.h = (a+prev[i]*2+b)/4; });
  }LANDMARKS.forEach(function (lm){samples.forEach(function (s){var dd = Math.hypot(s.x-lm.x, s.z-lm.z); if (dd<90){var w = 1-dd/90;
  s.h = s.h*(1-w*w)+lm.baseY*w*w; }}); }); if (route.id==='shadow'&&roadSamples.sunring){var west=roadSamples.sunring.filter(function (q){return q.x<-500&&q.z>-60&&q.z<460; }).sort(function (a,b){return a.z-b.z; });
  samples.forEach(function (s){for (var wi=0; wi<west.length-1; wi++){var wa=west[wi], wb=west[wi+1];
  if (s.z>=wa.z&&s.z<=wb.z){s.h=wa.h+(wb.h-wa.h)*((s.z-wa.z)/((wb.z-wa.z)||1)); break; }}}); }roadSamples[route.id] = samples; for (var i = 0; i<samples.length-1; i++){var a = samples[i],
  b = samples[i+1]; roadSegments.push({ax:a.x, az:a.z, bx:b.x, bz:b.z, ah:a.h, bh:b.h, kind:route.kind, routeId:route.id, minx:Math.min(a.x,
  b.x)-24, maxx:Math.max(a.x, b.x)+24, minz:Math.min(a.z, b.z)-24, maxz:Math.max(a.z, b.z)+24}); }}); buildRoadGrid();
  S.roadSegments = roadSegments; S.roadSamples = roadSamples; return roadSegments.length; }var roadGrid = {};
  function buildRoadGrid(){roadGrid = {}; roadSegments.forEach(function (s, i){var x0 = Math.floor(s.minx/100),
  x1 = Math.floor(s.maxx/100); var z0 = Math.floor(s.minz/100), z1 = Math.floor(s.maxz/100); for (var gx = x0; gx<=x1;
  gx++)for (var gz = z0; gz<=z1; gz++){var key = gx+','+gz; (roadGrid[key] = roadGrid[key]||[]).push(i); }}); }function nearestRoadInfo(x,
  z, full){var best = {dist:1e9, h:0, x, z, kind:'sun', route:''}; var cell = roadGrid[Math.floor(x/100)+','+Math.floor(z/100)]||[];
  var pool = (!full&&cell.length)?cell:roadSegments.map(function (_, i){return i; }); for (var pi = 0; pi<pool.length;
  pi++){var s = roadSegments[pool[pi]]; if (!full&&(x<s.minx||x>s.maxx||z<s.minz||z>s.maxz))continue; var dx = s.bx-s.ax, dz = s.bz-s.az,
  len2 = dx*dx+dz*dz||1; var t = Math.max(0, Math.min(1, ((x-s.ax)*dx+(z-s.az)*dz)/len2)); var px = s.ax+dx*t, pz = s.az+dz*t,
  dd = Math.hypot(x-px, z-pz); if (dd<best.dist)best = {dist:dd, h:s.ah+(s.bh-s.ah)*t, x:px, z:pz, kind:s.kind, route:s.route, tx:dx/(Math.sqrt(len2)||1), tz:dz/(Math.sqrt(len2)||1)};
  }if (!full&&best.dist>60)return nearestRoadInfo(x, z, true); return best; }var deckSegments = [], deckGrid = {};
  function registerDeckSegments(pts){for (var i = 0; i<pts.length-1; i++){var a = pts[i], b = pts[i+1];
  var seg = {ax:a.x, az:a.z, bx:b.x, bz:b.z, ay:a.deckY, by:b.deckY}, idx = deckSegments.length;
  deckSegments.push(seg);
  var x0 = Math.floor((Math.min(a.x, b.x)-10)/25), x1 = Math.floor((Math.max(a.x, b.x)+10)/25);
  var z0 = Math.floor((Math.min(a.z, b.z)-10)/25), z1 = Math.floor((Math.max(a.z, b.z)+10)/25);
  for (var gx = x0; gx<=x1; gx++)for (var gz = z0; gz<=z1; gz++){
  var key = gx+','+gz; (deckGrid[key] = deckGrid[key]||[]).push(idx); }}}
  function roadSurfaceY(x, z){var info = nearestRoadInfo(x, z), terrain = S.heightAt(x, z);
  if (info.dist>=8.5||!deckSegments.length)return terrain;
  var pool = deckGrid[Math.floor(x/25)+','+Math.floor(z/25)]||[], best = null, bestDist = 1e9;
  pool.forEach(function (idx){var s = deckSegments[idx], dx = s.bx-s.ax, dz = s.bz-s.az;
  var len2 = dx*dx+dz*dz||1, t = Math.max(0, Math.min(1, ((x-s.ax)*dx+(z-s.az)*dz)/len2));
  var px = s.ax+dx*t, pz = s.az+dz*t, dd = Math.hypot(x-px, z-pz);
  if (dd<bestDist){bestDist = dd; best = s.ay+(s.by-s.ay)*t; }});
  if (best==null)return terrain;
  if (bestDist<=5.5)return best; var f = Math.min(1, (bestDist-5.5)/3);
  return best*(1-f)+terrain*f; }
  function distanceToRoad(x, z){return nearestRoadInfo(x,
  z).dist; }function nearestRoadPoint(x, z){var n = nearestRoadInfo(x, z); return{x:n.x, z:n.z, h:n.h, dist:n.dist};
  }function renderedTerrainY(x, z){var step = CFG.worldSize/216;
  var gx = (x+1200)/step, gz = (z+1200)/step;
  var ix = Math.max(0, Math.min(215, Math.floor(gx))), iz = Math.max(0, Math.min(215, Math.floor(gz)));
  var fx = gx-ix, fz = gz-iz, x0 = -1200+ix*step, z0 = -1200+iz*step;
  var sw = S.heightAt(x0, z0), se = S.heightAt(x0+step, z0), nw = S.heightAt(x0, z0+step),
  ne = S.heightAt(x0+step, z0+step);
  return fz>=fx?sw*(1-fz)+ne*fx+nw*(fz-fx):sw*(1-fx)+se*(fx-fz)+ne*fz;
  }function roadRibbonGeometry(samples, width, lift, kind, closed){var pts = [];
  for (var i = 0; i<samples.length; i++){var a = samples[i], b = samples[(i+1)%samples.length];
  if (i===samples.length-1&&!closed){pts.push(a); break; }
  var segLen = Math.hypot(b.x-a.x, b.z-a.z), steps = Math.max(1, Math.ceil(segLen/2));
  for (var s2 = 0; s2<steps; s2++){var f = s2/steps;
  pts.push({x:a.x+(b.x-a.x)*f, z:a.z+(b.z-a.z)*f, h:a.h+(b.h-a.h)*f, dist:a.dist+segLen*f}); }}
  if (closed)pts.push(pts[0]); else {var e0 = pts[0], e1 = pts[1], el = Math.hypot(e1.x-e0.x, e1.z-e0.z)||1;
  pts.unshift({x:e0.x-(e1.x-e0.x)/el*7, z:e0.z-(e1.z-e0.z)/el*7, h:e0.h-(e1.h-e0.h)/el*7, dist:e0.dist-7});
  var f0 = pts[pts.length-2], f1 = pts[pts.length-1], fl = Math.hypot(f1.x-f0.x, f1.z-f0.z)||1;
  pts.push({x:f1.x+(f1.x-f0.x)/fl*7, z:f1.z+(f1.z-f0.z)/fl*7, h:f1.h+(f1.h-f0.h)/fl*7, dist:f1.dist+7}); }
  var pos = [], idx = [], col = [], uv = [],
  cRoad = colorOf(kind==='shadow'?'#445':'#A8743F'), cEdge = colorOf(kind==='shadow'?'#2C303A':'#C8BCA4'),
  cDash = colorOf(kind==='shadow'?'#6997A0':kind==='salt'||kind==='wind'?'#63B0B8':'#D9C9A8'),
  cBand = colorOf(kind==='shadow'?'#4A505C':'#B85'), cTrack = colorOf(kind==='shadow'?'#363B45':'#966A3E'), cSkirt = colorOf(kind==='shadow'?'#2C303A':'#7A5A38');
  pts.forEach(function (s, i2){var nx = pts[Math.min(pts.length-1, i2+1)], pv = pts[Math.max(0, i2-1)];
  var dx = nx.x-pv.x, dz = nx.z-pv.z, len = Math.hypot(dx, dz)||1; s.ox = -dz/len; s.oz = dx/len;
  s.groundMax = Math.max(renderedTerrainY(s.x-s.ox*width/2, s.z-s.oz*width/2),
  renderedTerrainY(s.x-s.ox*width/4, s.z-s.oz*width/4), renderedTerrainY(s.x, s.z),
  renderedTerrainY(s.x+s.ox*width/4, s.z+s.oz*width/4),
  renderedTerrainY(s.x+s.ox*width/2, s.z+s.oz*width/2));
  s.deckY = Math.max(s.h+lift, s.groundMax+0.7); });
  for (var pass2 = 0; pass2<3; pass2++){var rawY = pts.map(function (q){return q.deckY; });
  pts.forEach(function (s, i2){var sum = 0, cnt = 0;
  for (var w2 = -4; w2<=4; w2++){var j2 = i2+w2; if (j2>=0&&j2<pts.length){sum+=rawY[j2]; cnt++; }}
  s.deckY = Math.max(sum/cnt, s.groundMax+0.6); }); }
  registerDeckSegments(pts);
  for (var i2 = 0; i2<pts.length; i2++){var s = pts[i2];
  var ox = s.ox, oz = s.oz, deckY = s.deckY;
  var dash = Math.floor(s.dist/23)%2===0?cDash:cRoad;
  var band = Math.floor(s.dist/11)%2===0?cBand:cRoad, band2 = Math.floor(s.dist/11)%2===0?cRoad:cBand;
  [[-width/2-0.9, cEdge, -0.35], [-width/2, cRoad, 0], [-3.6, band, 0], [-1.55, cTrack, 0], [-0.85, cRoad, 0],
  [-0.33, dash, 0], [0.33, dash, 0], [0.85, cRoad, 0], [1.55, cTrack, 0], [3.6, band2, 0], [width/2, cRoad, 0],
  [width/2+0.9, cEdge, -0.35]].forEach(function (e){var vx = s.x+ox*e[0], vz = s.z+oz*e[0];
  pos.push(vx, deckY+e[2], vz); col.push(e[1].r, e[1].g, e[1].b); uv.push((e[0]/width)+0.5, s.dist/15); });
  [-width/2-0.9, width/2+0.9].forEach(function (e){var vx = s.x+ox*e, vz = s.z+oz*e;
  var groundY = Math.min(S.heightAt(vx, vz)-0.6, renderedTerrainY(vx, vz)-1.2, deckY-0.75);
  pos.push(vx, groundY, vz); col.push(cSkirt.r, cSkirt.g, cSkirt.b); uv.push(e<0?0:1, s.dist/15); });
  if (i2>0){for (var k = 0; k<11; k++){var a2 = (i2-1)*14+k, b2 = i2*14+k;
  idx.push(a2, b2, a2+1, b2, b2+1, a2+1); }
  var p0 = (i2-1)*14, c0 = i2*14;
  idx.push(p0, p0+12, c0, c0, p0+12, c0+12);
  idx.push(p0+11, c0+11, p0+13, c0+11, c0+13, p0+13); }}
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }function roadTex(){return S.canvasTex(256, function (c, n){c.fillStyle = '#E8DFCE'; c.fillRect(0, 0, n, n); for (var i = 0; i<5200; i++){c.fillStyle = i%3?'rgba(96,64,32,0.08)':'rgba(255,252,244,0.08)'; c.fillRect((i*40503)%n, (i*65599)%n, 1+(i%3), 1+(i%2));}c.fillStyle = 'rgba(90,60,30,0.12)'; c.fillRect(58, 0, 28, n); c.fillRect(170, 0, 28, n); c.fillStyle = 'rgba(232,185,85,0.55)'; c.beginPath(); c.moveTo(104, 52); c.lineTo(128, 24); c.lineTo(152, 52); c.lineTo(152, 76); c.lineTo(128, 50); c.lineTo(104, 76); c.closePath(); c.fill(); c.fillStyle = '#C6B9A0'; c.fillRect(0, 0, 36, n); c.fillRect(n-36, 0, 36, n);
  c.strokeStyle = '#6B604F'; c.lineWidth = 2;
  for (var e2 = 0; e2<=n; e2+=64){c.beginPath(); c.moveTo(0, e2); c.lineTo(36, e2);
  c.moveTo(n-36, e2+16); c.lineTo(n, e2+16); c.stroke(); }
  c.beginPath(); c.moveTo(36, 0); c.lineTo(36, n); c.moveTo(n-36, 0); c.lineTo(n-36, n); c.stroke(); }, 1, 1); }function buildRoadNetwork(scene){var group = groupOf(); group.name = 'SunRingRoads';
  var rt = roadTex(); var mat = mkMat({map:rt, bumpMap:rt, bumpScale:0.18, roughness:0.95, metalness:0.02, vertexColors:true, side:THREE.DoubleSide, polygonOffset:true,
  polygonOffsetFactor:-2, polygonOffsetUnits:-2});
  ROAD_ROUTES.forEach(function (route){var mesh = meshOf(roadRibbonGeometry(roadSamples[route.id], ROAD_WIDTH, route.kind==='shortcut'?0.31:0.24, route.id, route.closed),
  mat); mesh.castShadow = false; mesh.receiveShadow = true; mesh.name = route.name; group.add(mesh); });var ring = roadSamples.sunring, posts = [];
  for (var d = 65; d<ring[ring.length-1].dist; d+=65){var s = ring.find(function (q){return q.dist>=d; }); if (s)posts.push(s);
  }var postGeo = S.mergeColoredGeometries([{geo:cylinderGeo(0.24, 0.34, 2.2, 6), color:'#EAE4D6', y:1.1},
  {geo:coneGeo(0.34, 0.55, 6), color:'#F5B82E', y:2.45}]); var inst = new THREE.InstancedMesh(postGeo,
  mkLambert({vertexColors:true, flatShading:true, map:S.grainTex()}), posts.length*2); var m = new THREE.Matrix4();
  posts.forEach(function (s, i){var nx = ring[Math.min(ring.length-1, ring.indexOf(s)+1)]; var dx = nx.x-s.x, dz = nx.z-s.z,
  len = Math.hypot(dx, dz)||1; [-7, 7].forEach(function (off, k){var px = s.x+(-dz/len)*off, pz = s.z+(dx/len)*off; m.makeTranslation(px,
  Math.min(S.heightAt(px, pz), renderedTerrainY(px, pz))-0.3, pz); inst.setMatrixAt(i*2+k, m); }); }); inst.name = 'GoldTippedPosts65m'; group.add(inst);
  S.postInstances = posts.length*2; scene.add(group); return group; }function buildForkSignposts(scene){var group = groupOf();
  group.name = 'ForkSignposts'; var wood = mkLambert({color:'#7A4A26'});
  var board = mkLambert({color:'#F2E2C4'}); (function (){var fx = -650, fz = 230, fy = Math.max(S.heightAt(fx, fz), roadSurfaceY(fx, fz));
  var post = meshOf(cylinderGeo(0.34, 0.44, 12.2, 7), wood); post.position.set(fx, fy+6.1, fz); group.add(post);
  [[-1.1, 0.4], [1.0, -0.5], [0.2, 1.1]].forEach(function (bp){var rock = meshOf(
  icoGeo(0.85, 1), mkMat({color:'#7E7868', roughness:0.92, flatShading:true}));
  rock.scale.y = 0.55; rock.position.set(fx+bp[0], fy+0.25, fz+bp[1]); rock.castShadow = true; group.add(rock); });
  var cap = meshOf(sphereGeo(0.5, 10, 8),
  mkMat({color:'#D6A549', roughness:0.3, metalness:0.65}));
  cap.position.set(fx, fy+12.35, fz); group.add(cap);
  [['SUN RIM 940m', '#FFD859', 11.0, -1], ['SHADOW CUT 460m', '#22E6FF', 9.2,
  1]].forEach(function (b){var cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; var cx = cv.getContext('2d');
  cx.fillStyle = '#2A1E12'; cx.fillRect(0, 0, 512, 96); cx.font = '900 39px system-ui, sans-serif'; cx.fillStyle = b[1];
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(b[0], 256+b[3]*8, 50, 318); cx.strokeStyle = b[1]; cx.lineWidth = 17; cx.lineCap = 'round'; var ax = b[3]<0?54:458; cx.beginPath(); cx.moveTo(ax-b[3]*22, 72); cx.lineTo(ax+b[3]*22, 26); cx.moveTo(ax+b[3]*22, 52); cx.lineTo(ax+b[3]*22, 26); cx.lineTo(ax-b[3]*4, 26); cx.stroke(); var tex = new THREE.CanvasTexture(cv);
  var boardMesh = meshOf(boxGeo(10.6, 1.7, 0.22), [wood, wood, wood, wood, mkBasic({map:tex}),
  wood]); boardMesh.position.set(fx+b[3]*5.5, fy+b[2], fz); boardMesh.rotation.y = 0.18; boardMesh.name = 'ForkBoard';
  group.add(boardMesh);
  var frame = meshOf(boxGeo(10.9, 0.22, 0.3), wood);
  frame.position.set(fx+b[3]*5.5, fy+b[2]+0.88, fz); frame.rotation.y = 0.18; group.add(frame); }); })(); [[558, 262], [-458, -438], [14,
  832]].forEach(function (p){var y = Math.max(S.heightAt(p[0], p[1]), roadSurfaceY(p[0], p[1])); var post = meshOf(cylinderGeo(0.18, 0.24, 8.6, 6),
  wood); post.position.set(p[0], y+4.3, p[1]); group.add(post); [-1, 1].forEach(function (dir,
  i){var b = meshOf(boxGeo(3.8, 0.8, 0.16), board); b.position.set(p[0]+dir*2.0, y+7.4-i*1.2, p[1]);
  b.rotation.y = dir*0.5; group.add(b); }); }); scene.add(group); return group; }var routeRibbon = null; function updateRouteRibbon(scene,
  fromX, fromZ, toX, toZ){if (!routeRibbon){routeRibbon = meshOf(new THREE.PlaneGeometry(1.6, 1),
  mkBasic({color:'#2AF5D2', transparent:true, opacity:0.55, depthWrite:false})); routeRibbon.rotation.x = -Math.PI/2;
  routeRibbon.name = 'Ribbon'; scene.add(routeRibbon); }var dx = toX-fromX, dz = toZ-fromZ, len = Math.min(90, Math.hypot(dx, dz));
  var mx = fromX+dx/(Math.hypot(dx, dz)||1)*(len/2+8); var mz = fromZ+dz/(Math.hypot(dx, dz)||1)*(len/2+8); routeRibbon.scale.set(1, len,
  1); routeRibbon.position.set(mx, S.heightAt(mx, mz)+0.35, mz); routeRibbon.rotation.z = Math.atan2(dx, dz)+Math.PI;
  routeRibbon.visible = len>12; }Object.assign(window.SOLSPAN, {ROAD_ROUTES, initRoadHeights,
  distanceToRoad, nearestRoadPoint, roadSurfaceY, nearestRoadInfo, buildRoadNetwork,
  buildForkSignposts, updateRouteRibbon}); 