// SOLSPAN map: minimap + World Atlas baked 1:1 from heightAt/biomeAt/inShadow (384x384 grid).
// Roads, shortcuts, golden beams, 7 landmarks, buggy and player are drawn over the same bake.
window.SOLSPAN = window.SOLSPAN || {};
var bakedMapCanvas = null;
function worldToMap(x, z, size) {
  return [(x + 1200) / 2400 * size, (z + 1200) / 2400 * size];
}
function bakeWorldMapCanvas() {
  if (bakedMapCanvas) return bakedMapCanvas;
  var grid = 384;
  var canvas = document.createElement('canvas');
  canvas.width = grid; canvas.height = grid;
  var ctx = canvas.getContext('2d');
  var img = ctx.createImageData(grid, grid);
  for (var py = 0; py < grid; py++) {
    for (var px = 0; px < grid; px++) {
      var x = px / grid * 2400 - 1200, z = py / grid * 2400 - 1200;
      var h = window.SOLSPAN.baseHeight(x, z);
      var c = window.SOLSPAN.terrainColor(x, z, h);
      // Elevation contour shading from the same height function as the 3D mesh.
      var contour = (Math.floor(h / 18) % 2 === 0) ? 1 : 0.93;
      var i = (py * grid + px) * 4;
      img.data[i] = Math.min(255, c[0] * 255 * contour);
      img.data[i + 1] = Math.min(255, c[1] * 255 * contour);
      img.data[i + 2] = Math.min(255, c[2] * 255 * contour);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  bakedMapCanvas = canvas;
  return canvas;
}
function drawRoadsOnMap(ctx, size, lineWidth) {
  ROAD_ROUTES.forEach(function (route) {
    var samples = window.SOLSPAN.roadSamples[route.id];
    if (!samples) return;
    ctx.beginPath();
    samples.forEach(function (s, i) {
      var p = worldToMap(s.x, s.z, size);
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    });
    if (route.closed) ctx.closePath();
    if (route.kind === 'shortcut') {
      ctx.strokeStyle = '#19D3E6'; ctx.lineWidth = lineWidth * 0.8;
      ctx.setLineDash([5, 4]);
    } else {
      ctx.strokeStyle = '#E5B869'; ctx.lineWidth = lineWidth;
      ctx.setLineDash([]);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  });
}
function drawBeamsOnMap(ctx, size, missions, lineWidth) {
  var crown = worldToMap(0, -220, size);
  missions.lit.forEach(function (id) {
    var lm = landmarkById(id), p = worldToMap(lm.x, lm.z, size);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(crown[0], crown[1]);
    ctx.strokeStyle = '#FFD859'; ctx.lineWidth = lineWidth; ctx.stroke();
  });
}
function drawLandmarksOnMap(ctx, size, missions, withLabels, fontPx) {
  LANDMARKS.forEach(function (lm) {
    var p = worldToMap(lm.x, lm.z, size);
    var lit = lm.id === 'crown' ? missions.lit.length >= 6 : !!missions.litSet[lm.id];
    ctx.beginPath(); ctx.arc(p[0], p[1], lm.id === 'crown' ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#FFD859' : '#38E8FF'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#0C1420'; ctx.stroke();
    if (withLabels) {
      ctx.font = '800 ' + fontPx + 'px system-ui, sans-serif';
      var label = lm.short, w = ctx.measureText(label).width + 20;
      var lx = Math.max(4, Math.min(size - w - 4, p[0] - w / 2));
      var ly = Math.max(4, p[1] - fontPx - 14);
      ctx.fillStyle = 'rgba(12,20,32,0.82)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(lx, ly, w, fontPx + 8, 6); else ctx.rect(lx, ly, w, fontPx + 8); // pad 4px 10px
      ctx.fill();
      ctx.fillStyle = '#FFF6E0'; ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 10, ly + (fontPx + 8) / 2);
    }
  });
}
function drawPlayerOnMap(ctx, size, state) {
  var bp = worldToMap(state.buggyX, state.buggyZ, size);
  ctx.fillStyle = '#FF6B2B';
  ctx.fillRect(bp[0] - 4, bp[1] - 4, 8, 8);
  ctx.strokeStyle = '#FFF'; ctx.lineWidth = 1.5; ctx.strokeRect(bp[0] - 4, bp[1] - 4, 8, 8);
  var p = worldToMap(state.x, state.z, size);
  ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.strokeStyle = '#1E56D9'; ctx.lineWidth = 2.5; ctx.stroke();
  var yaw = state.mode === 'buggy' ? state.buggyYaw : state.yaw;
  ctx.beginPath(); ctx.moveTo(p[0], p[1]);
  ctx.lineTo(p[0] + Math.sin(yaw) * 15, p[1] - Math.cos(yaw) * 15);
  ctx.strokeStyle = '#FFD859'; ctx.lineWidth = 3; ctx.stroke();
}
function renderMinimap(canvas, missions, state) {
  var size = canvas.width, ctx = canvas.getContext('2d');
  ctx.drawImage(bakeWorldMapCanvas(), 0, 0, size, size);
  drawRoadsOnMap(ctx, size, 2.4);
  drawBeamsOnMap(ctx, size, missions, 2.2);
  drawLandmarksOnMap(ctx, size, missions, false, 10);
  WAYSTONES.forEach(function (w) {
    if (missions.waystonesFound.indexOf(w.id) >= 0) return;
    var p = worldToMap(w.x, w.z, size);
    ctx.fillStyle = '#BFF6FF'; ctx.fillRect(p[0] - 1.6, p[1] - 1.6, 3.2, 3.2);
  });
  drawPlayerOnMap(ctx, size, state);
  ctx.fillStyle = '#FFF'; ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText('N', size / 2 - 4, 15);
}
function renderWorldAtlas(canvas, missions, state) {
  var size = canvas.width, ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0E8FA8'; ctx.fillRect(0, 0, size, canvas.height);
  ctx.drawImage(bakeWorldMapCanvas(), 0, 0, size, canvas.height);
  var scale = size / 2400;
  ctx.save();
  ctx.scale(1, canvas.height / size);
  drawRoadsOnMap(ctx, size, 4.2);
  drawBeamsOnMap(ctx, size, missions, 3.6);
  WAYSTONES.forEach(function (w) {
    var p = worldToMap(w.x, w.z, size);
    var found = missions.waystonesFound.indexOf(w.id) >= 0;
    ctx.beginPath(); ctx.arc(p[0], p[1], found ? 5 : 3.4, 0, Math.PI * 2);
    ctx.fillStyle = found ? '#FFD859' : 'rgba(191,246,255,0.75)'; ctx.fill();
  });
  drawLandmarksOnMap(ctx, size, missions, true, 17);
  drawPlayerOnMap(ctx, size, state);
  ctx.restore();
  // Compass rose + scale bar 0-500-1000 m.
  var cx = size - 52, cy = 52;
  ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12,20,32,0.78)'; ctx.fill();
  ctx.fillStyle = '#FFD859'; ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('N', cx - 6, cy - 8);
  ctx.beginPath(); ctx.moveTo(cx, cy - 24); ctx.lineTo(cx - 6, cy + 8); ctx.lineTo(cx + 6, cy + 8);
  ctx.closePath(); ctx.fillStyle = '#FFF6E0'; ctx.fill();
  var barY = canvas.height - 26, seg = 500 * scale;
  ctx.fillStyle = 'rgba(12,20,32,0.82)'; ctx.fillRect(18, barY - 18, seg * 2 + 24, 34);
  ctx.fillStyle = '#FFF'; ctx.fillRect(30, barY, seg, 6);
  ctx.fillStyle = '#FFD859'; ctx.fillRect(30 + seg, barY, seg, 6);
  ctx.font = '700 12px system-ui, sans-serif'; ctx.fillStyle = '#FFF';
  ctx.fillText('0', 28, barY - 5); ctx.fillText('500', 30 + seg - 12, barY - 5);
  ctx.fillText('1000 m', 30 + seg * 2 - 24, barY - 5);
}
function selectPlannedRoute(missions, choice) {
  missions.plannedRoute = choice;
  return choice;
}
window.SOLSPAN.bakeWorldMapCanvas = bakeWorldMapCanvas;
window.SOLSPAN.renderMinimap = renderMinimap;
window.SOLSPAN.renderWorldAtlas = renderWorldAtlas;
window.SOLSPAN.selectPlannedRoute = selectPlannedRoute;
