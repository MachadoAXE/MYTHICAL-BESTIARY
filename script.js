/* ============================================================
   MYTHICAL BESTIARY — script.js
   ============================================================ */

// ── DOM refs ──────────────────────────────────────────────
let modal, closeModal, modalImageWrap, creatureList,
    searchInput, filterOrigin, filterCategory, filterDanger, creatureCount;
let modalEls = {};
let prevBtn, nextBtn;
let lightbox, lightboxImg, lightboxCaption;
let filteredCreatures = [];
let currentIndex = 0;
let searchTimeout;

// ── Ambient Sound Engine (Web Audio API — no files needed) ─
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

  // Helper: looping oscillator
  function addOsc(freq, type, gainVal, detune = 0) {
    const osc = audioCtx.createOscillator();
    const g   = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    g.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    // Slow tremolo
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

  // Low drone — two slightly detuned sawtooth
  addOsc(55,  "sawtooth", 0.06, 0);
  addOsc(55,  "sawtooth", 0.05, 7);
  addOsc(110, "sine",     0.04, -4);
  addOsc(82,  "triangle", 0.03, 12);
  // High shimmer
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

function toggleAmbience(btn) {
  ambientMuted = !ambientMuted;
  if (!ambientMuted) {
    startAmbience();
    btn.textContent = "♪ Ambient On";
    btn.classList.add("ambient-on");
  } else {
    setAmbientMute(true);
    btn.textContent = "♪ Ambient Off";
    btn.classList.remove("ambient-on");
  }
}


// ── Danger config ─────────────────────────────────────────
const DANGER = {
  Low:     { cls: "pip-low",     bar: "#22c55e", pct: 20, badge: "rgba(34,197,94,0.15)",  color: "#22c55e",  border: "rgba(34,197,94,0.35)" },
  Medium:  { cls: "pip-medium",  bar: "#f59e0b", pct: 45, badge: "rgba(245,158,11,0.15)", color: "#f59e0b",  border: "rgba(245,158,11,0.35)" },
  High:    { cls: "pip-high",    bar: "#ef4444", pct: 72, badge: "rgba(239,68,68,0.15)",  color: "#ef4444",  border: "rgba(239,68,68,0.35)" },
  Extreme: { cls: "pip-extreme", bar: "#ff2d55", pct: 95, badge: "rgba(255,45,85,0.15)",  color: "#ff2d55",  border: "rgba(255,45,85,0.35)" },
  Unknown: { cls: "pip-unknown", bar: "#a855f7", pct: 50, badge: "rgba(168,85,247,0.15)", color: "#a855f7",  border: "rgba(168,85,247,0.35)" },
};
function getDanger(lvl) { return DANGER[lvl] || DANGER.Unknown; }

// ── Rarity config ─────────────────────────────────────────
const RARITY_CLS = {
  Common:    "r-common",
  Uncommon:  "r-uncommon",
  Rare:      "r-rare",
  Epic:      "r-epic",
  Legendary: "r-legendary",
  Mythic:    "r-mythic",
};

// ── Stat bar colors by value ──────────────────────────────
function statColor(v) {
  if (v >= 9) return "#ff3a5c";
  if (v >= 7) return "#f87171";
  if (v >= 5) return "#fbbf24";
  return "#4ade80";
}

// ── Image sources ────────────────────────────────────────
// Local AI images for creatures we generated; Wikimedia public domain art for the rest.
// The browser sends proper Accept/Referer headers so these Wikimedia URLs load fine.
const CREATURE_IMAGES = {
  Banshee:     { src: "images/banshee.png",    type: "local" },
  Yeti:        { src: "images/yeti.png",       type: "local" },
  Kappa:       { src: "images/kappa.png",      type: "local" },
  Wendigo:     { src: "images/wendigo.png",    type: "local" },
  Kraken:      { src: "images/kraken.png",     type: "local" },
  Curupira:    { src: "images/curupira.png",   type: "local" },
  Werewolf:    { src: "images/werewolf.png",   type: "local" },
  Siren:       { src: "images/siren.png",      type: "local" },
  Chupacabra:  { src: "images/chupacabra.png", type: "local" },
  Roc:         { src: "images/roc.png",        type: "local" },
  "Baba Yaga": { src: "images/baba_yaga.png",  type: "local" },
  Iara:        { src: "images/iara.png",       type: "local" },
};

// Build an img/skeleton wrapper for a creature, with SVG fallback on error
function getCreatureImgEl(name) {
  const entry = CREATURE_IMAGES[name];
  const svgFallback = getSVGDataUrl(name);

  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;height:100%";

  if (!entry) {
    const el = document.createElement("img");
    el.src = svgFallback; el.alt = name;
    el.style.cssText = "width:100%;height:100%;object-fit:cover";
    wrap.appendChild(el);
    return wrap;
  }

  const skeleton = document.createElement("div");
  skeleton.className = "img-skeleton";
  wrap.appendChild(skeleton);

  const img = document.createElement("img");
  img.alt = name;
  img.src = entry.src;
  img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top;opacity:0;transition:opacity 0.4s";
  img.onload  = function() { this.style.opacity = "1"; skeleton.remove(); };
  img.onerror = function() { this.src = svgFallback; this.style.opacity = "1"; skeleton.remove(); this.onerror = null; };
  wrap.appendChild(img);
  return wrap;
}

// ── SVG fallback illustrations ────────────────────────────
function svg(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">${body}</svg>`;
}
const BG = `<rect fill="#0b111e" width="200" height="150"/>`;

function getSVGDataUrl(name) {
  const markup = SVGS[name] || `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">${BG}<text x="100" y="80" fill="#facc15" font-size="14" text-anchor="middle" font-family="serif">${name}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup);
}

const SVGS = {
  Curupira: svg(`${BG}
    <ellipse cx="100" cy="95" rx="30" ry="40" fill="none" stroke="#facc15" stroke-width="1.8"/>
    <circle cx="100" cy="52" r="18" fill="none" stroke="#facc15" stroke-width="1.5"/>
    <path d="M88 40 Q100 24 112 40" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
    <path d="M80 72 L62 105 M120 72 L138 105" stroke="#38bdf8" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M135 115 L148 145 M65 115 L52 145" stroke="#334155" stroke-width="1.2"/>
    <circle cx="93" cy="50" r="2.5" fill="#38bdf8"/>
    <circle cx="107" cy="50" r="2.5" fill="#38bdf8"/>
    <path d="M95 56 Q100 60 105 56" fill="none" stroke="#94a3b8" stroke-width="1"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Curupira</text>`),

  Banshee: svg(`${BG}
    <path d="M100 30 Q68 80 100 128 Q132 80 100 30" fill="none" stroke="#94a3b8" stroke-width="2"/>
    <ellipse cx="100" cy="52" r="11" ry="15" fill="none" stroke="#cbd5e1" stroke-width="1.2"/>
    <path d="M87 70 Q100 98 113 70" stroke="#94a3b8" stroke-width="1.5" fill="none"/>
    <path d="M72 82 Q100 106 128 82" stroke="#64748b" stroke-width="1" fill="none"/>
    <path d="M60 95 Q100 126 140 95" stroke="#475569" stroke-width="0.8" fill="none"/>
    <line x1="100" y1="30" x2="55" y2="10" stroke="#64748b" stroke-width="1"/>
    <line x1="100" y1="30" x2="145" y2="10" stroke="#64748b" stroke-width="1"/>
    <circle cx="95" cy="50" r="2" fill="#cbd5e1"/>
    <circle cx="105" cy="50" r="2" fill="#cbd5e1"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Banshee</text>`),

  Yeti: svg(`${BG}
    <ellipse cx="100" cy="108" rx="42" ry="38" fill="none" stroke="#94a3b8" stroke-width="2"/>
    <ellipse cx="100" cy="56" rx="24" ry="26" fill="none" stroke="#cbd5e1" stroke-width="1.8"/>
    <path d="M84 43 L76 24 M116 43 L124 24" stroke="#94a3b8" stroke-width="1.2"/>
    <path d="M72 96 L52 142 M128 96 L148 142" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
    <circle cx="92" cy="54" r="3" fill="#38bdf8"/>
    <circle cx="108" cy="54" r="3" fill="#38bdf8"/>
    <path d="M94 63 Q100 68 106 63" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
    <path d="M52 142 L65 132 M148 142 L135 132" stroke="#334155" stroke-width="1"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Yeti</text>`),

  Kappa: svg(`${BG}
    <ellipse cx="100" cy="90" rx="36" ry="44" fill="none" stroke="#22c55e" stroke-width="1.8"/>
    <circle cx="100" cy="48" r="20" fill="none" stroke="#16a34a" stroke-width="1.5"/>
    <ellipse cx="100" cy="44" rx="10" ry="5" fill="none" stroke="#86efac" stroke-width="1" stroke-dasharray="3,2"/>
    <path d="M76 82 L55 108 M124 82 L145 108" stroke="#22c55e" stroke-width="1.5"/>
    <path d="M55 108 L45 125 M145 108 L155 125" stroke="#16a34a" stroke-width="1.2"/>
    <circle cx="93" cy="46" r="2.5" fill="#86efac"/>
    <circle cx="107" cy="46" r="2.5" fill="#86efac"/>
    <path d="M93 56 Q100 62 107 56" fill="none" stroke="#22c55e" stroke-width="1.2"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Kappa</text>`),

  Wendigo: svg(`${BG}
    <path d="M100 20 L78 55 L55 60 L78 78 L70 110 L100 92 L130 110 L122 78 L145 60 L122 55 Z" fill="none" stroke="#ef4444" stroke-width="1.5"/>
    <circle cx="100" cy="48" r="14" fill="none" stroke="#fca5a5" stroke-width="1.2"/>
    <path d="M90 42 L86 30 M110 42 L114 30" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
    <path d="M95 50 Q100 54 105 50" fill="none" stroke="#fca5a5" stroke-width="1"/>
    <circle cx="93" cy="46" r="2" fill="#fca5a5"/>
    <circle cx="107" cy="46" r="2" fill="#fca5a5"/>
    <path d="M85 62 L60 90 M115 62 L140 90" stroke="#b91c1c" stroke-width="1.5"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Wendigo</text>`),

  Kraken: svg(`${BG}
    <ellipse cx="100" cy="70" rx="35" ry="28" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <path d="M65 78 Q45 100 30 130" stroke="#0ea5e9" stroke-width="2.5" fill="none"/>
    <path d="M72 88 Q52 108 40 138" stroke="#0ea5e9" stroke-width="2" fill="none"/>
    <path d="M135 78 Q155 100 170 130" stroke="#0ea5e9" stroke-width="2.5" fill="none"/>
    <path d="M128 88 Q148 108 160 138" stroke="#0ea5e9" stroke-width="2" fill="none"/>
    <path d="M90 98 Q88 118 82 138" stroke="#0ea5e9" stroke-width="2" fill="none"/>
    <path d="M110 98 Q112 118 118 138" stroke="#0ea5e9" stroke-width="2" fill="none"/>
    <path d="M100 98 Q100 120 100 142" stroke="#0ea5e9" stroke-width="2" fill="none"/>
    <circle cx="90" cy="65" r="4" fill="#38bdf8"/>
    <circle cx="110" cy="65" r="4" fill="#38bdf8"/>
    <ellipse cx="100" cy="74" rx="8" ry="4" fill="none" stroke="#7dd3fc" stroke-width="1"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Kraken</text>`),

  Werewolf: svg(`${BG}
    <ellipse cx="100" cy="100" rx="34" ry="40" fill="none" stroke="#d4a60a" stroke-width="1.8"/>
    <circle cx="100" cy="54" r="20" fill="none" stroke="#facc15" stroke-width="1.5"/>
    <path d="M86 40 L80 22 L90 34 M114 40 L120 22 L110 34" stroke="#facc15" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="92" cy="52" r="3" fill="#facc15"/>
    <circle cx="108" cy="52" r="3" fill="#facc15"/>
    <path d="M93 62 L97 65 L103 65 L107 62" fill="none" stroke="#d4a60a" stroke-width="1.5"/>
    <path d="M75 88 L55 115 M125 88 L145 115" stroke="#d4a60a" stroke-width="2"/>
    <path d="M55 115 L48 130 M145 115 L152 130" stroke="#a16207" stroke-width="1.5"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Werewolf</text>`),

  Siren: svg(`${BG}
    <path d="M100 30 Q130 60 128 95 Q126 125 100 138 Q74 125 72 95 Q70 60 100 30" fill="none" stroke="#a855f7" stroke-width="1.8"/>
    <circle cx="100" cy="50" r="16" fill="none" stroke="#c084fc" stroke-width="1.2"/>
    <path d="M72 95 Q65 105 50 118 M128 95 Q135 105 150 118" stroke="#7c3aed" stroke-width="2" fill="none"/>
    <path d="M80 125 Q65 138 55 148 M120 125 Q135 138 145 148" stroke="#6d28d9" stroke-width="1.5"/>
    <circle cx="93" cy="48" r="2.5" fill="#c084fc"/>
    <circle cx="107" cy="48" r="2.5" fill="#c084fc"/>
    <path d="M94 56 Q100 61 106 56" fill="none" stroke="#a855f7" stroke-width="1"/>
    <path d="M78 38 Q100 18 122 38" stroke="#c084fc" stroke-width="1" fill="none"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Siren</text>`),

  Chupacabra: svg(`${BG}
    <ellipse cx="100" cy="88" rx="28" ry="40" fill="none" stroke="#ef4444" stroke-width="1.8"/>
    <ellipse cx="100" cy="48" rx="18" ry="20" fill="none" stroke="#fca5a5" stroke-width="1.5"/>
    <path d="M88 34 L82 18 M112 34 L118 18" stroke="#ef4444" stroke-width="2"/>
    <circle cx="91" cy="46" r="3.5" fill="#ef4444" opacity="0.9"/>
    <circle cx="109" cy="46" r="3.5" fill="#ef4444" opacity="0.9"/>
    <path d="M93 56 Q100 62 107 56" fill="none" stroke="#fca5a5" stroke-width="1.5"/>
    <path d="M78 72 L55 95 M122 72 L145 95" stroke="#b91c1c" stroke-width="1.5"/>
    <path d="M85 125 L80 145 M115 125 L120 145" stroke="#b91c1c" stroke-width="1.5"/>
    <path d="M100 78 L100 125 Q96 136 100 148" stroke="#ef4444" stroke-width="1" stroke-dasharray="2,2"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Chupacabra</text>`),

  Roc: svg(`${BG}
    <path d="M100 60 L30 100 L100 85 L170 100 Z" fill="none" stroke="#f59e0b" stroke-width="2"/>
    <path d="M100 60 L60 40 L30 100" fill="none" stroke="#d97706" stroke-width="1.5"/>
    <path d="M100 60 L140 40 L170 100" fill="none" stroke="#d97706" stroke-width="1.5"/>
    <circle cx="100" cy="56" r="12" fill="none" stroke="#facc15" stroke-width="1.5"/>
    <path d="M100 68 L96 82 L100 90 L104 82 Z" fill="none" stroke="#f59e0b" stroke-width="1.5"/>
    <path d="M30 100 L15 130 M170 100 L185 130" stroke="#d97706" stroke-width="2"/>
    <circle cx="95" cy="54" r="2.5" fill="#facc15"/>
    <circle cx="105" cy="54" r="2.5" fill="#facc15"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Roc</text>`),

  "Baba Yaga": svg(`${BG}
    <rect x="78" y="80" width="44" height="52" rx="4" fill="none" stroke="#a855f7" stroke-width="1.5"/>
    <path d="M75 80 L100 55 L125 80" fill="none" stroke="#7c3aed" stroke-width="2"/>
    <path d="M60 130 L78 115 M140 130 L122 115" stroke="#6d28d9" stroke-width="2"/>
    <circle cx="100" cy="44" r="16" fill="none" stroke="#c084fc" stroke-width="1.5"/>
    <path d="M90 40 L86 30 M110 40 L114 30" stroke="#a855f7" stroke-width="1.5"/>
    <circle cx="93" cy="42" r="2.5" fill="#c084fc"/>
    <circle cx="107" cy="42" r="2.5" fill="#c084fc"/>
    <path d="M95 50 Q100 56 105 50" fill="none" stroke="#a855f7" stroke-width="1.5"/>
    <path d="M88 90 L90 130 M112 90 L110 130" stroke="#7c3aed" stroke-width="1"/>
    <path d="M60 130 L50 148 M140 130 L150 148" stroke="#581c87" stroke-width="2"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Baba Yaga</text>`),

  Iara: svg(`${BG}
    <path d="M60 90 Q100 55 140 90" fill="none" stroke="#22d3ee" stroke-width="2"/>
    <path d="M55 105 Q100 65 145 105" fill="none" stroke="#0891b2" stroke-width="1.5"/>
    <path d="M60 118 Q100 82 140 118" fill="none" stroke="#0e7490" stroke-width="1"/>
    <circle cx="100" cy="58" r="20" fill="none" stroke="#67e8f9" stroke-width="1.8"/>
    <path d="M82 46 Q100 28 118 46" stroke="#22d3ee" stroke-width="1.5" fill="none"/>
    <circle cx="92" cy="56" r="3" fill="#67e8f9"/>
    <circle cx="108" cy="56" r="3" fill="#67e8f9"/>
    <path d="M94 65 Q100 70 106 65" fill="none" stroke="#22d3ee" stroke-width="1.2"/>
    <path d="M68 78 L50 95 M132 78 L150 95" stroke="#0891b2" stroke-width="1.5"/>
    <path d="M80 120 Q90 138 100 142 Q110 138 120 120" stroke="#0e7490" stroke-width="2" fill="none"/>
    <text x="100" y="144" fill="#64748b" font-size="9" text-anchor="middle" font-family="serif">Iara</text>`),
};

function getCreatureSVG(name) {
  return SVGS[name] || `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
    <rect fill="#0b111e" width="200" height="150"/>
    <ellipse cx="100" cy="75" rx="38" ry="48" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <text x="100" y="80" fill="#facc15" font-size="14" text-anchor="middle" font-family="serif">${name}</text>
  </svg>`;
}

// ── Creature data ─────────────────────────────────────────
const creatures = [
  {
    id: 1, name: "Curupira", origin: "Brazil", category: "Forest Guardian", dangerLevel: "Medium",
    rarity: "Uncommon", stats: { strength: 5, intelligence: 8, agility: 9 },
    originAndHistory: "The Curupira originates from the indigenous Tupi-Guarani peoples of Brazil, with legends predating European contact. Colonizers documented the creature in the 16th century, describing it as a protector of the forest.",
    habits: "It patrols the depths of the forest, using backward-facing feet to leave confusing tracks. It whistles and mimics sounds to disorient hunters and loggers who violate its territory.",
    weaknesses: "Sincere respect for nature and repentance can soften its wrath. Leaving offerings of tobacco or cachaça may appease it temporarily.",
    description: "A small, fiery-haired being with feet pointing backward. Guardian of Brazilian forests and wildlife, feared by poachers and hunters.",
  },
  {
    id: 2, name: "Banshee", origin: "Ireland", category: "Spirit", dangerLevel: "High",
    rarity: "Rare", stats: { strength: 3, intelligence: 7, agility: 8 },
    originAndHistory: "Rooted in pre-Christian Celtic tradition, the Banshee is tied to ancient Gaelic families. Medieval Irish texts describe her as a harbinger and messenger of death.",
    habits: "She appears at night near rivers or in heavy mist. Her piercing wail can be heard days before a death in the family she follows. She is often seen washing burial shrouds.",
    weaknesses: "There is no known ward against a Banshee — she is an omen, not a predator. She seldom troubles those outside the families she has watched for generations.",
    description: "A female spirit in a grey cloak with flowing white hair and hollow, weeping eyes. Her scream announces impending death.",
  },
  {
    id: 3, name: "Yeti", origin: "Himalayas", category: "Humanoid", dangerLevel: "Unknown",
    rarity: "Rare", stats: { strength: 9, intelligence: 4, agility: 6 },
    originAndHistory: "Present in Sherpa and Nepalese folklore for generations. Western interest surged after British expeditions in the 1920s. Called 'Metoh-Kangmi' — the Man-Bear Snow-Man.",
    habits: "Inhabits high-altitude regions above the tree line. Primarily nocturnal and deeply reclusive. Leaves enormous footprints in the snow.",
    weaknesses: "Flees from humans when possible. Local belief holds that carrying salt or burning juniper repels it. Bright light is said to disorient it.",
    description: "A massive bipedal figure covered in shaggy white fur. Stands six to eight feet tall with a pronounced conical head.",
  },
  {
    id: 4, name: "Kappa", origin: "Japan", category: "Water Being", dangerLevel: "High",
    rarity: "Uncommon", stats: { strength: 7, intelligence: 7, agility: 8 },
    originAndHistory: "A water demon from Japanese Shinto tradition. Records trace it back to the Heian period (794–1185). It is one of Japan's most well-documented yokai.",
    habits: "Lurks in rivers, lakes and ponds. Challenges humans to sumo wrestling and drags victims underwater. The bowl-shaped hollow on its head must remain filled with water — its source of power.",
    weaknesses: "Bowing deeply to it compels it to bow back, spilling the water from its head and rendering it powerless. It is also fond of cucumbers.",
    description: "A green, humanoid amphibian with a turtle shell, webbed hands and a water-filled dish on its head. Mischievous and dangerous near water.",
  },
  {
    id: 5, name: "Wendigo", origin: "North America", category: "Spirit", dangerLevel: "Extreme",
    rarity: "Epic", stats: { strength: 10, intelligence: 6, agility: 9 },
    originAndHistory: "A terrifying spirit from the mythology of the Algonquian-speaking peoples. Associated with winter, starvation and the ultimate taboo: cannibalism.",
    habits: "Appears during harsh winters when prey is scarce. It possesses humans who have consumed human flesh, driving them into a frenzy. Its hunger is never satisfied.",
    weaknesses: "Fire is the most effective deterrent. Shamanic rituals and iron can contain it. The possessed must be isolated before the transformation completes.",
    description: "A towering, skeletal entity of rotting flesh and exposed bone. Emanates an aura of intense cold and unrelenting, supernatural hunger.",
  },
  {
    id: 6, name: "Kraken", origin: "Scandinavia", category: "Sea Creature", dangerLevel: "Extreme",
    rarity: "Legendary", stats: { strength: 10, intelligence: 5, agility: 4 },
    originAndHistory: "Described by Norwegian sailors since the 12th century. Bishop Erik Pontoppidan wrote extensively about it in 1752, estimating its body at over a mile and a half wide.",
    habits: "Dwells in the deepest ocean trenches. Surfaces during storms to attack ships. It creates whirlpools by submerging rapidly, pulling vessels and sailors into the abyss.",
    weaknesses: "Virtually indestructible. Sailors report that large fires or cannons fired into the water near it may deter it. Mostly it simply cannot be fought.",
    description: "A colossal cephalopod of unimaginable size. Its tentacles can encircle entire ships and its surfacing raises the sea level around it.",
  },
  {
    id: 7, name: "Werewolf", origin: "Europe", category: "Shapeshifter", dangerLevel: "High",
    rarity: "Uncommon", stats: { strength: 9, intelligence: 5, agility: 8 },
    originAndHistory: "Werewolf lore spans ancient Greece, Norse sagas, and medieval Europe. Accounts of lycanthropy appear in legal records and church documents across the continent.",
    habits: "Transforms during the full moon — or at will, in darker traditions. Hunts livestock and humans. Retains human intelligence in some legends, making it especially dangerous.",
    weaknesses: "Silver bullets or blades are the classic weakness. Wolfsbane (aconitum) repels it. Removing the pelt or breaking the curse through religious rites can restore humanity.",
    description: "A person cursed to transform into a massive wolf or wolf-human hybrid. Possesses immense strength, speed, and regenerative ability.",
  },
  {
    id: 8, name: "Siren", origin: "Greece", category: "Enchantress", dangerLevel: "High",
    rarity: "Rare", stats: { strength: 4, intelligence: 9, agility: 7 },
    originAndHistory: "Ancient Greek myth places Sirens near the island of Anthemoessa. Homer's Odyssey describes Odysseus having himself tied to the mast to resist their call.",
    habits: "Perches on rocky outcrops and coastlines. Uses an irresistible supernatural song to lure sailors off course and onto the rocks. Ancient accounts describe them as bird-women.",
    weaknesses: "Blocking one's ears with beeswax negates the song entirely. Alternatively, hearing music superior to their own causes them to throw themselves into the sea.",
    description: "Alluring humanoid figures with ornate plumage or fishtails — depending on the tradition. Their song is described as the most beautiful sound imaginable.",
  },
  {
    id: 9, name: "Chupacabra", origin: "Latin America", category: "Predator", dangerLevel: "Medium",
    rarity: "Common", stats: { strength: 6, intelligence: 3, agility: 8 },
    originAndHistory: "First reported in Puerto Rico in 1995 after a wave of livestock deaths. Spread rapidly through Latin American folklore and became a global cryptid phenomenon.",
    habits: "Attacks livestock — primarily goats — draining their blood through small puncture wounds. Moves in the night and is rarely seen directly. Some sightings describe it leaping great distances.",
    weaknesses: "Reportedly deterred by strong light. Farmers report it avoids areas with dogs. Its attacks cease when livestock are moved to secure enclosures.",
    description: "A reptilian or canine creature with spines along its back, large red eyes, and fangs. Roughly the size of a medium dog, but moves with unnatural speed.",
  },
  {
    id: 10, name: "Roc", origin: "Middle East", category: "Giant Bird", dangerLevel: "High",
    rarity: "Legendary", stats: { strength: 10, intelligence: 4, agility: 7 },
    originAndHistory: "Described in One Thousand and One Nights and by Marco Polo who claimed to have heard of it on his journey to Asia. Said to inhabit Madagascar or the Indian Ocean islands.",
    habits: "Nests on remote mountain peaks and ocean islands. Hunts elephants as its primary prey, carrying them to its nest to feed its chicks. Its wingspan blots out the sun.",
    weaknesses: "Due to its sheer size, it is not particularly agile. Sailors report sheltering beneath boulders and hiding in ship holds to escape its attention.",
    description: "A bird of catastrophic proportions. Its eggs are mistaken for domed buildings, and its feathers are the size of palm tree fronds.",
  },
  {
    id: 11, name: "Baba Yaga", origin: "Russia", category: "Witch", dangerLevel: "Unknown",
    rarity: "Epic", stats: { strength: 5, intelligence: 10, agility: 6 },
    originAndHistory: "A staple of Slavic folklore for centuries. She appears throughout Russian fairy tales as a liminal figure inhabiting the boundary between the living world and the realm of the dead.",
    habits: "Lives in a hut that stands on chicken legs and rotates on command. Flies through the air in a mortar, steering with a pestle. May help or devour those who encounter her — the outcome depends entirely on her mood.",
    weaknesses: "Following her specific, often arbitrary rules is the only reliable protection. She cannot cross thresholds marked with ritual objects. Dawn forces her to return home.",
    description: "A bony, wild-haired crone with an iron nose and teeth. Neither wholly evil nor good, she tests the worth of those who seek her wisdom.",
  },
  {
    id: 12, name: "Iara", origin: "Brazil", category: "Water Spirit", dangerLevel: "High",
    rarity: "Mythic", stats: { strength: 6, intelligence: 9, agility: 9 },
    originAndHistory: "A figure of Tupi-Guarani mythology, the Iara predates European contact. Merged over centuries with European mermaid lore brought by colonizers, creating the modern depiction.",
    habits: "Rests on riverbanks combing her hair in the afternoon sun. Lures men with her song and supernatural beauty into the river, where they drown or are taken to an underwater realm.",
    weaknesses: "The spell breaks if the victim is warned in advance and averts their gaze. Prayers to certain protective saints are also said to offer protection, per syncretized folk belief.",
    description: "A breathtakingly beautiful woman with the tail of a fish and green river-weed hair. Her song compels any man who hears it to leap into the water.",
  },
];

// ── Helpers ───────────────────────────────────────────────
function formatNum(id) { return "#" + String(id).padStart(3, "0"); }

function dangerPipHTML(level) {
  const d = getDanger(level);
  return `<span class="danger-pip ${d.cls}">${level}</span>`;
}

// ── Render modal ──────────────────────────────────────────
function populateModal(creature) {
  const d = getDanger(creature.dangerLevel);

  modalImageWrap.innerHTML = "";
  modalImageWrap.appendChild(getCreatureImgEl(creature.name));
  modalEls.entryNum.textContent = formatNum(creature.id);
  modalEls.name.textContent = creature.name;

  // Tags
  modalEls.tags.innerHTML = `
    <span class="tag tag-origin">${creature.origin}</span>
    <span class="tag tag-category">${creature.category}</span>
  `;

  // Danger badge
  const badge = document.getElementById("modalDangerBadge");
  badge.textContent = `⚠ ${creature.dangerLevel}`;
  badge.style.background = d.badge;
  badge.style.color = d.color;
  badge.style.border = `1px solid ${d.border}`;

  // Danger bar
  modalEls.dangerBar.innerHTML = `
    <div class="danger-bar-label">
      <span>Danger Level</span>
      <span style="color:${d.color}">${creature.dangerLevel}</span>
    </div>
    <div class="danger-bar-track">
      <div class="danger-bar-fill" style="width:${d.pct}%;background:${d.bar}"></div>
    </div>
  `;

  // Texts
  modalEls.originText.textContent   = creature.originAndHistory || "";
  modalEls.habits.textContent       = creature.habits || "";
  modalEls.weakness.textContent     = creature.weaknesses || "";
  modalEls.description.textContent  = creature.description || "";

  // Nav
  modalEls.navInfo.textContent = `${currentIndex + 1} / ${filteredCreatures.length}`;
  prevBtn.disabled = currentIndex <= 0;
  nextBtn.disabled = currentIndex >= filteredCreatures.length - 1;
}

// ── Lightbox ─────────────────────────────────────────
function openLightbox(imgSrc, name) {
  if (!imgSrc || imgSrc.startsWith("data:image/svg")) return; // skip SVG fallbacks
  lightboxImg.src = imgSrc;
  lightboxImg.alt = name;
  lightboxCaption.textContent = name;
  lightbox.classList.remove("hidden");
  // Re-trigger animation
  const content = lightbox.querySelector(".lightbox-content");
  content.style.animation = "none";
  content.offsetHeight; // reflow
  content.style.animation = "";
}

function closeLightbox() {
  lightbox.classList.add("hidden");
  lightboxImg.src = "";
}

// ── Modal open / close ────────────────────────────────────
function openModal(creature, list) {
  filteredCreatures = list || filteredCreatures;
  currentIndex = filteredCreatures.findIndex(c => c.id === creature.id);
  if (currentIndex < 0) currentIndex = 0;
  populateModal(filteredCreatures[currentIndex]);
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  // Discovery (must run before badge check)
  discoverCreature(creature.id);
  // "Fearless" achievement for Extreme creatures
  if (creature.dangerLevel === "Extreme") checkAchievement("fearless");
  // Modal fav button
  syncModalFavBtn(creature.id);
  // Discovered badge (check after discoverCreature so it's always shown)
  const discovBadge = document.getElementById("modalDiscoveredBadge");
  if (discovBadge) discovBadge.classList.remove("hidden");
  // Fav button wiring
  const favBtn = document.getElementById("modalFavBtn");
  if (favBtn) {
    favBtn.onclick = null;
    favBtn.onclick = () => toggleFavorite(creature.id, favBtn);
  }
  // Hash routing
  history.replaceState(null, "", "#creature=" + creature.id);
}

function closeModalHandler() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
  history.replaceState(null, "", window.location.pathname + window.location.search);
}

function surpriseMe() {
  const pick = creatures[Math.floor(Math.random() * creatures.length)];
  filteredCreatures = [...creatures];
  openModal(pick, filteredCreatures);
}

function goTo(dir) {
  const next = dir === "next" ? currentIndex + 1 : currentIndex - 1;
  if (next < 0 || next >= filteredCreatures.length) return;
  currentIndex = next;
  const creature = filteredCreatures[currentIndex];
  populateModal(creature);
  // Phase 2 hooks
  discoverCreature(creature.id);
  if (creature.dangerLevel === "Extreme") checkAchievement("fearless");
  syncModalFavBtn(creature.id);
  const discovBadge = document.getElementById("modalDiscoveredBadge");
  if (discovBadge) discovBadge.classList.remove("hidden");
  const favBtn = document.getElementById("modalFavBtn");
  if (favBtn) { favBtn.onclick = null; favBtn.onclick = () => toggleFavorite(creature.id, favBtn); }
  history.replaceState(null, "", "#creature=" + creature.id);
}

// ── Filter / search ───────────────────────────────────────
function getFiltered() {
  const q      = searchInput.value.toLowerCase().trim();
  const origin = filterOrigin.value;
  const cat    = filterCategory.value;
  const danger = filterDanger.value;

  return creatures.filter(c => {
    const matchQ = !q || [c.name, c.origin, c.category, c.description]
      .some(s => s && s.toLowerCase().includes(q));
    const matchO = !origin || c.origin === origin;
    const matchC = !cat    || c.category === cat;
    const matchD = !danger || c.dangerLevel === danger;
    return matchQ && matchO && matchC && matchD;
  });
}

function populateFilters() {
  const sel = (id, arr) => {
    const el = document.getElementById(id);
    arr.forEach(v => {
      const o = document.createElement("option");
      o.value = o.textContent = v;
      el.appendChild(o);
    });
  };
  sel("filterOrigin",   [...new Set(creatures.map(c => c.origin).filter(Boolean))].sort());
  sel("filterCategory", [...new Set(creatures.map(c => c.category).filter(Boolean))].sort());
  sel("filterDanger",   ["Low","Medium","High","Extreme","Unknown"]);
}

// ── Render cards ──────────────────────────────────────────
function renderCreatures(list) {
  creatureList.innerHTML = "";
  const countEl = document.getElementById("creatureCountText") || creatureCount;
  countEl.textContent = `${list.length} creature${list.length !== 1 ? "s" : ""}`;

  if (list.length === 0) {
    const li = document.createElement("li");
    li.className = "no-results";
    li.innerHTML = `
      <div class="no-results-icon">🔮</div>
      <p class="no-results-title">No creatures found</p>
      <p class="no-results-sub">Try different search terms or filters</p>
      <button class="btn-clear-inline" id="btnClearInline">Clear all filters</button>
    `;
    li.querySelector("#btnClearInline").addEventListener("click", clearFilters);
    creatureList.appendChild(li);
    return;
  }

  list.forEach((c, i) => {
    const rarity = c.rarity || "Common";
    const st = c.stats || { strength: 5, intelligence: 5, agility: 5 };
    const rarCls = RARITY_CLS[rarity] || "r-common";

    const li = document.createElement("li");
    li.className = "creature-card";
    li.dataset.rarity = rarity;
    li.style.animationDelay = `${i * 0.045}s`;

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const front = buildCardFront(c, rarCls, rarity);
    const back  = buildCardBack(c, st, rarCls, rarity, list);

    inner.appendChild(front);
    inner.appendChild(back);
    li.appendChild(inner);

    li.addEventListener("click", () => {
      if (!li.classList.contains("flipped")) li.classList.add("flipped");
    });

    creatureList.appendChild(li);
  });
}

// ── Clear filters ──────────────────────────────────────────
function clearFilters() {
  searchInput.value = "";
  filterOrigin.value = "";
  filterCategory.value = "";
  filterDanger.value = "";
  refresh();
}

// ═══════════════════════════════════════════════════════════
//  PHASE 2 — MAP, FAVORITES & GAMIFICATION
// ═══════════════════════════════════════════════════════════

// ── Creature Coordinates (lat, lng) ──────────────────────
const CREATURE_COORDS = {
  Curupira:    [-15.8, -47.9],
  Banshee:     [53.1,  -7.7],
  Yeti:        [28.0,   84.0],
  Kappa:       [35.7,  139.7],
  Wendigo:     [52.0,  -89.0],
  Kraken:      [68.0,   14.0],
  Werewolf:    [51.2,   10.4],
  Siren:       [37.9,   23.7],
  Chupacabra:  [18.2,  -66.5],
  Roc:         [23.6,   57.5],
  "Baba Yaga": [55.7,   37.6],
  Iara:        [ -3.7,  -62.2],
};

// Marker emoji by category
const CAT_EMOJI = {
  "Forest Guardian": "🌿", Spirit: "👻", Humanoid: "🦶",
  "Water Being": "🐟", Enchantress: "🎵", Predator: "🐉",
  "Sea Creature": "🦑", Shapeshifter: "🐺", "Giant Bird": "🦅",
  Witch: "🧙", "Water Spirit": "🧜",
};

// Marker border color by danger
const DANGER_COLOR = {
  Low: "#4ade80", Medium: "#fbbf24", High: "#f87171",
  Extreme: "#ff3a5c", Unknown: "#c084fc",
};

// ── Leaflet Map ───────────────────────────────────────────
let leafletMap = null;

function initMap() {
  if (leafletMap) return; // already initialised
  if (typeof L === "undefined") { setTimeout(initMap, 300); return; }

  leafletMap = L.map("leafletMap", {
    center: [20, 10],
    zoom: 2,
    minZoom: 1,
    maxZoom: 6,
    zoomControl: true,
    attributionControl: true,
  });

  // Dark CartoDB tiles
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: "abcd",
    maxZoom: 19,
  }).addTo(leafletMap);

  // Add creature markers
  creatures.forEach(c => {
    const coords = CREATURE_COORDS[c.name];
    if (!coords) return;

    const emoji = CAT_EMOJI[c.category] || "❓";
    const borderColor = DANGER_COLOR[c.dangerLevel] || "#c084fc";
    const rarCls = RARITY_CLS[c.rarity] || "r-common";

    const icon = L.divIcon({
      className: "",
      html: `<div class="creature-marker" style="background:rgba(6,9,26,0.85);border-color:${borderColor};color:${borderColor}">${emoji}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -18],
    });

    const marker = L.marker(coords, { icon }).addTo(leafletMap);

    // Tooltip (creature name on hover)
    marker.bindTooltip(c.name, {
      permanent: false, direction: "top",
      className: "leaflet-dark-tooltip",
      offset: [0, -10],
    });

    // Build popup HTML
    const imgEntry = CREATURE_IMAGES[c.name];
    const imgHtml = imgEntry
      ? `<img class="map-popup-img" src="${imgEntry.src}" alt="${c.name}" onerror="this.parentNode.innerHTML='<div class=map-popup-img-placeholder>${emoji}</div>'">`
      : `<div class="map-popup-img-placeholder">${emoji}</div>`;

    const popupContent = `
      <div class="map-popup">
        ${imgHtml}
        <div class="map-popup-body">
          <div class="map-popup-num">${formatNum(c.id)}</div>
          <div class="map-popup-name">${c.name}</div>
          <div class="map-popup-meta">${c.origin} &middot; ${c.category}</div>
          <button class="map-popup-btn" onclick="openModal(window.__creatures__[${c.id - 1}], window.__creatures__)">View Details</button>
        </div>
      </div>`;

    marker.bindPopup(popupContent, { maxWidth: 220 });
  });

  // Expose creatures globally so popup onclick can reach it
  window.__creatures__ = creatures;

  // Fix: invalidate size after tab shows (Leaflet needs this)
  setTimeout(() => leafletMap.invalidateSize(), 50);
}

// ── Favorites ─────────────────────────────────────────────
let favorites = new Set(JSON.parse(localStorage.getItem("mb_favorites") || "[]"));

function saveFavorites() {
  localStorage.setItem("mb_favorites", JSON.stringify([...favorites]));
}

function toggleFavorite(creatureId, btn) {
  if (favorites.has(creatureId)) {
    favorites.delete(creatureId);
  } else {
    favorites.add(creatureId);
    checkAchievement("collector");
    if (favorites.size >= creatures.length) checkAchievement("obsessed");
  }
  saveFavorites();
  updateFavBadge();
  renderFavorites();
  // Re-render cards to reflect heart state
  renderCreatures(filteredCreatures);
  // Update modal button if open
  syncModalFavBtn(creatureId);
  if (btn) {
    btn.classList.toggle("pop", favorites.has(creatureId));
    btn.addEventListener("animationend", () => btn.classList.remove("pop"), { once: true });
  }
}

function syncModalFavBtn(creatureId) {
  const favBtn = document.getElementById("modalFavBtn");
  if (!favBtn) return;
  const isFav = favorites.has(creatureId);
  favBtn.textContent = isFav ? "❤ Favorited" : "🤍 Favorite";
  favBtn.classList.toggle("favorited", isFav);
}

function updateFavBadge() {
  const badge = document.getElementById("favBadge");
  if (badge) {
    badge.textContent = favorites.size > 0 ? favorites.size : "0";
    badge.dataset.count = favorites.size;
  }
}

function renderFavorites() {
  const list = document.getElementById("favoritesList");
  const header = document.getElementById("favoritesHeader");
  if (!list) return;

  const favCreatures = creatures.filter(c => favorites.has(c.id));

  // Show/hide empty state
  if (header) {
    header.style.display = favCreatures.length === 0 ? "" : "none";
  }

  // Reuse renderCreatures logic
  list.innerHTML = "";
  if (favCreatures.length === 0) return;

  favCreatures.forEach((c, i) => {
    const rarity = c.rarity || "Common";
    const st = c.stats || { strength: 5, intelligence: 5, agility: 5 };
    const rarCls = RARITY_CLS[rarity] || "r-common";

    const li = document.createElement("li");
    li.className = "creature-card";
    li.dataset.rarity = rarity;
    li.style.animationDelay = `${i * 0.045}s`;

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const front = buildCardFront(c, rarCls, rarity);
    const back  = buildCardBack(c, st, rarCls, rarity, favCreatures);

    inner.appendChild(front);
    inner.appendChild(back);
    li.appendChild(inner);
    li.addEventListener("click", () => { if (!li.classList.contains("flipped")) li.classList.add("flipped"); });
    list.appendChild(li);
  });
}

// ── Discovery System ──────────────────────────────────────
let discovered = new Set(JSON.parse(localStorage.getItem("mb_discovered") || "[]"));

function saveDiscovered() {
  localStorage.setItem("mb_discovered", JSON.stringify([...discovered]));
}

function discoverCreature(creatureId) {
  if (discovered.has(creatureId)) return;
  discovered.add(creatureId);
  saveDiscovered();
  updateDiscoveryUI();
  // Achievement checks
  if (discovered.size === 1) checkAchievement("firststeps");
  if (discovered.size >= 5) checkAchievement("explorer");
  if (discovered.size >= creatures.length) checkAchievement("scholar");
}

function updateDiscoveryUI() {
  const bar   = document.getElementById("discoveryBar");
  const label = document.getElementById("discoveryLabel");
  const stat  = document.getElementById("statDiscovered");
  const pct   = Math.round((discovered.size / creatures.length) * 100);
  if (bar)   bar.style.width = pct + "%";
  if (label) label.textContent = `${discovered.size} / ${creatures.length} discovered`;
  if (stat)  stat.textContent = discovered.size;
}

// ── Achievements ──────────────────────────────────────────
const ACHIEVEMENTS = {
  firststeps: { icon: "🔍", title: "First Steps",     desc: "Examine your first creature" },
  explorer:   { icon: "🗺", title: "Explorer",        desc: "Discovered 5 creatures" },
  scholar:    { icon: "📚", title: "True Scholar",    desc: "Discovered all 12 creatures" },
  fearless:   { icon: "⚔️", title: "Fearless",        desc: "Dared to view an Extreme threat" },
  collector:  { icon: "⭐", title: "Collector",       desc: "Added your first favorite" },
  obsessed:   { icon: "👑", title: "Obsessed",        desc: "Favorited every creature" },
};

const unlockedAchievements = new Set(JSON.parse(localStorage.getItem("mb_achievements") || "[]"));

function checkAchievement(key) {
  if (unlockedAchievements.has(key)) return;
  unlockedAchievements.add(key);
  localStorage.setItem("mb_achievements", JSON.stringify([...unlockedAchievements]));
  showAchievementToast(ACHIEVEMENTS[key]);
}

function showAchievementToast({ icon, title, desc }) {
  const container = document.getElementById("achievementContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "achievement-toast";
  toast.innerHTML = `
    <div class="achieve-icon">${icon}</div>
    <div class="achieve-text">
      <div class="achieve-label">Achievement Unlocked</div>
      <div class="achieve-title">${title}</div>
      <div class="achieve-desc">${desc}</div>
    </div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("out");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, 4000);
}

// ── Tab Navigation ────────────────────────────────────────
function initTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`view-${tab}`).classList.add("active");

      if (tab === "map") initMap();
      if (tab === "favorites") renderFavorites();
    });
  });
}

// ── Card builder helpers (shared between main grid & favorites) ───
function buildCardFront(c, rarCls, rarity) {
  const front = document.createElement("div");
  front.className = "card-front";

  const imgWrap = document.createElement("div");
  imgWrap.className = "img-wrap";
  imgWrap.appendChild(getCreatureImgEl(c.name));

  const rarCorner = document.createElement("span");
  rarCorner.className = `rarity-corner ${rarCls}`;
  rarCorner.textContent = rarity;
  imgWrap.appendChild(rarCorner);

  // Heart button
  const heart = document.createElement("button");
  heart.className = "card-heart" + (favorites.has(c.id) ? " favorited" : "");
  heart.title = "Toggle favorite";
  heart.textContent = favorites.has(c.id) ? "❤" : "🤍";
  heart.addEventListener("click", e => { e.stopPropagation(); toggleFavorite(c.id, null); heart.textContent = favorites.has(c.id) ? "❤" : "🤍"; heart.classList.toggle("favorited", favorites.has(c.id)); });
  imgWrap.appendChild(heart);

  // Discovered stamp
  if (discovered.has(c.id)) {
    const stamp = document.createElement("span");
    stamp.className = "discovered-stamp";
    stamp.textContent = "✓ Discovered";
    imgWrap.appendChild(stamp);
  }

  const hint = document.createElement("span");
  hint.className = "flip-hint";
  hint.textContent = "tap for stats ▶";
  front.appendChild(hint);

  const frontContent = document.createElement("div");
  frontContent.className = "card-content";
  frontContent.innerHTML = `
    <div class="entry-num">${formatNum(c.id)}</div>
    <h3>${c.name}</h3>
    <p class="card-meta">${c.origin} &middot; ${c.category}</p>
    <div class="card-badges">${dangerPipHTML(c.dangerLevel)}</div>
  `;

  front.appendChild(imgWrap);
  front.appendChild(frontContent);
  return front;
}

function buildCardBack(c, st, rarCls, rarity, list) {
  const back = document.createElement("div");
  back.className = "card-back";

  const backHeader = document.createElement("div");
  backHeader.className = "card-back-header";
  const backTitle = document.createElement("h4");
  backTitle.textContent = c.name;
  const flipBackBtn = document.createElement("button");
  flipBackBtn.className = "btn-flip-back";
  flipBackBtn.textContent = "←";
  flipBackBtn.title = "Flip back";
  flipBackBtn.addEventListener("click", e => { e.stopPropagation(); flipBackBtn.closest(".creature-card").classList.remove("flipped"); });
  backHeader.appendChild(backTitle);
  backHeader.appendChild(flipBackBtn);

  const statsEl = document.createElement("div");
  statsEl.className = "card-stats";
  [{ label: "Strength", val: st.strength }, { label: "Intelligence", val: st.intelligence }, { label: "Agility", val: st.agility }].forEach(s => {
    const row = document.createElement("div");
    row.className = "stat-row";
    row.innerHTML = `<span class="stat-label">${s.label}</span><div class="stat-bar-track"><div class="stat-bar-fill" style="width:${s.val*10}%;background:${statColor(s.val)}"></div></div><span class="stat-val">${s.val}</span>`;
    statsEl.appendChild(row);
  });

  const descEl = document.createElement("p");
  descEl.className = "card-back-desc";
  descEl.textContent = c.description;

  const footer = document.createElement("div");
  footer.className = "card-back-footer";
  footer.innerHTML = `<span class="rarity-badge-inline ${rarCls}">${rarity}</span>`;
  const viewBtn = document.createElement("button");
  viewBtn.className = "btn-view";
  viewBtn.textContent = "View Details";
  viewBtn.addEventListener("click", e => { e.stopPropagation(); openModal(c, list || filteredCreatures); });
  footer.appendChild(viewBtn);

  back.appendChild(backHeader);
  back.appendChild(statsEl);
  back.appendChild(descEl);
  back.appendChild(footer);
  return back;
}

// ── Init ──────────────────────────────────────────────────
function refresh() {
  filteredCreatures = getFiltered();
  renderCreatures(filteredCreatures);
  const hasFilter = searchInput.value.trim() || filterOrigin.value || filterCategory.value || filterDanger.value;
  const btnClear = document.getElementById("btnClear");
  if (btnClear) btnClear.classList.toggle("visible", !!hasFilter);
}

function init() {
  lightbox        = document.getElementById("lightbox");
  lightboxImg     = document.getElementById("lightboxImg");
  lightboxCaption = document.getElementById("lightboxCaption");
  modal            = document.getElementById("modal");
  closeModal       = document.getElementById("closeModal");
  modalImageWrap   = document.getElementById("modalImageWrap");
  creatureList     = document.getElementById("creatureList");
  searchInput      = document.getElementById("searchInput");
  filterOrigin     = document.getElementById("filterOrigin");
  filterCategory   = document.getElementById("filterCategory");
  filterDanger     = document.getElementById("filterDanger");
  creatureCount    = document.getElementById("creatureCount");
  prevBtn          = document.getElementById("prevCreature");
  nextBtn          = document.getElementById("nextCreature");

  modalEls = {
    entryNum:    document.getElementById("modalEntryNum"),
    name:        document.getElementById("modalName"),
    tags:        document.getElementById("modalTags"),
    dangerBar:   document.getElementById("modalDangerBar"),
    originText:  document.getElementById("modalOriginText"),
    habits:      document.getElementById("modalHabits"),
    weakness:    document.getElementById("modalWeakness"),
    description: document.getElementById("modalDescription"),
    navInfo:     document.getElementById("modalNavInfo"),
  };

  populateFilters();
  filteredCreatures = [...creatures];
  renderCreatures(filteredCreatures);

  // Update header stats
  const origins    = new Set(creatures.map(c => c.origin)).size;
  const categories = new Set(creatures.map(c => c.category)).size;
  const elO = document.getElementById("statOrigins");
  const elC = document.getElementById("statCategories");
  if (elO) elO.textContent = origins;
  if (elC) elC.textContent = categories;

  // Phase 2 init
  initTabs();
  updateDiscoveryUI();
  updateFavBadge();

  document.getElementById("btnSurprise").addEventListener("click", surpriseMe);
  const btnClearEl = document.getElementById("btnClear");
  if (btnClearEl) btnClearEl.addEventListener("click", clearFilters);
  const btnAmbient = document.getElementById("btnAmbient");
  if (btnAmbient) btnAmbient.addEventListener("click", () => toggleAmbience(btnAmbient));

  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(refresh, 160);
  });
  filterOrigin.addEventListener("change", refresh);
  filterCategory.addEventListener("change", refresh);
  filterDanger.addEventListener("change", refresh);

  // Lightbox: click on creature image in modal
  modalImageWrap.addEventListener("click", () => {
    const img = modalImageWrap.querySelector("img");
    if (img) openLightbox(img.src, modalEls.name.textContent);
  });

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", e => {
    if (e.target.classList.contains("lightbox-backdrop") || e.target === lightbox) closeLightbox();
  });

  document.getElementById("closeModal").addEventListener("click", closeModalHandler);
  modal.addEventListener("click", e => {
    if (e.target.classList.contains("modal-backdrop")) closeModalHandler();
  });

  prevBtn.addEventListener("click", () => goTo("prev"));
  nextBtn.addEventListener("click", () => goTo("next"));

  document.addEventListener("keydown", e => {
    if (!lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      return;
    }
    if (modal.classList.contains("hidden")) return;
    if (e.key === "Escape")      closeModalHandler();
    if (e.key === "ArrowLeft")   goTo("prev");
    if (e.key === "ArrowRight")  goTo("next");
  });

  // Phase 3
  initSplash();
  initHashRouting();
}

// ═══════════════════════════════════════════════════════════
//  PHASE 3 — SPLASH SCREEN & HASH ROUTING
// ═══════════════════════════════════════════════════════════

// ── Splash screen ─────────────────────────────────────────
function initSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  // After animation completes, remove from DOM
  setTimeout(() => {
    splash.classList.add("splash-out");
    splash.addEventListener("transitionend", () => splash.remove(), { once: true });
  }, 2200);
}

// ── Hash routing ──────────────────────────────────────────
// Supports: #creature=3  →  opens creature with id 3
function initHashRouting() {
  function handleHash() {
    const hash = window.location.hash;
    if (!hash.startsWith("#creature=")) return;
    const id = parseInt(hash.split("=")[1], 10);
    const creature = creatures.find(c => c.id === id);
    if (creature) {
      // Switch to bestiary tab first so modal renders over correct view
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
      document.getElementById("tab-bestiary").classList.add("active");
      document.getElementById("view-bestiary").classList.add("active");
      filteredCreatures = [...creatures];
      openModal(creature, filteredCreatures);
    }
  }
  window.addEventListener("hashchange", handleHash);
  handleHash();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
