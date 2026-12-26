var S = window.SOLSPAN; var UV_WALL = [0, 0, 0.5, 0.5]; var propObjects = {waystones:[], cairns:[], windGates:[]}; function seededRandom(seed){var s = seed>>>0;
  return function (){s = (s*1664525+1013904223)>>>0; return s/4294967296; }; }function scatterPoints(count, accept, seed,
  bounds){var rnd = seededRandom(seed), out = [], guard = 0; var b = bounds||[-1050, 1050, -1050, 1050];
  while (out.length<count&&guard++<count*60){var x = b[0]+rnd()*(b[1]-b[0]), z = b[2]+rnd()*(b[3]-b[2]); var h = S.heightAt(x, z);
  if (h<2.2)continue; if (S.distanceToRoad(x, z)<13)continue; var nearLm = LANDMARKS.some(function (lm){return Math.hypot(x-lm.x,
  z-lm.z)<46; }); if (nearLm)continue; if (accept(x, z, h, rnd))out.push({x, z, h, r:rnd()*Math.PI*2, s:0.5+rnd()*0.45});
  }return out; }function groundY(x, z, r){return Math.min(S.heightAt(x, z), S.heightAt(x+r, z), S.heightAt(x-r, z), S.heightAt(x, z+r), S.heightAt(x, z-r)); }function slopeDiff(x, z, r){var h = S.heightAt(x, z); return Math.max(Math.abs(S.heightAt(x+r, z)-h), Math.abs(S.heightAt(x-r, z)-h), Math.abs(S.heightAt(x, z+r)-h), Math.abs(S.heightAt(x, z-r)-h)); }function softGeo(geo){var p=geo.attributes.position,n=geo.attributes.normal;for(var i=0;i<p.count;i++){var h=1+Math.sin(p.getX(i)*12.9+p.getY(i)*7.7+p.getZ(i)*5.3)*.11,x=p.getX(i)*h,y=p.getY(i)*h,z=p.getZ(i)*h,l=Math.hypot(x,y,z)||1;p.setXYZ(i,x,y,z);if(n)n.setXYZ(i,x/l,y/l,z/l);}return geo;}function atlasTex(){return S.canvasTex(512, function (c, n){var q = 256;
  c.fillStyle = '#EDB'; c.fillRect(0, 0, q, q);
  c.strokeStyle = '#643'; c.lineWidth = 13;
  [8, 84, 170, 248].forEach(function (x){c.beginPath(); c.moveTo(x, 0); c.lineTo(x, q); c.stroke(); });
  [8, 128, 248].forEach(function (y){c.beginPath(); c.moveTo(0, y); c.lineTo(q, y); c.stroke(); });
  c.beginPath(); c.moveTo(8, 248); c.lineTo(84, 128); c.moveTo(248, 248); c.lineTo(170, 128); c.stroke();
  [[28, 34], [104, 34], [190, 34]].forEach(function (w){c.fillStyle = '#322'; c.fillRect(w[0], w[1], 42, 58);
  c.fillStyle = '#EC6'; c.fillRect(w[0]+5, w[1]+5, 32, 48);
  c.strokeStyle = '#643'; c.lineWidth = 5; c.strokeRect(w[0], w[1], 42, 58);
  c.beginPath(); c.moveTo(w[0]+21, w[1]); c.lineTo(w[0]+21, w[1]+58); c.stroke(); });
  c.fillStyle = '#432'; c.fillRect(104, 150, 48, 106);
  c.fillStyle = '#887'; c.fillRect(0, 228, q, 28);
  c.fillStyle = '#B53'; c.fillRect(q, 0, q, q);
  for (var y2 = 0; y2<q; y2+=32){c.fillStyle = y2%64?'#A43':'#C64'; c.fillRect(q, y2, q, 28);
  c.strokeStyle = 'rgba(90,40,24,0.55)'; c.lineWidth = 3;
  for (var x2 = q+(y2%64?16:0); x2<n; x2+=42){c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2, y2+28); c.stroke(); } }
  c.fillStyle = '#B97'; c.fillRect(0, q, q, q);
  for (var ry = 0; ry<6; ry++)for (var rx = 0; rx<3; rx++){
  c.fillStyle = (rx+ry)%2?'#CA8':'#A86';
  c.fillRect(rx*86+(ry%2)*42-42, q+ry*43, 82, 39); }
  c.strokeStyle = 'rgba(96,84,64,0.65)'; c.lineWidth = 3;
  for (var gy = q; gy<=n; gy+=43){c.beginPath(); c.moveTo(0, gy); c.lineTo(q, gy); c.stroke(); }
  for (var sx = 0; sx<q; sx+=64){c.fillStyle = sx%128?'#EDC':'#B53';
  c.fillRect(q+sx, q, 64, q); }
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(q, q, q, 26); for (var gi = 0; gi<2600; gi++){c.fillStyle = gi%2?'#46321E1A':'#FFFAEE1A'; c.fillRect((gi*40503)%n, (gi*65599)%n, 2, 2); } }, 1, 1); }
  S.atlasTex = atlasTex;
  function grassTex(){return S.canvasTex(256, function (c, n){c.clearRect(0, 0, n, n);
  for (var i = 0; i<150; i++){var x = 6+(i*37)%244, h = 90+(i*29)%130;
  c.strokeStyle = i%3?'rgba(150,124,62,0.95)':'rgba(92,116,52,0.95)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x, n); c.quadraticCurveTo(x+((i%5)-2)*5, n-h*0.6, x+((i%7)-3)*7, n-h); c.stroke(); } }, 1, 1); }
  function instanced(geo,color,points,yOff,name,colors){var vc = !!geo.attributes.color; var leaf = /Broad|Pine|Bush/.test(name); var tx = /Houses|Tents|Umbrellas/.test(name)?atlasTex():name==='Grass'?grassTex():/Harbor|Boats/.test(name)?null:S.grainTex();
  if(leaf&&tx){tx=tx.clone();tx.repeat.set(6,6);tx.needsUpdate=true;}var mesh = new THREE.InstancedMesh(geo, mkMat({color:colors||vc?'#FFF':color, vertexColors:vc, flatShading:'Houses Tents Umbrellas Rocks ShoreRocks CanyonForeground'.includes(name.split('_')[0])||/HarborForeground/.test(name), roughness:0.94, metalness:0.02,
  map:tx, bumpMap:(name==='Grass'||leaf)?null:tx, bumpScale:leaf?.07:.04,
  transparent:name==='Grass', alphaTest:name==='Grass'?0.42:0, side:name==='Grass'?THREE.DoubleSide:THREE.FrontSide}), points.length); var m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(),
  v = new THREE.Vector3(), sc = new THREE.Vector3(); points.forEach(function (p, i){e.set(p.tilt?((p.r*7)%1-0.5)*0.122:0, p.r,
  p.tilt?((p.r*13)%1-0.5)*0.122:0); q.setFromEuler(e); v.set(p.x, p.y!=null?p.y:p.h+yOff*p.s, p.z); sc.set(p.sx||p.s, p.sy||p.s,
  p.sz||p.s); m.compose(v, q, sc); mesh.setMatrixAt(i, m); if (colors)mesh.setColorAt(i, colorOf(colors[i%colors.length])); });
  if (colors&&mesh.instanceColor)mesh.instanceColor.needsUpdate = true; mesh.name = name; return mesh;
  }function pineGeometry(canopy){return S.mergeColoredGeometries([{geo:cylinderGeo(0.40, 0.62, 3.0, 8), color:'#642',
  y:1.5}, {geo:softGeo(coneGeo(3.6,5.2,14)),color:canopy,y:5.2},
  {geo:softGeo(coneGeo(2.8,4.6,14)),color:'#2A5C34',y:7.8,ry:.45},
  {geo:coneGeo(1.9, 3.8, 14), color:'#5C9438', y:10.2, ry:0.9}]); }
  function broadleafGeometry(canopy){var parts = [{geo:cylinderGeo(0.40, 0.66, 3.6, 8), color:'#5E4028', y:1.8, rz:0.05}];
  [[-1.5, 4.7, 0.5, 0.72], [1.6, 5.0, -0.4, -0.68], [0.3, 5.3, 1.3, 0.28]].forEach(function (b){
  parts.push({geo:cylinderGeo(0.12, 0.24, 2.7, 6), color:'#5E4028', x:b[0]*0.55, y:b[1], z:b[2]*0.55, rz:b[3]}); });
  [[0, 6.5, 0, 2.6, canopy], [2.3, 7.7, 0.6, 1.9, '#4E8A34'], [-2.4, 7.3, -0.5, 1.8, '#2E6B34'],
  [0.5, 9.1, 0.2, 1.7, '#7FB84A'], [-1.7, 8.7, 1.3, 1.3, '#9ACD4E'], [2.9, 6.3, -1.3, 1.25, '#3E7D33'],
  [-3.1, 6.1, 1.4, 1.15, '#5C9438'], [1.3, 8.3, -1.8, 1.2, '#C9A83E'], [-0.9, 5.7, -2.1, 1.1, '#356B2A'], [1.8, 6.0, 1.9, .95, '#D9B84A']].forEach(function (l, i){
  parts.push({geo:softGeo(icoGeo(l[3], 2)), color:l[4], x:l[0], y:l[1], z:l[2], sy:0.82+(i%3)*0.15, ry:i*0.9}); });
  return S.mergeColoredGeometries(parts); }
  function bushGeometry(){return S.mergeColoredGeometries([
  {geo:softGeo(icoGeo(0.95, 2)), color:'#4C8A38', sy:.94},
  {geo:softGeo(icoGeo(0.70, 2)), color:'#5C9438', x:0.84, y:0.62, sy:1.12},
  {geo:softGeo(icoGeo(.64,2)),color:'#2E6B34',x:-.82,y:.46,sy:.86},{geo:softGeo(icoGeo(.48,2)),color:'#D9B84A',x:.28,y:1.02,z:.48},{geo:softGeo(icoGeo(.55,2)),color:'#7FB84A',x:-.35,y:.95,z:-.55,sy:1.1},{geo:softGeo(icoGeo(.42,2)),color:'#356B2A',x:.75,y:.30,z:.65}]);}
  function houseGeometry(){var roofShape = new THREE.Shape();
  roofShape.moveTo(-4.3, 0); roofShape.lineTo(4.3, 0); roofShape.lineTo(0, 3.3); roofShape.closePath();
  var roofGeo = new THREE.ExtrudeGeometry(roofShape, {depth:7.0, bevelEnabled:false});
  roofGeo.translate(0, 0, -3.5);
  return S.mergeColoredGeometries([
  {geo:boxGeo(8.1, 0.9, 7.1), color:'#FFF', y:0.45, uv:UV_WALL},
  {geo:boxGeo(7, 5, 6), color:'#FFF', y:3.4, uv:[0, 0.5, 0.5, 1]},
  {geo:roofGeo, color:'#FFF', y:5.9, uv:[0.5, 0.5, 1, 1]},
  {geo:boxGeo(0.7, 1.7, 0.7), color:'#FFF', x:2.2, y:8.4, z:-1.2, uv:UV_WALL}]); }
  function buildWorldProps(scene){var group = groupOf(); group.name = 'WorldProps'; var hAt = S.heightAt;
  var total = 0;
  function addInst(geo, color, pts, yOff, name, colors){group.add(instanced(geo, color, pts, yOff, name, colors)); total+=pts.length; }
  var trees = scatterPoints(300, function (x, z, h){var b = S.biomeAt(x, z).id;
  return (b==='ridge'&&h>26)||(b==='harbor'&&h>6&&h<34); }, 12345, [-420, 1000, -820, 980]);
  trees = trees.filter(function (p){return Math.hypot(p.x-490, p.z-610)>85; }); trees.forEach(function (p){p.s = Math.min(1.42,
  Math.max(0.78, p.s*1.55)); p.tilt = true; }); var pines = trees.filter(function (p){return S.biomeAt(p.x, p.z).id==='ridge'; });
  var cypress = trees.filter(function (p){return S.biomeAt(p.x, p.z).id!=='ridge'; });
  var treeCols = ['#3E7D33', '#5C9438', '#7FB84A', '#C4742E'];
  treeCols.forEach(function (c, i){var subset = pines.filter(function (_, j){return j%4===i; });
  if (subset.length)addInst(pineGeometry(c), c, subset, 0, 'PineTrees3Tier_'+i); }); treeCols.forEach(function (c, i){var subset = cypress.filter(function (_, j){return j%4===i; });
  if (subset.length)addInst(broadleafGeometry(c), c, subset, 0, 'Broadleaf_'+i); });
  var houses = scatterPoints(64, function (x, z, h){return S.biomeAt(x, z).id==='harbor'&&z>430&&h>4&&h<30; }, 6789, [-420, 560, 430,
  980]); houses.forEach(function (p){p.s*=1.55; }); addInst(houseGeometry(), '#EDC', houses, 0, 'Houses', ['#FFF',
  '#FEE', '#FEC', '#FFF', '#EDC']); var rocks = scatterPoints(100, function (x, z,
  h){var b = S.biomeAt(x, z).id; return b==='canyon'||b==='caldera'; }, 24680, [-1020, 300, -520, 520]);
  rocks = rocks.filter(function (p, ri){return slopeDiff(p.x, p.z, 4)<9&&!(p.x<-480&&p.z>-80&&p.z<460&&ri%20<9); }); rocks.forEach(function (p){p.sy = p.s*0.65; p.y = groundY(p.x, p.z, 3*p.s)+0.8*p.s-0.8; if (S.biomeAt(p.x, p.z).id==='caldera'){p.sy = p.s*0.18; p.y-=p.s*0.9; }}); addInst(softGeo(icoGeo(2.6, 1)), '#954', rocks, 0, 'Rocks', ['#954', '#743', '#B75', '#643']); var docks = []; for (var i = 0; i<28; i++){var dx = 326-Math.floor(i/2)*4.6, dz = 548+(i%2?4.2:-4.2);
  docks.push({x:dx, z:dz, h:0, y:1.6, r:0, s:1}); }addInst(cylinderGeo(0.3, 0.3, 4.5, 6), '#742', docks, 0,
  'DockPosts'); var planks = meshOf(boxGeo(66, 0.35, 10),
  mkLambert({color:'#963'})); planks.position.set(296, 3.1, 548); planks.rotation.y = 0;
  planks.name = 'BayDockPlanks'; group.add(planks); var forkStone = meshOf(cylinderGeo(0.55, 1.05, 4.6, 6),
  mkMat({color:'#654', roughness:0.92, flatShading:true})); var fsY = groundY(-678, 218, 5);
  forkStone.position.set(-678, fsY+2.1, 218); forkStone.rotation.y = 0.6; forkStone.name = 'ForkWaystone52m'; group.add(forkStone);
  var forkGem = meshOf(new THREE.OctahedronGeometry(0.34), mkMat({color:'#59A', roughness:0.3, metalness:0.35}));
  forkGem.position.set(-678, fsY+4.45, 218); forkGem.name = 'ForkWaystoneGem'; group.add(forkGem);
  var shore = [], srnd = seededRandom(13579); for (var si2 = 0; si2<44; si2++){var ang = Math.PI*(0.55+srnd()*1.15);
  var sx = 250+Math.cos(ang)*300*(0.92+srnd()*0.16); var sz = 560+Math.sin(ang)*220*(0.92+srnd()*0.16); if (S.distanceToRoad(sx,
  sz)<16)continue; var ss = 0.7+srnd()*0.9; shore.push({x:sx, z:sz, h:0, y:Math.max(hAt(sx, sz), -0.5)+1.4*ss, r:srnd()*6.28, s:ss});
  }shore.slice(0, 20).forEach(function (q, k){var c = [[70, 612], [128, 662], [205, 700], [42, 545]][k/5|0]; q.x = c[0]+(k%5-2)*9;
  q.z = c[1]+(k%2)*8-4; q.y = 0.25; q.sx = 2.4; q.sy = 0.7; q.sz = 2.1; }); addInst(softGeo(icoGeo(1.9, 1)), '#666', shore, 0, 'ShoreRocks', ['#666', '#776']); var bushes = scatterPoints(96, function (x,
  z){return S.distanceToRoad(x, z)<38; }, 97531, [330, 600, 370, 555]); bushes.forEach(function (p){p.s*=1.50; p.sy = p.s*1.15; p.y = p.h+0.18*p.s; });
  addInst(bushGeometry(), '#574', bushes, 0, 'RoadsideFlowerBushes', ['#9ACD4E', '#7FB84A', '#C9D86A', '#5C9438']);
  var boatGeo = S.mergeColoredGeometries([{geo:boxGeo(3.2, 1.4, 10), color:'#842', y:0.8},
  {geo:coneGeo(1.7, 4.4, 4), color:'#842', y:0.8, z:-7, rx:-Math.PI/2, ry:Math.PI/4},
  {geo:cylinderGeo(0.16, 0.2, 11, 6), color:'#532', y:6.4}, {geo:coneGeo(3.1, 9.6, 3), color:'#E8B85C',
  y:6.6, z:1.8, sx:0.16, sz:0.72}, {geo:coneGeo(2.2, 7.4, 3), color:'#F84', y:5.4, z:-2.6, sx:0.16, sz:0.66}]);
  var boats = [[150, 505, 0.7, 2.6], [225, 565, 2.4, 3.1], [109, 445, 1.2, 2.1], [270, 475, 2.9, 2.3], [175, 625, 0.2, 1.9], [290, 590, 1.8,
  1.7]].map(function (b){return{x:b[0], z:b[1], h:0, y:0.25, r:b[2], s:b[3]*0.55}; }); addInst(boatGeo, '#FFF', boats, 0,
  'Boats'); var tentGeo = S.mergeColoredGeometries([
  {geo:boxGeo(5.6, 0.3, 5.6), color:'#FFF', y:4.55, rx:0.16, uv:[0.5, 0, 1, 0.5]},
  {geo:cylinderGeo(0.11, 0.13, 4.4, 6), color:'#742', x:-2.5, y:2.2, z:-2.5, uv:UV_WALL},
  {geo:cylinderGeo(0.11, 0.13, 4.4, 6), color:'#742', x:2.5, y:2.2, z:-2.5, uv:UV_WALL},
  {geo:cylinderGeo(0.11, 0.13, 3.6, 6), color:'#742', x:-2.5, y:1.8, z:2.5, uv:UV_WALL},
  {geo:cylinderGeo(0.11, 0.13, 3.6, 6), color:'#742', x:2.5, y:1.8, z:2.5, uv:UV_WALL},
  {geo:boxGeo(3.6, 1.1, 1.6), color:'#853', y:0.85, z:-0.6, uv:UV_WALL},
  {geo:boxGeo(1.1, 1.1, 1.1), color:'#A74', x:-1.8, y:0.55, z:1.4, uv:UV_WALL},
  {geo:boxGeo(0.9, 0.9, 0.9), color:'#C96', x:1.9, y:0.45, z:1.2, uv:UV_WALL}]);
  var tents = scatterPoints(30, function (x, z){var d = S.distanceToRoad(x, z); return d>17&&d<52; }, 424242, [395, 580, 430, 625]);
  tents.forEach(function (p){p.s*=1.40; }); [[387, 591, 1.2], [400, 568, 1.25], [414, 544, 1.2], [428, 520,
  1.15]].forEach(function (p){tents.push({x:p[0], z:p[1], h:hAt(p[0], p[1]), r:0.5, s:p[2]}); }); addInst(tentGeo, '#FFF',
  tents, 0, 'Tents', ['#FFF', '#EED', '#FFF', '#EDC']);
  var umbGeo = S.mergeColoredGeometries([{geo:cylinderGeo(0.14, 0.18, 7.5, 6), color:'#742', y:3.75, uv:UV_WALL},
  {geo:coneGeo(5.2, 1.9, 9), color:'#FFF', y:7.9, uv:[0.5, 0, 1, 0.5]}]); var umbs = [[392, 586], [407, 561], [422, 537], [437, 513], [380,
  598]].map(function (p){return{x:p[0], z:p[1], h:hAt(p[0], p[1]), r:0.4, s:0.90}; }); addInst(umbGeo, '#FFF', umbs, 0,
  'Umbrellas', ['#FFF', '#EED', '#DEE', '#FEC', '#FFF']); var penGeo = coneGeo(1.8, 3.6,
  3); penGeo.rotateZ(Math.PI); penGeo.scale(1, 1, 0.16); var pens = [], poles = [], bring = S.roadSamples.sunring, bstart = 0, bbest = 1e18;
  bring.forEach(function (q, qi){var bd = Math.hypot(q.x-345, q.z-615); if (bd<bbest){bbest = bd; bstart = qi; }});
  function roadSide(qi, off){var q = bring[qi], qn = bring[Math.min(bring.length-1, qi+1)],
  qp = bring[Math.max(0, qi-1)], qdx = qn.x-qp.x, qdz = qn.z-qp.z, ql = Math.hypot(qdx, qdz)||1;
  var px2 = q.x+(-qdz/ql)*off, pz2 = q.z+(qdx/ql)*off; return{x:px2, z:pz2, h:hAt(px2, pz2), r:0, s:1}; }
  for (var bs = 0; bs<6; bs++){var bq = bstart+8+bs*2, pa = roadSide(bq, -13), pb = roadSide(bq, 13);
  poles.push(pa); poles.push(pb);
  for (var bp = 0; bp<7; bp++){var bt = (bp+0.5)/7, px = pa.x+(pb.x-pa.x)*bt, pz = pa.z+(pb.z-pa.z)*bt;
  pens.push({x:px, z:pz, h:0, r:0.5, s:0.45, y:Math.max(pa.h, pb.h)+10.6-Math.sin(bt*Math.PI)*2.1}); }}addInst(cylinderGeo(0.16, 0.2, 11.5, 6), '#742', poles, 5.75,
  'BuntingPoles'); addInst(penGeo, '#FFF', pens, 0, 'Bunting', ['#C54', '#EDC', '#368', '#D83', '#D95', '#584']); var chv = [], edge = [], mile = [], ring = S.roadSamples.sunring; for (var ri = 0;
  ri<ring.length-1; ri++){var ra = ring[ri], rb = ring[ri+1]; if (ra.x<295||ra.x>485||ra.z<415||ra.z>660)continue; var rdx = rb.x-ra.x,
  rdz = rb.z-ra.z, rdl = Math.hypot(rdx, rdz)||1; var rox = -rdz/rdl, roz = rdx/rdl, rhd = Math.atan2(rdx, rdz);
  if (ri%2===0&&mile.length<20){var ms = mile.length%2?1:-1; var mx = ra.x+rox*ms*8.2, mz = ra.z+roz*ms*8.2; mile.push({x:mx, z:mz,
  h:hAt(mx, mz), r:rhd, s:1}); }if (ri%2===0)[-1, 1].forEach(function (sg){var ex = ra.x+rox*sg*8.6, ez = ra.z+roz*sg*8.6;
  if (ra.z<608&&hAt(ex, ez)>1.5)edge.push({x:ex, z:ez, h:0, y:hAt(ex, ez)+0.7, r:ri*sg, s:1.60}); });
  }  edge.forEach(function (p){p.sy = p.s*1.15; }); addInst(bushGeometry(), '#473', edge, 0, 'Bushes', ['#9ACD4E', '#C9D86A', '#7FB84A', '#5C9438']); addInst(S.mergeColoredGeometries([
  {geo:cylinderGeo(0.30, 0.42, 1.55, 6), color:'#CBA', y:0.78},
  {geo:cylinderGeo(0.34, 0.34, 0.16, 6), color:'#974', y:1.32},
  {geo:cylinderGeo(0.24, 0.30, 0.22, 6), color:'#DCB', y:1.62}]), '#FFF', mile, 0,
  'SunMilestones'); var slabs = shore.slice(0, 6).map(function (q){return{x:q.x+14, z:q.z+6, h:0, y:0.3, r:q.r, s:1, sx:2.6, sy:0.55,
  sz:1.9}; }); addInst(softGeo(icoGeo(1.9, 1)), '#776', slabs, 0, 'ShoreSlabs');
  var lampGeo = S.mergeColoredGeometries([
  {geo:cylinderGeo(0.42, 0.55, 0.7, 6), color:'#887', y:0.35},
  {geo:cylinderGeo(0.09, 0.13, 5.4, 6), color:'#443', y:3.2},
  {geo:cylinderGeo(0.07, 0.07, 1.5, 5), color:'#443', x:0.62, y:5.85, rz:Math.PI/2},
  {geo:coneGeo(0.62, 0.55, 8), color:'#433', x:1.3, y:6.15},
  {geo:sphereGeo(0.38, 10, 8), color:'#FD5', x:1.3, y:5.72}]); var lamps = []; for (var li = 0; li<16; li++){var lp = roadSide(bstart+li*2, li%2?13.5:-13.5);
  lp.s = 1.15; lamps.push(lp); }addInst(lampGeo, '#FFF', lamps, 0, 'DockLamps'); var mill = groupOf(), millY = hAt(372,
  532); mill.position.set(372, millY, 532); var stoneTex = atlasTex(); stoneTex.repeat.set(0.5, 0.5); stoneTex.offset.set(0, 0);
  var tower = meshOf(cylinderGeo(3.4, 4.8, 25, 10),
  mkMat({map:stoneTex, roughness:0.92})); tower.position.y = 12.5;
  tower.castShadow = true; tower.receiveShadow = true; mill.add(tower);
  var millBase = meshOf(cylinderGeo(6.2, 7.0, 1.6, 10),
  mkMat({map:stoneTex, roughness:0.92})); millBase.position.y = 0.8; mill.add(millBase);
  var millDoor = meshOf(boxGeo(1.7, 3.4, 0.3),
  mkMat({color:'#432', roughness:0.9}));
  millDoor.position.set(0, 2.4, -4.55); mill.add(millDoor);
  var cap = meshOf(coneGeo(4.4, 5, 10), mkLambert({color:'#D63'})); cap.position.y = 27;
  mill.add(cap); for (var bi = 0; bi<4; bi++){var blade = meshOf(boxGeo(1.9, 13.5, 0.14),
  mkMat({color:'#EDC', roughness:0.9, side:THREE.DoubleSide})); var holder = groupOf(); blade.position.y = 6.75; holder.add(blade); [3.4, 6.75, 10.1].forEach(function (ly){var lat = meshOf(boxGeo(2.05, 0.30, 0.22), mkMat({color:'#864', roughness:0.9})); lat.position.y = ly; holder.add(lat); });
  holder.rotation.z = bi*Math.PI/2+0.5; holder.position.set(0, 22.5, -4.4); mill.add(holder); }mill.name = 'HarborWindmill'; group.add(mill);
  var fg = [], cr = [], bu = []; for (var fi = 0; fi<112; fi++){var fx = 252+(fi*37)%228, fz = 502+(fi*53)%178;
  if (S.distanceToRoad(fx, fz)>7){var fs = 0.62+(fi%5)*0.24; fg.push({x:fx, z:fz, h:hAt(fx, fz), r:fi*1.7, s:fs, sy:fs*0.95}); }}addInst(bushGeometry(), '#473', fg, 0.32, 'HarborForeground', ['#9ACD4E', '#7FB84A', '#C9D86A', '#5C9438', '#7FB84A']);
  var canyonFg = []; for (var cfi = 0; cfi<210; cfi++){var cfx = cfi%2?-636+(cfi*29)%78:-764+(cfi*31)%92, cfz = 132+(cfi*53)%216;
  if (S.distanceToRoad(cfx, cfz)>9)canyonFg.push({x:cfx, z:cfz, h:groundY(cfx, cfz, 4), r:cfi*1.31, s:1.05+(cfi%5)*0.45}); }
  canyonFg = canyonFg.filter(function (p){return slopeDiff(p.x, p.z, 4)<24; }); canyonFg.forEach(function (p){p.sy = p.s*0.70; }); addInst(softGeo(icoGeo(1.25, 1)), '#853', canyonFg, -0.55, 'CanyonForeground', ['#954', '#743', '#B75', '#68453B']);
  var canyonSpires = []; for (var csi = 0; csi<177; csi++){var csx = -628+(csi*23)%76, csz = 178+(csi*41)%168;
  if (S.distanceToRoad(csx, csz)>11)canyonSpires.push({x:csx, z:csz, h:hAt(csx, csz), y:groundY(csx, csz, 4)+0.6, r:csi*0.9,
  s:1, sx:2.1+(csi%3)*0.7, sy:2.3+(csi%4)*0.5, sz:2.1+(csi%3)*0.7}); }
  var spireGeo = S.mergeColoredGeometries([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k){return{geo:softGeo(new THREE.OctahedronGeometry(0.62-(k%3)*0.12, 1)), color:k%2?'#9E5A3C':'#B57852', x:(k%3-1)*0.75, z:((k/3|0)-1)*0.7, y:-0.6+(k%3)*0.55, sx:1.3, sy:1.35, sz:1.3, ry:k*0.8, rz:(k%3-1)*0.22}; }));
  for (var sfi = 0; sfi<20; sfi++){var sfx = -606+(sfi*17)%52, sfz = 238+(sfi*23)%58; canyonSpires.push({x:sfx, z:sfz, h:groundY(sfx, sfz, 3), y:groundY(sfx, sfz, 3)+0.4, r:sfi*1.3, s:1, sx:1.5+(sfi%3)*0.5, sy:1.9+(sfi%4)*0.45, sz:1.5+(sfi%3)*0.5}); } canyonSpires = canyonSpires.filter(function (p){return slopeDiff(p.x, p.z, 4)<24; }); addInst(spireGeo, '#7CD4EC', canyonSpires, 0, 'CanyonCrystalSpires',
  ['#7FC4C9', '#D9B96A', '#C98A5B', '#E8DCC2', '#6E9A6B', '#CBC']);
  for (var ci2 = 0; ci2<44; ci2++){var cx2 = -790+(ci2*47)%190, cz2 = -560+(ci2*61)%150;
  if (cx2>-770&&cx2<-670&&cz2>-560&&cz2<-440)cz2+=6; cr.push({x:cx2, z:cz2, h:hAt(cx2, cz2), r:ci2, s:0.32+(ci2%3)*0.18}); }addInst(new THREE.OctahedronGeometry(0.9, 0),
  '#EAF6F8', cr, 0.7, 'SaltCrystals', ['#FFF', '#AFCFD8', '#7CD4EC']);
  for (var bi2 = 0; bi2<26; bi2++){bu.push({x:150+(bi2*41)%210, z:560+(bi2*29)%110, h:0, y:0.55, r:bi2, s:1}); }
  addInst(coneGeo(0.75, 2.2, 7), '#FF8A3D', bu, 0, 'BayBuoys', ['#FF8A3D', '#FFD859', '#2D6E96']);
  var grassPts = [];
  for (var gi = 0; gi<25; gi++){var gp = gi<17?roadSide(bstart+gi*2, gi%2?8.4:-8.4):
  {x:-752+(gi-17)*17, z:-468+(gi%3)*9, h:0, r:gi, s:1};
  gp.h = hAt(gp.x, gp.z); gp.s = 1.15; grassPts.push(gp); }
  var grassGeo = S.mergeColoredGeometries([
  {geo:new THREE.PlaneGeometry(2.6, 1.7), color:'#FFF', y:0.85},
  {geo:new THREE.PlaneGeometry(2.6, 1.7), color:'#F2E8D8', y:0.85, ry:Math.PI/2}]);
  addInst(grassGeo, '#FFF', grassPts, 0, 'Grass');
  var saltParts = []; for (var sgx = 0; sgx<27; sgx++)for (var sgz = 0; sgz<23; sgz++){
  var spx = -828+sgx*7.8+(sgz%2)*3.9+Math.sin(sgx*12.9+sgz*7.7)*1.5, spz = -582+sgz*7.0+Math.cos(sgx*5.3+sgz*11.1)*1.4;
  if (S.distanceToRoad(spx, spz)<10)continue;
  saltParts.push({geo:cylinderGeo(3.4, 3.7, .14, 6), color:['#E8C88A', '#DFB878', '#D9A86A', '#C99858'][(sgx*3+sgz)%4],
  x:spx, y:hAt(spx, spz)-0.03, z:spz, ry:Math.sin(sgx*3.1+sgz)*0.5}); }
  var saltCrust = meshOf(S.mergeColoredGeometries(saltParts),
  (function(){var t=S.grainTex().clone();t.repeat.set(4,4);t.needsUpdate=true;return mkMat({vertexColors:true,map:t,roughness:.82,metalness:.02});})()); saltCrust.castShadow = false;
  group.add(saltCrust);
  total+=6; group.add(buildNpcSurveyors()); total+=12; group.add(buildWaystones()); group.add(buildSunCairns());
  group.add(buildWindGates()); group.userData.instanceTotal = total; S.instanceTotal = total; scene.add(group); return group;
  }function buildNpcSurveyors(){var group = groupOf(); group.name = 'NpcSurveyors';
  var cfgs = [
  {coat:'#A64B38', scarf:'#E5D8BE', hat:'#7C6047', hatScale:0.82},
  {coat:'#2E6A6B', scarf:'#DBA241', hat:'#D7CEBC', hatScale:0.9},
  {coat:'#8C6340', scarf:'#B84A39', hat:'#B96', hatScale:1.12},
  {coat:'#35506B', scarf:'#C45A3D', hat:'#C2AD88'},
  {coat:'#4F6B40', scarf:'#D49E48', hat:'#543', hatScale:0.78},
  {coat:'#5C4D6E', scarf:'#DFC27D', hat:'#493E58', hatScale:0.86}];
  var rots = [3.35, 2.45, -2.30, 2.6, -1.1, 0.8];
  S.NPCS.forEach(function (n, ni){var mesh = meshOf(S.travelerGeometry(cfgs[ni]),
  mkMat({vertexColors:true, roughness:0.88, metalness:0.03}));
  mesh.position.set(n.x, Math.max(S.heightAt(n.x,n.z),S.roadSurfaceY(n.x,n.z)), n.z); mesh.rotation.y = rots[ni];
  mesh.name = 'Npc_'+n.id; group.add(mesh); });
  return group; }
  function buildWaystones(){var group = groupOf(); group.name = 'Waystones';
  WAYSTONES.forEach(function (w){var y = S.heightAt(w.x, w.z); var stone = meshOf(cylinderGeo(0.55, 0.95, w.height, 6),
  mkMat({color:'#6E5B4C', roughness:0.92, flatShading:true})); stone.position.set(w.x, y+w.height/2-0.45,
  w.z); stone.rotation.y = w.id*0.7; stone.name = 'WaystoneRelic_'+w.id; var gem = meshOf(new THREE.OctahedronGeometry(0.38),
  mkMat({color:'#5B9DA3', roughness:0.3, metalness:0.35})); gem.position.set(w.x, y+w.height+0.15, w.z); group.add(stone); group.add(gem);
  propObjects.waystones.push({data:w, stone, gem, y}); }); return group;
  }function buildSunCairns(){var group = groupOf(); group.name = 'SunCairns6';
  SUN_CAIRNS.forEach(function (c){var y = S.heightAt(c.x, c.z); var g = groupOf(); g.position.set(c.x, y, c.z); [2.6, 1.9,
  1.25].forEach(function (r, i){var rock = meshOf(new THREE.DodecahedronGeometry(r, 0),
  mkLambert({color:'#EAE4D6', flatShading:true})); rock.position.y = 1+i*1.9; rock.castShadow = true; g.add(rock); });
  var mirror = meshOf(new THREE.CircleGeometry(1.5, 22), mkPhong({color:'#FFD859', emissive:0x775500,
  side:THREE.DoubleSide, shininess:110})); mirror.position.y = 7.4; mirror.rotation.x = -0.5; g.add(mirror); g.name = 'SunCairn_'+c.id;
  group.add(g); propObjects.cairns.push({data:c, group:g, mirror, y}); }); return group;
  }function buildWindGates(){var group = groupOf(); group.name = 'WindGates';
  WIND_GATES.forEach(function (gate){var y = S.heightAt(gate.x, gate.z); var g = groupOf(); g.position.set(gate.x, y, gate.z); [-7.5,
  7.5].forEach(function (off){var post = meshOf(cylinderGeo(0.35, 0.45, 11, 7),
  mkLambert({color:'#7A4A26'})); post.position.set(off, 5.5, 0); post.castShadow = true; g.add(post);
  var flag = meshOf(new THREE.PlaneGeometry(3.2, 1.2), mkBasic({color:'#C94A38', side:THREE.DoubleSide}));
  flag.position.set(off+(off<0?1.6:-1.6), 10.2, 0); flag.name = 'WindFlag'; g.add(flag); });
  var beam = meshOf(boxGeo(16, 0.7, 0.7), mkLambert({color:'#D4A13E'})); beam.position.y = 11;
  g.add(beam); g.name = 'WindGate_'+gate.id; group.add(g); propObjects.windGates.push({data:gate, group:g, y, cooldown:0}); });
  return group; }function updatePropAnimations(time){propObjects.waystones.forEach(function (w,
  i){if (w.gem.visible){w.gem.rotation.y = time*1.6+i; w.gem.position.y = w.y+w.data.height+0.15+Math.sin(time*2+i)*0.05; }});
  propObjects.cairns.forEach(function (c, i){c.mirror.rotation.y = time*0.8+i*1.1; });
  propObjects.windGates.forEach(function (g){g.group.children.forEach(function (child){if (child.name==='WindFlag')child.rotation.y = Math.sin(time*5+g.data.id)*0.35; }); }); }exportS({propObjects, buildWorldProps, buildNpcSurveyors, buildWaystones, buildSunCairns, buildWindGates, updatePropAnimations}); 