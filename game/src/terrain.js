var S = window.SOLSPAN; function clamp01(v){return Math.max(0, Math.min(1, v)); }function smoothstep(a, b, v){var t = clamp01((v-a)/(b-a));
  return t*t*(3-2*t); }function lerp(a, b, t){return a+(b-a)*t; }function hashNoise(x,
  z){return Math.sin(x*0.011+Math.sin(z*0.013)*2.1)*0.55+Math.sin(z*0.017+Math.sin(x*0.009)*1.7)*0.3+Math.sin((x+z)*0.004)*0.45;
  }var SHADOW_LINE = [[-560, 420], [-625, 300], [-655,
  170], [-690, 60], [-720, -40]]; function distToShadowLine(x, z){var best = 1e9; for (var i = 0; i<SHADOW_LINE.length-1;
  i++){var a = SHADOW_LINE[i], b = SHADOW_LINE[i+1]; var dx = b[0]-a[0], dz = b[1]-a[1], len2 = dx*dx+dz*dz;
  var t = clamp01(((x-a[0])*dx+(z-a[1])*dz)/len2); best = Math.min(best, Math.hypot(x-(a[0]+dx*t), z-(a[1]+dz*t))); }return best;
  }function inShadow(x, z){return x>-790&&x<-520&&z>-90&&z<460&&distToShadowLine(x, z)<52; }function ellipseD(x, z, cx, cz, rx, rz){return Math.hypot((x-cx)/rx, (z-cz)/rz)+hashNoise(x, z)*0.14; }
  function biomeAt(x, z){var dc = Math.hypot(x, z+220); if (dc<300+hashNoise(x, z)*42)return BIOMES[4];
  if (ellipseD(x, z, -540, -620, 410, 350)<1)return BIOMES[2];
  if (ellipseD(x, z, -630, 90, 400, 440)<1)return BIOMES[1];
  if (ellipseD(x, z, 610, -190, 400, 640)<1)return BIOMES[3]; return BIOMES[0]; }function baseHeight(x, z){var r = Math.hypot(x, z); var th = Math.atan2(z, x);
  var coastR = 960+115*Math.sin(3*th-0.4)+75*Math.cos(5*th+0.8)+45*Math.sin(2*th+1.2); var coast = 1-smoothstep(coastR-90, coastR+90, r);
  var lagoon = Math.exp(-(Math.pow(x+760, 2)+Math.pow(z+760, 2))/(2*190*190)); var bay = Math.exp(-(Math.pow(x-60, 2)+Math.pow(z-1010,
  2))/(2*240*240)); coast = clamp01(coast-lagoon*0.55-bay*0.4); var hills = 26+hashNoise(x, z)*13; var ridgeW = 1-smoothstep(0.82, 1.08, ellipseD(x, z, 610, -190, 400, 640)); hills+=ridgeW*(34+hashNoise(x*1.4, z*1.4)*16); var canyonW = 1-smoothstep(0.82, 1.08, ellipseD(x, z, -630, 90, 400, 440));
  hills+=canyonW*(30+Math.abs(hashNoise(x*0.8, z*0.8))*26); var h = hills*coast-(1-coast)*16; var saltW = 1-smoothstep(0.80, 1.06, ellipseD(x, z, -540, -620, 410, 350)); h = lerp(h, 4.5+hashNoise(x*2, z*2)*1.6, saltW*0.92); var harborW = 1-smoothstep(0.82, 1.10, ellipseD(x, z, 30, 650, 470, 350)); h = lerp(h,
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
  if (n.dist<42){var w = 1-smoothstep(8, 34, n.dist); h = lerp(h, n.h, w*w*0.96); }}return h; }function terrainColor(x, z, h, map){var P = CFG.palette, c;
  var bx = x+hashNoise(x*0.6, z*0.6)*75, bz = z+hashNoise(z*0.6, x*0.6)*75; var b = biomeAt(bx, bz);
  if (h<-0.4)c = colorOf('#4CA8A8').lerp(colorOf('#1C4E69'), clamp01(-h/14)); else if (h<=1.2+hashNoise(x*2.2,
  z*2.2)*2.4&&b.id!=='salt')c = colorOf(Math.max(Math.abs(heightAt(x+4, z)-h), Math.abs(heightAt(x, z+4)-h))/4>0.22?'#B0824F':'#D9B57E'); else if (h<=3.4&&b.id!=='salt')c = colorOf('#DB8'); else if (inShadow(x,
  z)&&h<16)c = colorOf('#5A4A52').lerp(colorOf(Math.floor((x+z)/9)%2?'#7A5A4E':'#3E3542'), 0.55); else if (b.id==='salt'){var lakes = [[-760, -650, 70, 32.5], [-430, -760, 55, 25], [-320,
  -430, 45, 21]]; var pool = lakes.some(function (L){return Math.pow((x-L[0])/L[2], 2)+Math.pow((z-L[1])/L[3], 2)<1; });
  c = colorOf(pool?P.saltPool:'#CA6');
  if (!pool){var sd = map?170:23, gx = (x+z*.4+hashNoise(x, z)*16)/sd, gz = (z-x*.4+hashNoise(z, x)*16)/sd, fx = Math.abs(gx-Math.floor(gx)-0.5), fz = Math.abs(gz-Math.floor(gz)-0.5);
  var cell = Math.sin(Math.floor(gx)*127+Math.floor(gz)*312)*43758; cell-=Math.floor(cell);
  c.lerp(colorOf(cell>0.66?'#EFC078':cell>0.33?'#D99A4E':'#BE7A3C'), map?0.10:0.97);
  if (Math.max(fx, fz)>(map?0.48:0.34))c.lerp(colorOf('#6E4522'), map?0.05:0.72); }
  }else if (b.id==='canyon')c = colorOf(h>55?P.canyonTerrace:P.canyonWall).lerp(colorOf(Math.floor(h/13)%3===0?'#8A4A26':Math.floor(h/13)%3===1?'#A85A2C':'#96502A'), 0.34);
  else if (b.id==='ridge')c = colorOf(h>82?'#C2B45E':h>48?'#6FA843':'#4C8A38');
  else if (b.id==='caldera')c = colorOf(Math.floor(h/16)%2===0?'#4A4038':'#33291F').lerp(colorOf(P.brass), h>122?0.3:0.06);
  else c = colorOf(h>30?'#9A7A38':'#5C9438').lerp(colorOf('#356B2A'), 0.55+clamp01((h-8)/40)*0.25);
  var sl = Math.abs(heightAt(x+6, z)-h)+Math.abs(heightAt(x, z+6)-h); if (sl>2.4&&h>3.4)c.lerp(colorOf(Math.floor(h/11)%2?'#7A6248':'#97805E'), Math.min(0.42, sl/11));
  var shade = 0.88+clamp01(h/150)*0.10+(map?0:hashNoise(x*5, z*5)*0.055+hashNoise(x*17, z*17)*0.04+Math.sin(h*0.5+hashNoise(x*2, z*2)*3)*0.010); return[Math.min(1, c.r*shade), Math.min(1,
  c.g*shade), Math.min(1, c.b*shade)]; }function canvasTex(size, draw, rx, ry){var cv = document.createElement('canvas');
  cv.width = cv.height = size; draw(cv.getContext('2d'), size); var t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }var GT; function grainTex(){return GT||(GT=canvasTex(512, function (c, n){var im = c.createImageData(n, n), d = im.data;
  for (var y = 0; y<n; y++)for (var x = 0; x<n; x++){var u = x/n*6.283, v = y/n*6.283;
  var a = Math.sin(3*u+2*Math.sin(2*v))+Math.sin(5*v+3*Math.sin(3*u))+0.6*Math.sin(11*u+7*Math.sin(9*v))+0.6*Math.sin(13*v+5*Math.sin(7*u));
  var b = Math.sin(31*u+19*Math.sin(23*v))*Math.sin(37*v+17*Math.sin(29*u));
  var q = Math.sin(((x>>2)%128)*127.1+((y>>2)%128)*311.7)*43758.5; q-=Math.floor(q);
  var t = 0.86+a*0.035+b*0.034+(q-0.5)*0.08, k = (y*n+x)*4;
  d[k] = 255*t; d[k+1] = 248*t*(0.97+a*0.012); d[k+2] = 232*t*(0.94-a*0.015); d[k+3] = 255; }c.putImageData(im, 0, 0); }, 140, 140));
  }
  function waterTex(){return canvasTex(512, function (c, n){var g = c.createLinearGradient(0, 0, n, n); g.addColorStop(0, '#3FA8C8'); g.addColorStop(0.55, '#2E86B0'); g.addColorStop(1, '#1E6A96'); c.fillStyle = g; c.fillRect(0, 0, n, n); for (var j = 0; j<80; j++){var px = (j*83)%n, py = (j*131)%n, pr = 34+(j%5)*17; var pg = c.createRadialGradient(px, py, 0, px, py, pr); pg.addColorStop(0, j%2?'rgba(8,62,88,0.20)':'rgba(220,235,232,0.16)'); pg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, 7); c.fill(); } for (var i = 0; i<520; i++){var y = (i*37)%n, x = (i*91)%n, w = 18+(i%5)*9; c.strokeStyle = i%4?'rgba(220,235,232,0.34)':'rgba(255,244,214,0.42)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x+w/2, y-3, x+w, y); c.stroke(); }}, 30, 30);
  }S.canvasTex = canvasTex; S.grainTex = grainTex; function buildTerrainMesh(scene){var seg = 216, size = CFG.worldSize;
  var geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI/2); var pos = geo.attributes.position,
  colors = new Float32Array(pos.count*3); for (var i = 0; i<pos.count; i++){var x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z);
  pos.setY(i, h); var c = terrainColor(x, z, h); colors[i*3] = c[0]; colors[i*3+1] = c[1]; colors[i*3+2] = c[2]; }geo.setAttribute('color',
  new THREE.BufferAttribute(colors, 3)); geo.computeVertexNormals(); var tt = grainTex().clone(); tt.repeat.set(56, 56); tt.needsUpdate = true; var mesh = meshOf(geo,
  mkMat({vertexColors:true, map:tt, bumpMap:tt, bumpScale:0.16, roughness:0.97})); mesh.name = 'SolspanIslandTerrain2400m';
  mesh.castShadow = false; mesh.receiveShadow = true; scene.add(mesh); return mesh; }function buildOceanMesh(scene){var geo = new THREE.PlaneGeometry(5200, 5200, 160, 160); geo.rotateX(-Math.PI/2); var op = geo.attributes.position, oc = new Float32Array(op.count*3); for (var oi = 0; oi<op.count; oi++){var oh = baseHeight(op.getX(oi), op.getZ(oi)); var occ = colorOf('#E8F0EE').lerp(colorOf('#3FA8BC'), clamp01(-oh/4)).lerp(colorOf('#1C4E69'), clamp01((-oh-4)/14)); oc[oi*3] = occ.r; oc[oi*3+1] = occ.g; oc[oi*3+2] = occ.b; }geo.setAttribute('color', new THREE.BufferAttribute(oc, 3)); var wt = waterTex(); var mesh = meshOf(geo, mkMat({vertexColors:true, map:wt, bumpMap:wt, bumpScale:0.9, roughness:0.18, metalness:0.12, envMapIntensity:1.1, transparent:true, opacity:0.98})); mesh.position.y = 0; mesh.name = 'Sea'; mesh.castShadow = mesh.receiveShadow = false; scene.add(mesh); return mesh;
  }function buildSkyDome(scene){var cv=document.createElement('canvas');cv.width=1024;cv.height=512;var c=cv.getContext('2d');var g=c.createLinearGradient(0,0,0,512);[[0,'#1F5FA8'],[.38,'#4E8AC4'],[.66,'#9FC4DC'],[1,'#F0C890']].forEach(function(q){g.addColorStop(q[0],q[1]);});c.fillStyle=g;c.fillRect(0,0,1024,512);
  var seed=11,rnd=function(){seed=seed*16807%2147483647;return seed/2147483647;};
  for(var i=0;i<48;i++){var x=rnd()*1024,y=138+Math.sqrt(rnd())*104,s=.3+rnd()*.36;
    for(var j=0;j<13;j++){var px=x+(j-6)*19*s+(rnd()-.5)*14*s,py=y+(rnd()-.5)*12*s+Math.abs(j-6)*1.4*s,r=(17+rnd()*26)*s*(1-Math.abs(j-6)*.07);
      [[5*s,'#A4B5C94D'],[0,'#FFF6E68C'],[-4*s,'#FFFFFF73']].forEach(function(L){
        for(var k=-1;k<2;k++){c.save();c.translate(px+k*1024,py+L[0]);c.scale(1,.34);
          var gr=c.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,L[1]);gr.addColorStop(1,'#fff0');
          c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore();}});}}
  var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;var mesh=meshOf(sphereGeo(3400,32,18),mkBasic({map:tex,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false}));mesh.castShadow=mesh.receiveShadow=false;scene.add(mesh);return mesh;}Object.assign(window.SOLSPAN,
  {baseHeight:baseHeight, heightAt:heightAt, biomeAt:biomeAt, inShadow:inShadow, buildTerrainMesh:buildTerrainMesh,
  buildOceanMesh:buildOceanMesh, buildSkyDome:buildSkyDome, terrainColor:terrainColor}); 