/* ============================================================
   DATA MODULE — creatures, configs, constants
   ============================================================ */

// ── Danger config ─────────────────────────────────────────
export const DANGER = {
  Low:     { cls: "pip-low",     bar: "#22c55e", pct: 20, badge: "rgba(34,197,94,0.15)",  color: "#22c55e",  border: "rgba(34,197,94,0.35)" },
  Medium:  { cls: "pip-medium",  bar: "#f59e0b", pct: 45, badge: "rgba(245,158,11,0.15)", color: "#f59e0b",  border: "rgba(245,158,11,0.35)" },
  High:    { cls: "pip-high",    bar: "#ef4444", pct: 72, badge: "rgba(239,68,68,0.15)",  color: "#ef4444",  border: "rgba(239,68,68,0.35)" },
  Extreme: { cls: "pip-extreme", bar: "#ff2d55", pct: 95, badge: "rgba(255,45,85,0.15)",  color: "#ff2d55",  border: "rgba(255,45,85,0.35)" },
  Unknown: { cls: "pip-unknown", bar: "#a855f7", pct: 50, badge: "rgba(168,85,247,0.15)", color: "#a855f7",  border: "rgba(168,85,247,0.35)" },
};
export function getDanger(lvl) { return DANGER[lvl] || DANGER.Unknown; }

// ── Rarity config ─────────────────────────────────────────
export const RARITY_CLS = {
  Common:    "r-common",
  Uncommon:  "r-uncommon",
  Rare:      "r-rare",
  Epic:      "r-epic",
  Legendary: "r-legendary",
  Mythic:    "r-mythic",
};

// ── Stat bar colors by value ──────────────────────────────
export function statColor(v) {
  if (v >= 9) return "#ff3a5c";
  if (v >= 7) return "#f87171";
  if (v >= 5) return "#fbbf24";
  return "#4ade80";
}

// ── Marker emoji by category ──────────────────────────────
export const CAT_EMOJI = {
  "Forest Guardian": "🌿", Spirit: "👻", Humanoid: "🦶",
  "Water Being": "🐟", Enchantress: "🎵", Predator: "🐉",
  "Sea Creature": "🦑", Shapeshifter: "🐺", "Giant Bird": "🦅",
  Witch: "🧙", "Water Spirit": "🧜", Serpent: "🐍",
  Demon: "😈", Beast: "🦣", Undead: "💀", "Hybrid Beast": "🦌",
  "Celestial Beast": "✨",
};

// ── Marker border color by danger ─────────────────────────
export const DANGER_COLOR = {
  Low: "#4ade80", Medium: "#fbbf24", High: "#f87171",
  Extreme: "#ff3a5c", Unknown: "#c084fc",
};

// ── Helpers ───────────────────────────────────────────────
export function formatNum(id) { return "#" + String(id).padStart(3, "0"); }

export function dangerPipHTML(level) {
  const d = getDanger(level);
  return `<span class="danger-pip ${d.cls}">${level}</span>`;
}

// ── Creature data (async, loaded from data/creatures.json) ─
export const creatures = [];

export async function loadCreatures() {
  if (creatures.length > 0) return creatures;
  const res = await fetch("data/creatures.json");
  const data = await res.json();
  creatures.push(...data);
  return creatures;
}
