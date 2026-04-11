/* ============================================================
   FILTERS MODULE — search, filter dropdowns, clear
   ============================================================ */

import { state } from './state.js';
import { creatures } from './data.js';
import { renderCreatures } from './cards.js';

let searchInput, filterOrigin, filterCategory, filterDanger, filterRarity, sortBy;

export function initFilterRefs() {
  searchInput    = document.getElementById("searchInput");
  filterOrigin   = document.getElementById("filterOrigin");
  filterCategory = document.getElementById("filterCategory");
  filterDanger   = document.getElementById("filterDanger");
  filterRarity   = document.getElementById("filterRarity");
  sortBy         = document.getElementById("sortBy");
}

const DANGER_ORDER = { Low: 1, Medium: 2, High: 3, Extreme: 4, Unknown: 5 };
const RARITY_ORDER = { Common: 1, Uncommon: 2, Rare: 3, Epic: 4, Legendary: 5, Mythic: 6 };

function getFiltered() {
  const q      = searchInput.value.toLowerCase().trim();
  const origin = filterOrigin.value;
  const cat    = filterCategory.value;
  const danger = filterDanger.value;
  const rarity = filterRarity ? filterRarity.value : "";
  const sort   = sortBy ? sortBy.value : "";

  let list = creatures.filter(c => {
    const matchQ = !q || [c.name, c.name_ptbr, c.origin, c.category, c.description, c.description_ptbr]
      .some(s => s && s.toLowerCase().includes(q));
    const matchO = !origin || c.origin === origin;
    const matchC = !cat    || c.category === cat;
    const matchD = !danger || c.dangerLevel === danger;
    const matchR = !rarity || c.rarity === rarity;
    return matchQ && matchO && matchC && matchD && matchR;
  });

  if (sort === "az")           list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "za")           list = [...list].sort((a, b) => b.name.localeCompare(a.name));
  if (sort === "danger-asc")   list = [...list].sort((a, b) => (DANGER_ORDER[a.dangerLevel] || 5) - (DANGER_ORDER[b.dangerLevel] || 5));
  if (sort === "danger-desc")  list = [...list].sort((a, b) => (DANGER_ORDER[b.dangerLevel] || 5) - (DANGER_ORDER[a.dangerLevel] || 5));
  if (sort === "rarity-asc")   list = [...list].sort((a, b) => (RARITY_ORDER[a.rarity] || 1) - (RARITY_ORDER[b.rarity] || 1));
  if (sort === "rarity-desc")  list = [...list].sort((a, b) => (RARITY_ORDER[b.rarity] || 1) - (RARITY_ORDER[a.rarity] || 1));
  if (sort === "discovered") {
    const disc = state.discovered;
    list = [...list].sort((a, b) => {
      const aD = disc.has(a.id) ? 1 : 0;
      const bD = disc.has(b.id) ? 1 : 0;
      return bD - aD;
    });
  }

  return list;
}

export function populateFilters() {
  const sel = (id, arr) => {
    const el = document.getElementById(id);
    if (!el) return;
    arr.forEach(v => {
      const o = document.createElement("option");
      o.value = o.textContent = v;
      el.appendChild(o);
    });
  };
  sel("filterOrigin",   [...new Set(creatures.map(c => c.origin).filter(Boolean))].sort());
  sel("filterCategory", [...new Set(creatures.map(c => c.category).filter(Boolean))].sort());
  sel("filterDanger",   ["Low","Medium","High","Extreme","Unknown"]);
  sel("filterRarity",   ["Common","Uncommon","Rare","Epic","Legendary","Mythic"]);
}

export function refresh() {
  state.filteredCreatures = getFiltered();
  renderCreatures(state.filteredCreatures);
  const hasFilter = searchInput.value.trim() || filterOrigin.value || filterCategory.value || filterDanger.value || (filterRarity && filterRarity.value) || (sortBy && sortBy.value);
  const btnClear = document.getElementById("btnClear");
  if (btnClear) btnClear.classList.toggle("visible", !!hasFilter);
}

export function clearFilters() {
  searchInput.value = "";
  filterOrigin.value = "";
  filterCategory.value = "";
  filterDanger.value = "";
  if (filterRarity) filterRarity.value = "";
  if (sortBy) sortBy.value = "";
  refresh();
}

export function initFilterEvents() {
  searchInput.addEventListener("input", () => {
    clearTimeout(state.searchTimeout);
    state.searchTimeout = setTimeout(refresh, 160);
  });
  filterOrigin.addEventListener("change", refresh);
  filterCategory.addEventListener("change", refresh);
  filterDanger.addEventListener("change", refresh);
  if (filterRarity) filterRarity.addEventListener("change", refresh);
  if (sortBy) sortBy.addEventListener("change", refresh);

  const btnClearEl = document.getElementById("btnClear");
  if (btnClearEl) btnClearEl.addEventListener("click", clearFilters);

  // Listen for clear-filters event from cards module
  document.addEventListener("mb:clear-filters", clearFilters);
  // Listen for favorites changed to re-render grid
  document.addEventListener("mb:favorites-changed", refresh);
}
