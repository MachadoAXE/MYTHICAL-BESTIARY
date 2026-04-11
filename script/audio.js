/* ============================================================
   AUDIO MODULE — Web Audio API ambient sound engine
   ============================================================ */

let audioCtx = null;
let ambientNodes = [];
let ambientMuted = false;

function buildAmbience() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const master = audioCtx.createGain();
  master.gain.setValueAtTime(0.18, audioCtx.currentTime);
  master.connect(audioCtx.destination);
  ambientNodes.push(master);

  function addOsc(freq, type, gainVal, detune = 0) {
    const osc = audioCtx.createOscillator();
    const g   = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    g.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    const lfo = audioCtx.createOscillator();
    const lfoG = audioCtx.createGain();
    lfo.frequency.value = 0.08 + Math.random() * 0.06;
    lfoG.gain.value = gainVal * 0.3;
    lfo.connect(lfoG);
    lfoG.connect(g.gain);
    lfo.start();
    osc.connect(g);
    g.connect(master);
    osc.start();
    ambientNodes.push(osc, g, lfo, lfoG);
  }

  addOsc(55,  "sawtooth", 0.06, 0);
  addOsc(55,  "sawtooth", 0.05, 7);
  addOsc(110, "sine",     0.04, -4);
  addOsc(82,  "triangle", 0.03, 12);
  addOsc(440, "sine",     0.008, 0);
  addOsc(660, "sine",     0.005, -3);
}

function setAmbientMute(muted) {
  ambientMuted = muted;
  if (!audioCtx) return;
  const master = ambientNodes[0];
  master.gain.linearRampToValueAtTime(
    muted ? 0 : 0.18,
    audioCtx.currentTime + 1.5
  );
}

function startAmbience() {
  buildAmbience();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

export function toggleAmbience(btn) {
  ambientMuted = !ambientMuted;
  if (!ambientMuted) {
    startAmbience();
    btn.textContent = "♪ Ambient On";
    btn.classList.add("ambient-on");
    document.dispatchEvent(new CustomEvent("mb:achievement", { detail: "audiophile" }));
  } else {
    setAmbientMute(true);
    btn.textContent = "♪ Ambient Off";
    btn.classList.remove("ambient-on");
  }
}
