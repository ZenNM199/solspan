var S = window.SOLSPAN; var propObjects = {waystones:[], cairns:[], windGates:[]}; function seededRandom(seed){var s = seed>>>0;
  return function (){s = (s*1664525+1013904223)>>>0; return s/4294967296; }; }function scatterPoints(count, accept, seed,
  bounds){var rnd = seededRandom(seed), out = [], guard = 0; var b = bounds||[-1050, 1050, -1050, 1050];
  while (out.length<count&&guard++<count*60){var x = b[0]+rnd()*(b[1]-b[0]), z = b[2]+rnd()*(b[3]-b[2]); var h = S.heightAt(x, z);
  if (h<2.2)continue; if (S.distanceToRoad(x, z)<13)continue; var nearLm = LANDMARKS.some(function (lm){return Math.hypot(x-lm.x,
  z-lm.z)<46; }); if (nearLm)continue; if (accept(x, z, h, rnd))out.push({x:x, z:z, h:h, r:rnd()*Math.PI*2, s:0.5+rnd()*0.45});
  }return out; }function groundY(x, z, r){return Math.min(S.heightAt(x, z), S.heightAt(x+r, z), S.heightAt(x-r, z), S.heightAt(x, z+r), S.heightAt(x, z-r)); }function slopeDiff(x, z, r){var h = S.heightAt(x, z); return Math.max(Math.abs(S.heightAt(x+r, z)-h), Math.abs(S.heightAt(x-r, z)-h), Math.abs(S.heightAt(x, z+r)-h), Math.abs(S.heightAt(x, z-r)-h)); }function softGeo(geo){var p = geo.attributes.position; for (var i = 0; i<p.count; i++){var h = 1+Math.sin(p.getX(i)*12.9+p.getY(i)*7.7+p.getZ(i)*5.3)*0.10; p.setXYZ(i, p.getX(i)*h, p.getY(i)*h, p.getZ(i)*h); }return geo; }function wallTex(){return S.canvasTex(128, function (c, n){c.fillStyle = '#FFF8EA'; c.fillRect(0, 0, n, n); for (var i = 0;
  i<900; i++){c.fillStyle = 'rgba(150,110,70,0.10)'; c.fillRect((i*53)%n, (i*97)%n, 2, 2); }c.strokeStyle = 'rgba(122,74,38,0.30)';
  c.lineWidth = 3; c.strokeRect(4, 4, n-8, n-8); c.fillStyle = 'rgba(74,55,40,0.80)'; c.fillRect(82, 34, 26, 36);
  c.strokeStyle = 'rgba(90,55,30,0.65)'; c.strokeRect(82, 34, 26, 36); c.beginPath(); c.moveTo(95, 34); c.lineTo(95, 70); c.stroke();
  c.fillStyle = 'rgba(214,99,59,0.08)'; for (var y = 0; y<n; y+=16)c.fillRect(0, y, n, 3); }, 1, 1); }function instanced(geo, color,
  points, yOff, name, colors){var vc = !!geo.attributes.color; var mesh = new THREE.InstancedMesh(geo,
  new THREE.MeshStandardMaterial({color:colors||vc?'#FFFFFF':color, vertexColors:vc, flatShading:true, roughness:0.92, metalness:0.02,
  map:name==='Houses'?wallTex():null}), points.length); var m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(),
  v = new THREE.Vector3(), sc = new THREE.Vector3(); points.forEach(function (p, i){e.set(p.tilt?((p.r*7)%1-0.5)*0.122:0, p.r,
  p.tilt?((p.r*13)%1-0.5)*0.122:0); q.setFromEuler(e); v.set(p.x, p.y!=null?p.y:p.h+yOff*p.s, p.z); sc.set(p.sx||p.s, p.sy||p.s,
  p.sz||p.s); m.compose(v, q, sc); mesh.setMatrixAt(i, m); if (colors)mesh.setColorAt(i, new THREE.Color(colors[i%colors.length])); });
  if (colors&&mesh.instanceColor)mesh.instanceColor.needsUpdate = true; mesh.name = name; mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
  }function pineGeometry(canopy){return S.mergeColoredGeometries([{geo:new THREE.CylinderGeometry(0.30, 0.48, 3.0, 8), color:'#6B4423',
  y:1.5}, {geo:new THREE.IcosahedronGeometry(3.4, 1), color:canopy, y:5.4, sx:1.12, sy:0.78, sz:1.05},
  {geo:new THREE.IcosahedronGeometry(2.7, 1), color:canopy, x:1.1, y:7.7, sx:1.05, sy:0.82, sz:0.95},
  {geo:new THREE.IcosahedronGeometry(2.0, 1), color:canopy, x:-0.8, y:9.8, sx:0.95, sy:0.9, sz:1.0}]);
  }function cypressGeometry(canopy){return S.mergeColoredGeometries([{geo:new THREE.CylinderGeometry(0.28, 0.44, 2.6, 8), color:'#6B4423',
  y:1.3}, {geo:new THREE.IcosahedronGeometry(2.5, 1), color:canopy, y:5.2, sx:0.82, sy:1.35, sz:0.82},
  {geo:new THREE.IcosahedronGeometry(1.8, 1), color:canopy, x:0.6, y:8.6, sx:0.85, sy:1.25, sz:0.85}]);
  }function houseGeometry(){return S.mergeColoredGeometries([{geo:new THREE.BoxGeometry(8.1, 0.9, 7.1), color:'#7E7468', y:0.45},
  {geo:new THREE.BoxGeometry(7, 5, 6), color:'#EFE0C4', y:3.4}, {geo:new THREE.ConeGeometry(5.72, 3.6, 4), color:'#C65B3C', y:7.7,
  ry:Math.PI/4, sx:1.0, sz:0.877}, {geo:new THREE.BoxGeometry(1.5, 1.9, 0.2), color:'#7B4B2A', x:-1.8, y:3.9, z:3.02},
  {geo:new THREE.BoxGeometry(1.2, 1.6, 0.24), color:'#4A3728', x:-1.8, y:3.9, z:3.06}, {geo:new THREE.BoxGeometry(0.2, 1.9, 1.5),
  color:'#7B4B2A', x:3.52, y:3.9, z:-0.8}, {geo:new THREE.BoxGeometry(0.24, 1.6, 1.2), color:'#4A3728', x:3.56, y:3.9, z:-0.8},
  {geo:new THREE.BoxGeometry(1.4, 2.8, 0.22), color:'#3A2A1E', x:1.6, y:2.3, z:3.04}, {geo:new THREE.CylinderGeometry(0.7, 0.7, 0.22, 12),
  color:'#3A2A1E', x:1.6, y:3.7, z:3.04, rx:Math.PI/2}, {geo:new THREE.BoxGeometry(0.7, 1.6, 0.7), color:'#A85A38', x:2.2, y:8.6,
  z:-1.2}]); }function buildWorldProps(scene){var group = new THREE.Group(); group.name = 'WorldProps'; var hAt = S.heightAt;
  var total = 0; var trees = scatterPoints(300, function (x, z, h){var b = S.biomeAt(x, z).id;
  return (b==='ridge'&&h>26)||(b==='harbor'&&h>6&&h<34); }, 12345, [-420, 1000, -820, 980]);
  trees = trees.filter(function (p){return Math.hypot(p.x-490, p.z-610)>85; }); trees.forEach(function (p){p.s = Math.min(1.42,
  Math.max(0.78, p.s*1.55)); p.tilt = true; }); var pines = trees.filter(function (p){return S.biomeAt(p.x, p.z).id==='ridge'; });
  var cypress = trees.filter(function (p){return S.biomeAt(p.x, p.z).id!=='ridge'; }); ['#3C5B38', '#5B7A3F', '#718B4C',
  '#B58E3D'].forEach(function (c, i){var subset = pines.filter(function (_, j){return j%4===i; });
  if (subset.length)group.add(instanced(pineGeometry(c), c, subset, 0, 'PineTrees3Tier_'+i)); }); ['#3C5B38', '#5B7A3F', '#718B4C',
  '#B58E3D'].forEach(function (c, i){var subset = cypress.filter(function (_, j){return j%4===i; });
  if (subset.length)group.add(instanced(cypressGeometry(c), c, subset, 0, 'Cypress_'+i)); }); total+=trees.length;
  var houses = scatterPoints(64, function (x, z, h){return S.biomeAt(x, z).id==='harbor'&&z>430&&h>4&&h<30; }, 6789, [-420, 560, 430,
  980]); houses.forEach(function (p){p.s*=1.55; }); group.add(instanced(houseGeometry(), '#F2E4C8', houses, 0, 'Houses', ['#FFFFFF',
  '#FFF6E8', '#F7EBD2', '#FFFFFF', '#F2E2C4'])); total+=houses.length; var rocks = scatterPoints(100, function (x, z,
  h){var b = S.biomeAt(x, z).id; return b==='canyon'||b==='caldera'; }, 24680, [-1020, 300, -520, 520]);
  rocks = rocks.filter(function (p, ri){return slopeDiff(p.x, p.z, 4)<9&&!(p.x<-480&&p.z>-80&&p.z<460&&ri%20<9); }); rocks.forEach(function (p){p.sy = p.s*0.65; p.y = groundY(p.x, p.z, 3*p.s)+0.8*p.s-0.8; if (S.biomeAt(p.x, p.z).id==='caldera'){p.sy = p.s*0.18; p.y-=p.s*0.9; }}); group.add(instanced(softGeo(new THREE.IcosahedronGeometry(2.6, 1)), '#9E5A3C', rocks, 0, 'Rocks', ['#9E5A3C', '#7F4833', '#B57852', '#68453B'])); total+=rocks.length; var docks = []; for (var i = 0; i<28; i++){var dx = 326-Math.floor(i/2)*4.6, dz = 548+(i%2?4.2:-4.2);
  docks.push({x:dx, z:dz, h:0, y:1.6, r:0, s:1}); }group.add(instanced(new THREE.CylinderGeometry(0.3, 0.3, 4.5, 6), '#7A4A26', docks, 0,
  'DockPosts')); total+=docks.length; var planks = new THREE.Mesh(new THREE.BoxGeometry(66, 0.35, 10),
  new THREE.MeshLambertMaterial({color:'#9A6A3A'})); planks.position.set(296, 3.1, 548); planks.rotation.y = 0;
  planks.name = 'BayDockPlanks'; group.add(planks); var forkStone = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, 4.6, 6),
  new THREE.MeshPhongMaterial({color:'#2D6E96', emissive:0x0B5566, shininess:80, flatShading:true})); var fsY = groundY(-678, 218, 5);
  forkStone.position.set(-678, fsY+2.1, 218); forkStone.rotation.y = 0.6; forkStone.name = 'ForkWaystone52m'; group.add(forkStone);
  var forkGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.62), new THREE.MeshBasicMaterial({color:'#3CEEFF'}));
  forkGem.position.set(-678, fsY+4.75, 218); forkGem.name = 'ForkWaystoneGem'; group.add(forkGem);
  var shore = [], srnd = seededRandom(13579); for (var si2 = 0; si2<44; si2++){var ang = Math.PI*(0.55+srnd()*1.15);
  var sx = 250+Math.cos(ang)*300*(0.92+srnd()*0.16); var sz = 560+Math.sin(ang)*220*(0.92+srnd()*0.16); if (S.distanceToRoad(sx,
  sz)<16)continue; var ss = 0.7+srnd()*0.9; shore.push({x:sx, z:sz, h:0, y:Math.max(hAt(sx, sz), -0.5)+1.4*ss, r:srnd()*6.28, s:ss});
  }shore.slice(0, 20).forEach(function (q, k){var c = [[70, 612], [128, 662], [205, 700], [42, 545]][k/5|0]; q.x = c[0]+(k%5-2)*9;
  q.z = c[1]+(k%2)*8-4; q.y = 0.25; q.sx = 2.4; q.sy = 0.7; q.sz = 2.1; }); group.add(instanced(softGeo(new THREE.IcosahedronGeometry(1.9, 1)), '#646D63', shore, 0, 'ShoreRocks', ['#646D63', '#7E7868'])); total+=shore.length; var bushes = scatterPoints(96, function (x,
  z){return S.distanceToRoad(x, z)<38; }, 97531, [330, 600, 370, 555]); bushes.forEach(function (p){p.s*=1.50; p.sy = p.s*0.65; p.y = p.h+0.40*p.s; });
  group.add(instanced(softGeo(new THREE.IcosahedronGeometry(1.05, 1)), '#5B7A3F', bushes, 0, 'RoadsideFlowerBushes', ['#5B7A3F', '#718B4C', '#3C5B38', '#718B4C'])); total+=bushes.length;
  var boatGeo = S.mergeColoredGeometries([{geo:new THREE.BoxGeometry(3.2, 1.4, 10), color:'#8A4A26', y:0.8},
  {geo:new THREE.ConeGeometry(1.7, 4.4, 4), color:'#8A4A26', y:0.8, z:-7, rx:-Math.PI/2, ry:Math.PI/4},
  {geo:new THREE.CylinderGeometry(0.16, 0.2, 11, 6), color:'#5A3A1E', y:6.4}, {geo:new THREE.ConeGeometry(3.1, 9.6, 3), color:'#FFF6E0',
  y:6.6, z:1.8, sx:0.16, sz:0.72}, {geo:new THREE.ConeGeometry(2.2, 7.4, 3), color:'#FF8A3D', y:5.4, z:-2.6, sx:0.16, sz:0.66}]);
  var boats = [[150, 505, 0.7, 2.6], [225, 565, 2.4, 3.1], [109, 445, 1.2, 2.1], [270, 475, 2.9, 2.3], [175, 625, 0.2, 1.9], [290, 590, 1.8,
  1.7]].map(function (b){return{x:b[0], z:b[1], h:0, y:0.25, r:b[2], s:b[3]*0.55}; }); group.add(instanced(boatGeo, '#FFFFFF', boats, 0,
  'Boats')); total+=boats.length; var tentGeo = S.mergeColoredGeometries([{geo:new THREE.BoxGeometry(5.4, 2.6, 5.4), color:'#FFF3DC',
  y:1.3}, {geo:new THREE.ConeGeometry(4.6, 3.4, 4), color:'#FFFFFF', y:4.3, ry:Math.PI/4}, {geo:new THREE.CylinderGeometry(0.12, 0.12, 2.2,
  5), color:'#7A4A26', y:6.8}, {geo:new THREE.ConeGeometry(0.9, 1.8, 3), color:'#E8C996', y:7.4, x:0.8, sx:0.18}]);
  var tents = scatterPoints(30, function (x, z){var d = S.distanceToRoad(x, z); return d>17&&d<52; }, 424242, [395, 580, 430, 625]);
  tents.forEach(function (p){p.s*=1.40; }); [[387, 591, 1.2], [400, 568, 1.25], [414, 544, 1.2], [428, 520,
  1.15]].forEach(function (p){tents.push({x:p[0], z:p[1], h:hAt(p[0], p[1]), r:0.5, s:p[2]}); }); group.add(instanced(tentGeo, '#FFFFFF',
  tents, 0, 'Tents', ['#CBB28A', '#F6EBD6', '#C9A184', '#8FA8B8', '#EFE0C4', '#B7C3C9'])); total+=tents.length;
  var umbGeo = S.mergeColoredGeometries([{geo:new THREE.CylinderGeometry(0.14, 0.18, 7.5, 6), color:'#7A4A26', y:3.75},
  {geo:new THREE.ConeGeometry(5.2, 1.9, 9), color:'#FFFFFF', y:7.9}]); var umbs = [[392, 586], [407, 561], [422, 537], [437, 513], [380,
  598]].map(function (p){return{x:p[0], z:p[1], h:hAt(p[0], p[1]), r:0.4, s:0.90}; }); group.add(instanced(umbGeo, '#FFFFFF', umbs, 0,
  'Umbrellas', ['#C65B3C', '#EFE0C4', '#3B6D8C', '#E48A3A', '#F6EBD6'])); total+=umbs.length; var penGeo = new THREE.ConeGeometry(1.8, 3.6,
  3); penGeo.rotateZ(Math.PI); penGeo.scale(1, 1, 0.16); var pens = [], poles = [], bring = S.roadSamples.sunring, bstart = 0, bbest = 1e18;
  bring.forEach(function (q, qi){var bd = Math.hypot(q.x-345, q.z-615); if (bd<bbest){bbest = bd; bstart = qi; }});
  function roadSide(qi, off){var q = bring[qi], qn = bring[Math.min(bring.length-1, qi+1)],
  qp = bring[Math.max(0, qi-1)], qdx = qn.x-qp.x, qdz = qn.z-qp.z, ql = Math.hypot(qdx, qdz)||1;
  var px2 = q.x+(-qdz/ql)*off, pz2 = q.z+(qdx/ql)*off; return{x:px2, z:pz2, h:hAt(px2, pz2), r:0, s:1}; }
  for (var bs = 0; bs<6; bs++){var bq = bstart+8+bs*2, pa = roadSide(bq, -13), pb = roadSide(bq, 13);
  poles.push(pa); poles.push(pb);
  for (var bp = 0; bp<7; bp++){var bt = (bp+0.5)/7, px = pa.x+(pb.x-pa.x)*bt, pz = pa.z+(pb.z-pa.z)*bt;
  pens.push({x:px, z:pz, h:0, r:0.5, s:0.45, y:Math.max(pa.h, pb.h)+10.6-Math.sin(bt*Math.PI)*2.1}); }}group.add(instanced(new THREE.CylinderGeometry(0.16, 0.2, 11.5, 6), '#7A4A26', poles, 5.75,
  'BuntingPoles')); group.add(instanced(penGeo, '#FFFFFF', pens, 0, 'Bunting', ['#C65B3C', '#EFE0C4', '#3B6D8C', '#E48A3A', '#D9A05B', '#5B8D3E'])); total+=pens.length+poles.length; var chv = [], edge = [], mile = [], ring = S.roadSamples.sunring; for (var ri = 0;
  ri<ring.length-1; ri++){var ra = ring[ri], rb = ring[ri+1]; if (ra.x<295||ra.x>485||ra.z<415||ra.z>660)continue; var rdx = rb.x-ra.x,
  rdz = rb.z-ra.z, rdl = Math.hypot(rdx, rdz)||1; var rox = -rdz/rdl, roz = rdx/rdl, rhd = Math.atan2(rdx, rdz);
  if (ri%2===0&&mile.length<20){var ms = mile.length%2?1:-1; var mx = ra.x+rox*ms*8.2, mz = ra.z+roz*ms*8.2; mile.push({x:mx, z:mz,
  h:hAt(mx, mz), r:rhd, s:1}); }if (ri%2===0)[-1, 1].forEach(function (sg){var ex = ra.x+rox*sg*8.6, ez = ra.z+roz*sg*8.6;
  if (ra.z<608&&hAt(ex, ez)>1.5)edge.push({x:ex, z:ez, h:0, y:hAt(ex, ez)+0.7, r:ri*sg, s:1.60}); });
  }  edge.forEach(function (p){p.sy = p.s*0.65; }); group.add(instanced(softGeo(new THREE.IcosahedronGeometry(1.05, 1)), '#3D7837', edge, 0, 'Bushes', ['#3D7837', '#5B8D3E', '#3D7837', '#5B8D3E'])); total+=edge.length; group.add(instanced(S.mergeColoredGeometries([{geo:new THREE.CylinderGeometry(0.16, 0.2,
  1.4, 6), color:'#5E4B3C', y:0.7}, {geo:new THREE.BoxGeometry(0.62, 0.34, 0.62), color:'#FFB82E', y:1.55}]), '#FFFFFF', mile, 0,
  'SunMilestones')); var slabs = shore.slice(0, 6).map(function (q){return{x:q.x+14, z:q.z+6, h:0, y:0.3, r:q.r, s:1, sx:2.6, sy:0.55,
  sz:1.9}; }); group.add(instanced(softGeo(new THREE.IcosahedronGeometry(1.9, 1)), '#7E7868', slabs, 0, 'ShoreSlabs'));
  total+=mile.length+slabs.length; var lampGeo = S.mergeColoredGeometries([{geo:new THREE.CylinderGeometry(0.14, 0.18, 5.6, 6),
  color:'#4A3420', y:2.8}, {geo:new THREE.SphereGeometry(0.62, 10, 8), color:'#FFD859', y:5.9}]); var lamps = []; for (var li = 0; li<16; li++){var lp = roadSide(bstart+li*2, li%2?13.5:-13.5);
  lp.s = 1.15; lamps.push(lp); }group.add(instanced(lampGeo, '#FFFFFF', lamps, 0, 'DockLamps')); total+=lamps.length; var mill = new THREE.Group(), millY = hAt(372,
  532); mill.position.set(372, millY, 532); var tower = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.8, 25, 10),
  new THREE.MeshLambertMaterial({color:'#F2E2C4'})); tower.position.y = 12.5; tower.castShadow = true; mill.add(tower);
  var cap = new THREE.Mesh(new THREE.ConeGeometry(4.4, 5, 10), new THREE.MeshLambertMaterial({color:'#D6633B'})); cap.position.y = 27;
  mill.add(cap); for (var bi = 0; bi<4; bi++){var blade = new THREE.Mesh(new THREE.BoxGeometry(1.7, 13.5, 0.18),
  new THREE.MeshLambertMaterial({color:'#8B6A49'})); var holder = new THREE.Group(); blade.position.y = 6.75; holder.add(blade); [3.4, 6.75, 10.1].forEach(function (ly){var lat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.34, 0.24), new THREE.MeshLambertMaterial({color:'#EFE5CE'})); lat.position.y = ly; holder.add(lat); });
  holder.rotation.z = bi*Math.PI/2+0.5; holder.position.set(0, 22.5, -4.4); mill.add(holder); }mill.name = 'HarborWindmill'; group.add(mill);
  var fg = [], cr = [], bu = []; for (var fi = 0; fi<112; fi++){var fx = 252+(fi*37)%228, fz = 502+(fi*53)%178;
  if (S.distanceToRoad(fx, fz)>7){var fs = 0.62+(fi%5)*0.24; fg.push({x:fx, z:fz, h:hAt(fx, fz), r:fi*1.7, s:fs, sy:fs*0.65}); }}group.add(instanced(softGeo(new THREE.IcosahedronGeometry(1.15, 1)), '#3D7837', fg, 0.32, 'HarborForeground', ['#3D7837', '#5B8D3E', '#7E7868', '#646D63', '#5B8D3E']));
  var canyonFg = []; for (var cfi = 0; cfi<210; cfi++){var cfx = cfi%2?-636+(cfi*29)%78:-764+(cfi*31)%92, cfz = 132+(cfi*53)%216;
  if (S.distanceToRoad(cfx, cfz)>9)canyonFg.push({x:cfx, z:cfz, h:groundY(cfx, cfz, 4), r:cfi*1.31, s:1.05+(cfi%5)*0.45}); }
  canyonFg = canyonFg.filter(function (p){return slopeDiff(p.x, p.z, 4)<24; }); canyonFg.forEach(function (p){p.sy = p.s*0.70; }); group.add(instanced(softGeo(new THREE.IcosahedronGeometry(1.25, 1)), '#8A5A3A', canyonFg, -0.55, 'CanyonForeground', ['#9E5A3C', '#7F4833', '#B57852', '#68453B'])); total+=canyonFg.length;
  var canyonSpires = []; for (var csi = 0; csi<202; csi++){var csx = -628+(csi*23)%76, csz = 178+(csi*41)%168;
  if (S.distanceToRoad(csx, csz)>11)canyonSpires.push({x:csx, z:csz, h:hAt(csx, csz), y:groundY(csx, csz, 4)+0.6, r:csi*0.9,
  s:1, sx:2.1+(csi%3)*0.7, sy:2.3+(csi%4)*0.5, sz:2.1+(csi%3)*0.7}); }
  var spireGeo = S.mergeColoredGeometries([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k){return{geo:softGeo(new THREE.OctahedronGeometry(0.62-(k%3)*0.12, 1)), color:k%2?'#9E5A3C':'#B57852', x:(k%3-1)*0.75, z:((k/3|0)-1)*0.7, y:-0.6+(k%3)*0.55, sx:1.3, sy:1.35, sz:1.3, ry:k*0.8, rz:(k%3-1)*0.22}; }));
  for (var sfi = 0; sfi<20; sfi++){var sfx = -606+(sfi*17)%52, sfz = 238+(sfi*23)%58; canyonSpires.push({x:sfx, z:sfz, h:groundY(sfx, sfz, 3), y:groundY(sfx, sfz, 3)+0.4, r:sfi*1.3, s:1, sx:1.5+(sfi%3)*0.5, sy:1.9+(sfi%4)*0.45, sz:1.5+(sfi%3)*0.5}); } canyonSpires = canyonSpires.filter(function (p){return slopeDiff(p.x, p.z, 4)<24; }); group.add(instanced(spireGeo, '#7CD4EC', canyonSpires, 0, 'CanyonCrystalSpires',
  ['#7FC4C9', '#D9B96A', '#C98A5B', '#E8DCC2', '#6E9A6B', '#C9B8C9'])); total+=canyonSpires.length;
  for (var ci2 = 0; ci2<44; ci2++){var cx2 = -790+(ci2*47)%190, cz2 = -560+(ci2*61)%150;
  if (cx2>-770&&cx2<-670&&cz2>-560&&cz2<-440)cz2+=6; cr.push({x:cx2, z:cz2, h:hAt(cx2, cz2), r:ci2, s:0.32+(ci2%3)*0.18}); }group.add(instanced(new THREE.OctahedronGeometry(0.9, 0),
  '#EAF6F8', cr, 0.7, 'SaltCrystals', ['#FFFFFF', '#AFCFD8', '#7CD4EC']));
  for (var bi2 = 0; bi2<26; bi2++){bu.push({x:150+(bi2*41)%210, z:560+(bi2*29)%110, h:0, y:0.55, r:bi2, s:1}); }
  group.add(instanced(new THREE.ConeGeometry(0.75, 2.2, 7), '#FF8A3D', bu, 0, 'BayBuoys', ['#FF8A3D', '#FFD859', '#2D6E96']));
  total+=fg.length+cr.length+bu.length; total+=6; group.add(buildNpcSurveyors()); total+=12; group.add(buildWaystones()); group.add(buildSunCairns());
  group.add(buildWindGates()); group.userData.instanceTotal = total; S.instanceTotal = total; scene.add(group); return group;
  }function buildNpcSurveyors(){var group = new THREE.Group(); group.name = 'NpcSurveyors';
  var npcRobePts = [[0.33, 0], [0.30, 0.30], [0.23, 0.62], [0.28, 0.90], [0.19, 1.08]].map(function (q){return new THREE.Vector2(q[0], q[1]); });
  var robeGeo = S.mergeColoredGeometries([{geo:new THREE.LatheGeometry(npcRobePts, 12), color:'#C4502E', y:0.34}, {geo:new THREE.CylinderGeometry(0.11, 0.13, 0.62, 7), color:'#24365E', x:-0.17, y:0.31}, {geo:new THREE.CylinderGeometry(0.11, 0.13, 0.62, 7), color:'#24365E', x:0.17, y:0.31}, {geo:new THREE.BoxGeometry(0.24, 0.13, 0.42), color:'#3A2A1E', x:-0.17, y:0.07, z:-0.08}, {geo:new THREE.BoxGeometry(0.24, 0.13, 0.42), color:'#3A2A1E', x:0.17, y:0.07, z:-0.08}, {geo:new THREE.CircleGeometry(0.52, 16), color:'#4A3A2A', y:0.03, rx:-Math.PI/2},
  {geo:new THREE.CylinderGeometry(0.3, 0.24, 0.28, 10), color:'#F2E2C4', y:1.28}, {geo:new THREE.CylinderGeometry(0.09, 0.11, 0.72, 7), color:'#C4502E', x:-0.30, y:1.0, rz:0.17}, {geo:new THREE.CylinderGeometry(0.09, 0.11, 0.72, 7), color:'#C4502E', x:0.30, y:1.0, rz:-0.17}, {geo:new THREE.CylinderGeometry(0.03, 0.13, 0.55, 8), color:'#C4502E', x:0.05, y:1.32, z:0.38, rx:Math.PI/2.4, ry:0.15}]);
  var npcHatPts = [[0.01, 0.20], [0.24, 0.19], [0.38, 0.10], [0.46, 0.0], [0.48, -0.05]].map(function (q){return new THREE.Vector2(q[0], q[1]); });
  var headGeo = S.mergeColoredGeometries([{geo:new THREE.SphereGeometry(0.24, 12, 10), color:'#E8B892', y:1.58},
  {geo:new THREE.LatheGeometry(npcHatPts, 16), color:'#DEC078', y:1.72}, {geo:new THREE.SphereGeometry(0.28, 12, 9), color:'#DEC078', y:1.86, sy:0.62}, {geo:new THREE.CylinderGeometry(0.035, 0.035, 1.8, 5),
  color:'#5A3A1E', x:0.42, y:0.9}, {geo:new THREE.SphereGeometry(0.13, 8, 6), color:'#FFD24D', x:0.42, y:1.86}]);
  var robes = S.NPCS.map(function (n, ni){return{x:n.x, z:n.z, h:S.heightAt(n.x, n.z), r:ni===0?2.7:0.6, s:1}; }); group.add(instanced(robeGeo,
  '#FFFFFF', robes, 0, 'NpcRobes')); group.add(instanced(headGeo, '#FFFFFF', robes, 0, 'NpcHeads')); return group;
  }function buildWaystones(){var group = new THREE.Group(); group.name = 'Waystones';
  WAYSTONES.forEach(function (w){var y = S.heightAt(w.x, w.z); var stone = new THREE.Mesh(new THREE.BoxGeometry(1.5, w.height, 0.8),
  new THREE.MeshPhongMaterial({color:'#2D6E96', emissive:0x0B5566, shininess:80, flatShading:true})); stone.position.set(w.x, y+w.height/2-0.45,
  w.z); stone.rotation.y = w.id*0.7; stone.name = 'WaystoneRelic_'+w.id; var gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75),
  new THREE.MeshBasicMaterial({color:'#3CEEFF'})); gem.position.set(w.x, y+w.height+0.25, w.z); group.add(stone); group.add(gem);
  propObjects.waystones.push({data:w, stone:stone, gem:gem, y:y}); }); return group;
  }function buildSunCairns(){var group = new THREE.Group(); group.name = 'SunCairns6';
  SUN_CAIRNS.forEach(function (c){var y = S.heightAt(c.x, c.z); var g = new THREE.Group(); g.position.set(c.x, y, c.z); [2.6, 1.9,
  1.25].forEach(function (r, i){var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0),
  new THREE.MeshLambertMaterial({color:'#EAE4D6', flatShading:true})); rock.position.y = 1+i*1.9; rock.castShadow = true; g.add(rock); });
  var mirror = new THREE.Mesh(new THREE.CircleGeometry(1.5, 22), new THREE.MeshPhongMaterial({color:'#FFD859', emissive:0x775500,
  side:THREE.DoubleSide, shininess:110})); mirror.position.y = 7.4; mirror.rotation.x = -0.5; g.add(mirror); g.name = 'SunCairn_'+c.id;
  group.add(g); propObjects.cairns.push({data:c, group:g, mirror:mirror, y:y}); }); return group;
  }function buildWindGates(){var group = new THREE.Group(); group.name = 'WindGates';
  WIND_GATES.forEach(function (gate){var y = S.heightAt(gate.x, gate.z); var g = new THREE.Group(); g.position.set(gate.x, y, gate.z); [-7.5,
  7.5].forEach(function (off){var post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 11, 7),
  new THREE.MeshLambertMaterial({color:'#7A4A26'})); post.position.set(off, 5.5, 0); post.castShadow = true; g.add(post);
  var flag = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.2), new THREE.MeshBasicMaterial({color:'#C94A38', side:THREE.DoubleSide}));
  flag.position.set(off+(off<0?1.6:-1.6), 10.2, 0); flag.name = 'WindFlag'; g.add(flag); });
  var beam = new THREE.Mesh(new THREE.BoxGeometry(16, 0.7, 0.7), new THREE.MeshLambertMaterial({color:'#D4A13E'})); beam.position.y = 11;
  g.add(beam); g.name = 'WindGate_'+gate.id; group.add(g); propObjects.windGates.push({data:gate, group:g, y:y, cooldown:0}); });
  return group; }function updatePropAnimations(time){propObjects.waystones.forEach(function (w,
  i){if (w.gem.visible){w.gem.rotation.y = time*1.6+i; w.gem.position.y = w.y+w.data.height+0.25+Math.sin(time*2+i)*0.12; }});
  propObjects.cairns.forEach(function (c, i){c.mirror.rotation.y = time*0.8+i*1.1; });
  propObjects.windGates.forEach(function (g){g.group.children.forEach(function (child){if (child.name==='WindFlag')child.rotation.y = Math.sin(time*5+g.data.id)*0.35; }); }); }Object.assign(window.SOLSPAN, {propObjects:propObjects, buildWorldProps:buildWorldProps, buildNpcSurveyors:buildNpcSurveyors, buildWaystones:buildWaystones, buildSunCairns:buildSunCairns, buildWindGates:buildWindGates, updatePropAnimations:updatePropAnimations}); 