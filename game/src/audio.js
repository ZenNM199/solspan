// SOLSPAN audio: pure WebAudio synthesis, no files, no network.
// Solar motor hum, wind, footsteps, beacon lock chord, waystone chime, wind-gate whoosh.
window.SOLSPAN = window.SOLSPAN || {};
var audioCtx = null, motorOsc = null, motorGain = null, windGain = null, masterGain = null;
function initAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return audioCtx; }
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  masterGain = audioCtx.createGain(); masterGain.gain.value = 0.5;
  masterGain.connect(audioCtx.destination);
  motorOsc = audioCtx.createOscillator(); motorOsc.type = 'sawtooth'; motorOsc.frequency.value = 55;
  var motorFilter = audioCtx.createBiquadFilter(); motorFilter.type = 'lowpass'; motorFilter.frequency.value = 420;
  motorGain = audioCtx.createGain(); motorGain.gain.value = 0;
  motorOsc.connect(motorFilter); motorFilter.connect(motorGain); motorGain.connect(masterGain);
  motorOsc.start();
  var noiseLen = audioCtx.sampleRate * 2;
  var buffer = audioCtx.createBuffer(1, noiseLen, audioCtx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < noiseLen; i++) data[i] = Math.random() * 2 - 1;
  var noise = audioCtx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
  var windFilter = audioCtx.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 640;
  windGain = audioCtx.createGain(); windGain.gain.value = 0.012;
  noise.connect(windFilter); windFilter.connect(windGain); windGain.connect(masterGain);
  noise.start();
  return audioCtx;
}
function tone(freq, dur, type, vol, delay, glideTo) {
  if (!audioCtx) return;
  var t = audioCtx.currentTime + (delay || 0);
  var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol || 0.16, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain); gain.connect(masterGain);
  osc.start(t); osc.stop(t + dur + 0.05);
}
function updateVehicleSound(state) {
  if (!audioCtx) return;
  var speed = Math.abs(state.speed);
  var target = state.mode === 'buggy' ? Math.min(0.11, 0.015 + speed * 0.004) : 0;
  motorGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.12);
  motorOsc.frequency.setTargetAtTime(52 + speed * 5.2 + (state.boosting ? 34 : 0), audioCtx.currentTime, 0.1);
  windGain.gain.setTargetAtTime(0.01 + speed * 0.0022, audioCtx.currentTime, 0.2);
}
function playBeaconLockChord() {
  initAudio();
  [392, 494, 587, 784].forEach(function (f, i) { tone(f, 1.5, 'triangle', 0.18, i * 0.09); });
  tone(1175, 1.9, 'sine', 0.12, 0.38);
}
function playWaystoneChime() {
  initAudio();
  tone(880, 0.55, 'sine', 0.16, 0, 1320);
  tone(1760, 0.7, 'sine', 0.08, 0.1);
}
function playWindBoostWhoosh() {
  initAudio();
  tone(320, 0.8, 'sawtooth', 0.05, 0, 980);
  if (windGain) {
    windGain.gain.setTargetAtTime(0.14, audioCtx.currentTime, 0.05);
    windGain.gain.setTargetAtTime(0.03, audioCtx.currentTime + 0.7, 0.3);
  }
}
function playFootstep(sprint) {
  if (!audioCtx) return;
  tone(sprint ? 96 : 82, 0.09, 'sine', 0.05, 0, 55);
}
function playMountClick() {
  initAudio();
  tone(660, 0.09, 'square', 0.06, 0);
  tone(990, 0.12, 'square', 0.05, 0.07);
}
function playRecoverTone() {
  initAudio();
  tone(520, 0.5, 'triangle', 0.12, 0, 260);
}
function playVictoryFanfare() {
  initAudio();
  [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, 1.1, 'triangle', 0.17, i * 0.16); });
}
window.SOLSPAN.initAudio = initAudio;
window.SOLSPAN.updateVehicleSound = updateVehicleSound;
window.SOLSPAN.playBeaconLockChord = playBeaconLockChord;
window.SOLSPAN.playWaystoneChime = playWaystoneChime;
window.SOLSPAN.playWindBoostWhoosh = playWindBoostWhoosh;
window.SOLSPAN.playFootstep = playFootstep;
window.SOLSPAN.playMountClick = playMountClick;
window.SOLSPAN.playRecoverTone = playRecoverTone;
window.SOLSPAN.playVictoryFanfare = playVictoryFanfare;
