var S = window.SOLSPAN; function clamp01(v){return Math.max(0, Math.min(1, v)); }function smoothstep(a, b, v){var t = clamp01((v-a)/(b-a));
  return t*t*(3-2*t); }function lerp(a, b, t){return a+(b-a)*t; }function hashNoise(x,
  z){return Math.sin(x*0.011+Math.sin(z*0.013)*2.1)*0.55+Math.sin(z*0.017+Math.sin(x*0.009)*1.7)*0.3+Math.sin((x+z)*0.004)*0.45;
  }function boxWeight(x, z, x0, x1, z0, z1, feather){return smoothstep(x0-feather, x0+feather, x)*(1-smoothstep(x1-feather, x1+feather,
  x))*smoothstep(z0-feather, z0+feather, z)*(1-smoothstep(z1-feather, z1+feather, z)); }var SHADOW_LINE = [[-560, 420], [-625, 300], [-655,
  170], [-690, 60], [-720, -40]]; function distToShadowLine(x, z){var best = 1e9; for (var i = 0; i<SHADOW_LINE.length-1;
  i++){var a = SHADOW_LINE[i], b = SHADOW_LINE[i+1]; var dx = b[0]-a[0], dz = b[1]-a[1], len2 = dx*dx+dz*dz;
  var t = clamp01(((x-a[0])*dx+(z-a[1])*dz)/len2); best = Math.min(best, Math.hypot(x-(a[0]+dx*t), z-(a[1]+dz*t))); }return best;
  }function inShadow(x, z){return x>-790&&x<-520&&z>-90&&z<460&&distToShadowLine(x, z)<52; }function biomeAt(x, z){x+=hashNoise(x*0.006,z*0.006)*95; z+=hashNoise(z*0.006,x*0.006)*95; var dc = Math.hypot(x-0,
  z-(-220)); if (dc<300)return BIOMES[4]; if (x>=-940&&x<=-140&&z>=-960&&z<=-280)return BIOMES[2];
  if (x>=-1020&&x<=-240&&z>=-340&&z<=520)return BIOMES[1]; if (x>=220&&x<=1000&&z>=-820&&z<=440)return BIOMES[3]; return BIOMES[0];
  }function baseHeight(x, z){var r = Math.hypot(x, z); var th = Math.atan2(z, x);
  var coastR = 960+115*Math.sin(3*th-0.4)+75*Math.cos(5*th+0.8)+45*Math.sin(2*th+1.2); var coast = 1-smoothstep(coastR-90, coastR+90, r);
  var lagoon = Math.exp(-(Math.pow(x+760, 2)+Math.pow(z+760, 2))/(2*190*190)); var bay = Math.exp(-(Math.pow(x-60, 2)+Math.pow(z-1010,
  2))/(2*240*240)); coast = clamp01(coast-lagoon*0.55-bay*0.4); var hills = 26+hashNoise(x, z)*13; var ridgeW = boxWeight(x, z, 220, 1000,
  -820, 440, 160); hills+=ridgeW*(34+hashNoise(x*1.4, z*1.4)*16); var canyonW = boxWeight(x, z, -1020, -240, -340, 520, 150);
  hills+=canyonW*(30+Math.abs(hashNoise(x*0.8, z*0.8))*26); var h = hills*coast-(1-coast)*16; var saltW = boxWeight(x, z, -940, -140, -960,
  -280, 130); h = lerp(h, 4.5+hashNoise(x*2, z*2)*1.6, saltW*0.92); var harborW = boxWeight(x, z, -420, 480, 320, 980, 150); h = lerp(h,
  15+hashNoise(x, z)*6+Math.max(0, 700-z)*0.012, harborW*0.75); var spawnD = Math.hypot(x-0, z-910); h = lerp(h, 12, (1-smoothstep(40, 190,
  spawnD))*0.9); var bayD = Math.pow((x-250)/340, 2)+Math.pow((z-560)/250, 2); bayD*=1+hashNoise(x*6, z*6)*0.45;
  if (bayD<1.6){var rd = 1e9, seg = [[170, 660, 345, 615], [345, 615, 520, 340]]; for (var si = 0; si<2; si++){var e = seg[si],
  dx = e[2]-e[0], dz = e[3]-e[1]; var t = clamp01(((x-e[0])*dx+(z-e[1])*dz)/(dx*dx+dz*dz)); rd = Math.min(rd, Math.hypot(x-e[0]-dx*t,
  z-e[1]-dz*t)); }var pd = Math.min(Math.hypot(x-475, z-640), Math.hypot(x-430, z-560), Math.hypot(x-400, z-520), Math.hypot(x-210,
  z-700)); h = lerp(h, -6, (1-smoothstep(0.5, 1.5, bayD))*0.96*smoothstep(9, 30, rd)*smoothstep(10, 30, pd)); }var sd = distToShadowLine(x,
  z); if (canyonW>0.05&&z>-120&&z<500){var wall = 62*Math.exp(-Math.pow((sd-105)/62, 2)); h+=wall*canyonW; h = lerp(h, 6, (1-smoothstep(26,
  58, sd))*canyonW); }var dc = Math.hypot(x, z+220); var cone = 145*Math.exp(-Math.pow(dc/235, 2))+30*Math.exp(-Math.pow(dc/430, 2));
  var terraced = Math.round(cone/14)*14; h = Math.max(h, lerp(cone, terraced, 0.35)*(1-smoothstep(430, 620, dc))+h*smoothstep(430, 620,
  dc)); if (dc<70)h = lerp(h, 145, 1-smoothstep(24, 70, dc)); for (var i = 0; i<LANDMARKS.length; i++){var lm = LANDMARKS[i];
  if (lm.id==='crown')continue; var dd = Math.hypot(x-lm.x, z-lm.z); if (dd<110)h = lerp(h, lm.baseY, (1-smoothstep(38, 110, dd))*0.92);
  }return h; }function heightAt(x, z){var h = baseHeight(x, z); if (S.roadSegments&&S.roadSegments.length){var n = S.nearestRoadInfo(x, z);
  if (n.dist<42){var w = 1-smoothstep(8, 34, n.dist); h = lerp(h, n.h, w*w*0.96); }}return h; }function normalAt(x, z){var e = 2.5,
  hl = heightAt(x-e, z), hr = heightAt(x+e, z), hd = heightAt(x, z-e), hu = heightAt(x, z+e); var nx = hl-hr, nz = hd-hu, ny = 2*e,
  len = Math.hypot(nx, ny, nz)||1; return{x:nx/len, y:ny/len, z:nz/len}; }function terrainColor(x, z, h){var P = SOLSPAN_CONFIG.palette, c;
  var bx = x+hashNoise(x*0.6, z*0.6)*75, bz = z+hashNoise(z*0.6, x*0.6)*75; var b = biomeAt(bx, bz);
  if (h<-0.4)c = new THREE.Color('#4CA8A8').lerp(new THREE.Color('#1C4E69'), clamp01(-h/14)); else if (h<=1.2+hashNoise(x*2.2,
  z*2.2)*2.4)c = new THREE.Color(Math.max(Math.abs(heightAt(x+4, z)-h), Math.abs(heightAt(x, z+4)-h))/4>0.22?'#B99B6B':'#D6C396'); else if (h<=3.4)c = new THREE.Color('#D6C396'); else if (inShadow(x,
  z)&&h<16)c = new THREE.Color('#5A4A52').lerp(new THREE.Color(Math.floor((x+z)/9)%2?'#7A5A4E':'#3E3542'), 0.55); else if (b.id==='salt'){var lakes = [[-760, -650, 70, 32.5], [-430, -760, 55, 25], [-320,
  -430, 45, 21]]; var pool = lakes.some(function (L){return Math.pow((x-L[0])/L[2], 2)+Math.pow((z-L[1])/L[3], 2)<1; });
  c = new THREE.Color(pool?P.saltPool:P.salt); if (!pool)c.lerp(new THREE.Color(Math.abs(hashNoise(x*1.7, z*1.7))>0.72?'#B8B3A4':'#EDE8DA'), 0.45);
  }else if (b.id==='canyon')c = new THREE.Color(h>55?P.canyonTerrace:P.canyonWall).lerp(new THREE.Color(Math.floor(h/9)%3===0?'#9A4F34':Math.floor(h/9)%3===1?'#D18B5A':'#B96A42'), 0.38);
  else if (b.id==='ridge')c = new THREE.Color(h>82?'#B5A462':h>48?'#6E8C4A':'#47633B');
  else if (b.id==='caldera')c = new THREE.Color(Math.floor(h/16)%2===0?'#3E4454':'#252B38').lerp(new THREE.Color(P.brass), h>122?0.3:0.06);
  else c = new THREE.Color(h>30?'#9A8A54':'#6E7F46').lerp(new THREE.Color('#35502E'), 0.60+clamp01((h-8)/40)*0.25);
  var shade = 0.92+clamp01(h/150)*0.10+hashNoise(x*3, z*3)*0.03; return[Math.min(1, c.r*shade), Math.min(1,
  c.g*shade), Math.min(1, c.b*shade)]; }function canvasTex(size, draw, rx, ry){var cv = document.createElement('canvas');
  cv.width = cv.height = size; draw(cv.getContext('2d'), size); var t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }function grainTex(){return canvasTex(256, function (c, n){c.fillStyle = '#F6F1E6'; c.fillRect(0, 0, n, n); for (var i = 0; i<90; i++){var x = (i*73)%n, y = (i*149)%n, r = 18+(i*29)%31; var g = c.createRadialGradient(x, y, 0, x, y, r); var a = 0.04+(i%4)*0.01; g.addColorStop(0, i%2?'rgba(96,72,40,'+a+')':'rgba(255,255,255,'+a+')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }c.strokeStyle = 'rgba(90,64,36,0.06)'; c.lineWidth = 5; for (var k = -n; k<n*2; k+=34){c.beginPath(); c.moveTo(k, 0); c.bezierCurveTo(k+34, 80, k-28, 176, k+14, n); c.stroke(); }}, 118, 118);
  }function waterTex(){return canvasTex(512, function (c, n){var g = c.createLinearGradient(0, 0, n, n); g.addColorStop(0, '#5E9AA3'); g.addColorStop(0.55, '#356E82'); g.addColorStop(1, '#224E63'); c.fillStyle = g; c.fillRect(0, 0, n, n); for (var j = 0; j<26; j++){var px = (j*83)%n, py = (j*131)%n, pr = 34+(j%5)*17; var pg = c.createRadialGradient(px, py, 0, px, py, pr); pg.addColorStop(0, j%2?'rgba(8,62,88,0.20)':'rgba(220,235,232,0.16)'); pg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, 7); c.fill(); } for (var i = 0; i<130; i++){var y = (i*37)%n, x = (i*91)%n, w = 18+(i%5)*9; c.strokeStyle = 'rgba(220,235,232,0.07)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x+w/2, y-3, x+w, y); c.stroke(); }}, 55, 55);
  }S.canvasTex = canvasTex; function buildTerrainMesh(scene){var seg = 216, size = SOLSPAN_CONFIG.worldSize;
  var geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI/2); var pos = geo.attributes.position,
  colors = new Float32Array(pos.count*3); for (var i = 0; i<pos.count; i++){var x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z);
  pos.setY(i, h); var c = terrainColor(x, z, h); colors[i*3] = c[0]; colors[i*3+1] = c[1]; colors[i*3+2] = c[2]; }geo.setAttribute('color',
  new THREE.BufferAttribute(colors, 3)); geo.computeVertexNormals(); var mesh = new THREE.Mesh(geo,
  new THREE.MeshStandardMaterial({vertexColors:true, flatShading:false, map:grainTex(), roughness:0.96, metalness:0.0})); mesh.name = 'SolspanIslandTerrain2400m';
  mesh.receiveShadow = true; scene.add(mesh); return mesh; }function buildOceanMesh(scene){var geo = new THREE.PlaneGeometry(5200, 5200, 96, 96); geo.rotateX(-Math.PI/2); var op = geo.attributes.position, oc = new Float32Array(op.count*3); for (var oi = 0; oi<op.count; oi++){var oh = baseHeight(op.getX(oi), op.getZ(oi)); var occ = new THREE.Color(oh>-0.6?'#DCEBE8':'#7FB8BC').lerp(new THREE.Color('#1C4E69'), clamp01(-oh/16)); oc[oi*3] = occ.r; oc[oi*3+1] = occ.g; oc[oi*3+2] = occ.b; }geo.setAttribute('color', new THREE.BufferAttribute(oc, 3)); var wt = waterTex(); var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({vertexColors:true, map:wt, bumpMap:wt, bumpScale:0.35, roughness:0.16, metalness:0.12, transparent:true, opacity:0.98})); mesh.position.y = 0; mesh.name = 'Sea'; scene.add(mesh); return mesh;
  }function buildSkyDome(scene){var cv=document.createElement('canvas');cv.width=1024;cv.height=512;var c=cv.getContext('2d');var g=c.createLinearGradient(0,0,0,512);[[0,'#1F4E7E'],[.42,'#4A7FA8'],[.68,'#9FB8BC'],[.84,'#E2D5BE'],[1,'#E8D9BE']].forEach(function(q){g.addColorStop(q[0],q[1]);});c.fillStyle=g;c.fillRect(0,0,1024,512);
  var seed=11,rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647;};
  for (var i=0;i<44;i++){var x=rnd()*1024,y=128+Math.sqrt(rnd())*120,s=.34+rnd()*.5;
    var puffs=[];for (var j=0;j<7;j++)puffs.push([(j-3)*19*s+(rnd()-.5)*14*s,
      (rnd()-.5)*13*s-Math.abs(j-3)*2.2*s,(15+rnd()*17)*s*(1-Math.abs(j-3)*.1)]);
    [[7*s,'rgba(96,124,158,.38)'],[0,'rgba(255,249,236,.82)'],[-6*s,'rgba(255,255,255,.95)']]
    .forEach(function(layer){c.fillStyle=layer[1];c.shadowColor=layer[1];c.shadowBlur=16*s;
      puffs.forEach(function (p){for (var k=-1;k<2;k++){c.beginPath();
        c.ellipse(x+k*1024+p[0],y+p[1]+layer[0],p[2],p[2]*.52,0,0,7);c.fill();}});});}
  var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; var mesh = new THREE.Mesh(new THREE.SphereGeometry(3400, 32, 18), new THREE.MeshBasicMaterial({map:tex, side:THREE.BackSide, depthWrite:false, fog:false, toneMapped:false})); mesh.name = 'SkyDome'; scene.add(mesh); return mesh; }Object.assign(window.SOLSPAN,
  {baseHeight:baseHeight, heightAt:heightAt, normalAt:normalAt, biomeAt:biomeAt, inShadow:inShadow, buildTerrainMesh:buildTerrainMesh,
  buildOceanMesh:buildOceanMesh, buildSkyDome:buildSkyDome, terrainColor:terrainColor}); 