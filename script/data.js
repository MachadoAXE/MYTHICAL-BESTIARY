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

// ── Creature Coordinates (lat, lng) ──────────────────────
export const CREATURE_COORDS = {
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
export const CAT_EMOJI = {
  "Forest Guardian": "🌿", Spirit: "👻", Humanoid: "🦶",
  "Water Being": "🐟", Enchantress: "🎵", Predator: "🐉",
  "Sea Creature": "🦑", Shapeshifter: "🐺", "Giant Bird": "🦅",
  Witch: "🧙", "Water Spirit": "🧜",
};

// Marker border color by danger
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

// ── Creature data ─────────────────────────────────────────
export const creatures = [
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
