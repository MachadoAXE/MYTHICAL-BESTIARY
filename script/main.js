/* ============================================================
   MAIN MODULE — initialization & event wiring
   ============================================================ */

import { state } from './state.js';
import { creatures } from './data.js';
import './achievements.js'; // registers event listener
import { updateAchieveBadge, renderAchievements } from './achievements.js';
import { checkAchievement } from './achievements.js';
import { updateDiscoveryUI } from './discovery.js';
import { updateFavBadge, renderFavorites } from './favorites.js';
import { initModalRefs, initModalEvents, surpriseMe } from './modal.js';
import { renderCreatures } from './cards.js';
import { initFilterRefs, populateFilters, refresh, clearFilters, initFilterEvents } from './filters.js';
import { initMap } from './map.js';
import { toggleAmbience } from './audio.js';
import { initSplash, initHashRouting } from './router.js';

function initTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`view-${tab}`).classList.add("active");

      if (tab === "map") { initMap(); checkAchievement("navigator"); }
      if (tab === "favorites") renderFavorites();
      if (tab === "achievements") renderAchievements();
    });
  });
}

function init() {
  // Phase 1: refs & data
  initModalRefs();
  initFilterRefs();
  populateFilters();
  state.filteredCreatures = [...creatures];
  renderCreatures(state.filteredCreatures);

  // Update header stats
  const origins    = new Set(creatures.map(c => c.origin)).size;
  const categories = new Set(creatures.map(c => c.category)).size;
  const elO = document.getElementById("statOrigins");
  const elC = document.getElementById("statCategories");
  if (elO) elO.textContent = origins;
  if (elC) elC.textContent = categories;

  // Phase 2: events & gamification
  initTabs();
  updateDiscoveryUI();
  updateFavBadge();
  updateAchieveBadge();
  initFilterEvents();
  initModalEvents();

  document.getElementById("btnSurprise").addEventListener("click", surpriseMe);
  const btnAmbient = document.getElementById("btnAmbient");
  if (btnAmbient) btnAmbient.addEventListener("click", () => toggleAmbience(btnAmbient));

  // Phase 3: splash & routing
  initSplash();
  initHashRouting();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
