// SOLSPAN camera: horizon-framing third person, mouse orbit, aim/showcase poses, anti-clip.
// Buggy: 9.2 m behind, 3.9 m up, lookAt 2.8 m above + 18 m ahead (68% sky/horizon).
// Foot: 5.8 m behind, 2.7 m up, +0.9 m right shoulder. FOV 54, boost widens to 60.
window.SOLSPAN = window.SOLSPAN || {};
function createCameraController(camera) {
  return {
    camera: camera, yaw: 0, pitch: 0.16, orbitYaw: 0, orbitPitch: 0, orbitTimer: 0,
    dragging: false, lastX: 0, lastY: 0, showcase: null, fov: SOLSPAN_CONFIG.camera.fov
  };
}
function bindCameraMouse(ctrl, dom) {
  dom.addEventListener('pointerdown', function (ev) {
    ctrl.dragging = true; ctrl.lastX = ev.clientX; ctrl.lastY = ev.clientY;
  });
  window.addEventListener('pointerup', function () { ctrl.dragging = false; });
  window.addEventListener('pointermove', function (ev) {
    if (!ctrl.dragging) return;
    var dx = ev.clientX - ctrl.lastX, dy = ev.clientY - ctrl.lastY;
    ctrl.lastX = ev.clientX; ctrl.lastY = ev.clientY;
    ctrl.orbitYaw -= dx * 0.005;
    ctrl.orbitPitch = Math.max(-0.25, Math.min(0.65, ctrl.orbitPitch + dy * 0.004));
    ctrl.orbitTimer = 2.2;
    if (window.SOLSPAN.onCameraDrag) window.SOLSPAN.onCameraDrag(dx);
  });
}
function setShowcaseCamera(ctrl, pos, look) {
  ctrl.showcase = { pos: pos, look: look };
}
function setAimCamera(ctrl, state, lm) {
  var dx = lm.x - state.x, dz = lm.z - state.z;
  ctrl.yaw = Math.atan2(dx, -dz);
  ctrl.orbitYaw = 0; ctrl.orbitPitch = 0.05; ctrl.showcase = null;
}
function updateHorizonCamera(ctrl, state, dt) {
  var cam = ctrl.camera, C = SOLSPAN_CONFIG.camera;
  if (ctrl.showcase) {
    cam.position.set(ctrl.showcase.pos[0], ctrl.showcase.pos[1], ctrl.showcase.pos[2]);
    cam.lookAt(ctrl.showcase.look[0], ctrl.showcase.look[1], ctrl.showcase.look[2]);
    if (Math.abs(cam.fov - C.fov) > 0.01) { cam.fov = C.fov; cam.updateProjectionMatrix(); }
    return;
  }
  if (ctrl.orbitTimer > 0) ctrl.orbitTimer -= dt;
  else { ctrl.orbitYaw *= Math.max(0, 1 - dt * 1.8); ctrl.orbitPitch *= Math.max(0, 1 - dt * 1.8); }
  var targetYaw = state.mode === 'buggy' ? state.buggyYaw : state.yaw;
  var dy = targetYaw - ctrl.yaw;
  while (dy > Math.PI) dy -= Math.PI * 2;
  while (dy < -Math.PI) dy += Math.PI * 2;
  ctrl.yaw += dy * Math.min(1, dt * (state.mode === 'buggy' ? 2.4 : 4.5));
  var yaw = ctrl.yaw + ctrl.orbitYaw;
  var dist = state.mode === 'buggy' ? C.buggyDist : C.footDist;
  var height = state.mode === 'buggy' ? C.buggyHeight : C.footHeight;
  var px = state.mode === 'buggy' ? state.buggyX : state.x;
  var pz = state.mode === 'buggy' ? state.buggyZ : state.z;
  var py = window.SOLSPAN.heightAt(px, pz);
  var shoulder = state.mode === 'foot' ? C.shoulder : 0;
  var camX = px - Math.sin(yaw) * dist + Math.cos(yaw) * shoulder;
  var camZ = pz + Math.cos(yaw) * dist + Math.sin(yaw) * shoulder;
  var camY = py + height + ctrl.orbitPitch * 7;
  camY = Math.max(camY, window.SOLSPAN.heightAt(camX, camZ) + 1.6); // anti-clip
  cam.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 6 + 0.25));
  var lookX = px + Math.sin(yaw) * (state.mode === 'buggy' ? C.lookAhead : 9);
  var lookZ = pz - Math.cos(yaw) * (state.mode === 'buggy' ? C.lookAhead : 9);
  cam.lookAt(lookX, py + C.lookUp, lookZ);
  var targetFov = state.boosting ? C.fovBoost : C.fov;
  if (Math.abs(cam.fov - targetFov) > 0.05) {
    cam.fov += (targetFov - cam.fov) * Math.min(1, dt * 3);
    cam.updateProjectionMatrix();
  }
  ctrl.viewYaw = yaw;
}
window.SOLSPAN.createCameraController = createCameraController;
window.SOLSPAN.bindCameraMouse = bindCameraMouse;
window.SOLSPAN.updateHorizonCamera = updateHorizonCamera;
window.SOLSPAN.setAimCamera = setAimCamera;
window.SOLSPAN.setShowcaseCamera = setShowcaseCamera;
