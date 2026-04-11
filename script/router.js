/* ============================================================
   ROUTER MODULE — splash screen & hash routing
   ============================================================ */

import { state } from './state.js';
import { creatures } from './data.js';
import { openModal } from './modal.js';

export function initSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  setTimeout(() => {
    splash.classList.add("splash-out");
    splash.addEventListener("transitionend", () => splash.remove(), { once: true });
  }, 2200);
}

export function initHashRouting() {
  function handleHash() {
    const hash = window.location.hash;
    if (!hash.startsWith("#creature=")) return;
    const id = parseInt(hash.split("=")[1], 10);
    const creature = creatures.find(c => c.id === id);
    if (creature) {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-view").forEach(v => v.classList.remove("active"));
      document.getElementById("tab-bestiary").classList.add("active");
      document.getElementById("view-bestiary").classList.add("active");
      state.filteredCreatures = [...creatures];
      openModal(creature, state.filteredCreatures);
    }
  }
  window.addEventListener("hashchange", handleHash);
  handleHash();
}
