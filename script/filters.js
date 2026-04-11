/* ============================================================
   FILTERS MODULE — search, filter dropdowns, clear
   ============================================================ */

import { state } from './state.js';
import { creatures } from './data.js';
import { renderCreatures } from './cards.js';

let searchInput, filterOrigin, filterCategory, filterDanger;

export function initFilterRefs() {
  searchInput    = document.getElementById("searchInput");
  filterOrigin   = document.getElementById("filterOrigin");
  filterCategory = document.getElementById("filterCategory");
  filterDanger   = document.getElementById("filterDanger");
}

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

export function populateFilters() {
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

export function refresh() {
  state.filteredCreatures = getFiltered();
  renderCreatures(state.filteredCreatures);
  const hasFilter = searchInput.value.trim() || filterOrigin.value || filterCategory.value || filterDanger.value;
  const btnClear = document.getElementById("btnClear");
  if (btnClear) btnClear.classList.toggle("visible", !!hasFilter);
}

export function clearFilters() {
  searchInput.value = "";
  filterOrigin.value = "";
  filterCategory.value = "";
  filterDanger.value = "";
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

  const btnClearEl = document.getElementById("btnClear");
  if (btnClearEl) btnClearEl.addEventListener("click", clearFilters);

  // Listen for clear-filters event from cards module
  document.addEventListener("mb:clear-filters", clearFilters);
  // Listen for favorites changed to re-render grid
  document.addEventListener("mb:favorites-changed", refresh);
}
