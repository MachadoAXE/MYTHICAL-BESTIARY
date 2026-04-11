/* ============================================================
   IMAGES MODULE — creature images, SVG fallbacks, skeleton loading
   ============================================================ */

// ── Image sources ────────────────────────────────────────
export const CREATURE_IMAGES = {
  Banshee:     { src: "images/banshee.webp",    type: "local" },
  Yeti:        { src: "images/yeti.webp",       type: "local" },
  Kappa:       { src: "images/kappa.webp",      type: "local" },
  Wendigo:     { src: "images/wendigo.webp",    type: "local" },
  Kraken:      { src: "images/kraken.webp",     type: "local" },
  Curupira:    { src: "images/curupira.webp",   type: "local" },
  Werewolf:    { src: "images/werewolf.webp",   type: "local" },
  Siren:       { src: "images/siren.webp",      type: "local" },
  Chupacabra:  { src: "images/chupacabra.webp", type: "local" },
  Roc:         { src: "images/roc.webp",        type: "local" },
  "Baba Yaga": { src: "images/baba_yaga.webp",  type: "local" },
  Iara:        { src: "images/iara.webp",       type: "local" },
};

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

export function getCreatureSVG(name) {
  return SVGS[name] || `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
    <rect fill="#0b111e" width="200" height="150"/>
    <ellipse cx="100" cy="75" rx="38" ry="48" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <text x="100" y="80" fill="#facc15" font-size="14" text-anchor="middle" font-family="serif">${name}</text>
  </svg>`;
}

// Build an img/skeleton wrapper for a creature, with SVG fallback on error
export function getCreatureImgEl(name) {
  const entry = CREATURE_IMAGES[name];
  const svgFallback = getSVGDataUrl(name);

  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;height:100%";

  if (!entry) {
    const el = document.createElement("img");
    el.src = svgFallback; el.alt = name;
    el.loading = "lazy"; el.decoding = "async";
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
  img.loading = "lazy";
  img.decoding = "async";
  img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top;opacity:0;transition:opacity 0.4s";
  img.onload  = function() { this.style.opacity = "1"; skeleton.remove(); };
  img.onerror = function() { this.src = svgFallback; this.style.opacity = "1"; skeleton.remove(); this.onerror = null; };
  wrap.appendChild(img);
  return wrap;
}
