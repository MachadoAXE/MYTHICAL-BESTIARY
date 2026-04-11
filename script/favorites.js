/* ============================================================
   FAVORITES MODULE — toggle, render, localStorage persistence
   ============================================================ */

import { state } from './state.js';
import { creatures, RARITY_CLS } from './data.js';
import { checkAchievement } from './achievements.js';
import { buildCardFront, buildCardBack } from './cards.js';

function saveFavorites() {
  localStorage.setItem("mb_favorites", JSON.stringify([...state.favorites]));
}

export function toggleFavorite(creatureId, btn) {
  if (state.favorites.has(creatureId)) {
    state.favorites.delete(creatureId);
  } else {
    state.favorites.add(creatureId);
    checkAchievement("collector");
    if (state.favorites.size >= creatures.length) checkAchievement("obsessed");
  }
  saveFavorites();
  updateFavBadge();
  renderFavorites();
  // Notify main to re-render grid
  document.dispatchEvent(new CustomEvent("mb:favorites-changed"));
  // Update modal button
  syncModalFavBtn(creatureId);
  if (btn) {
    btn.classList.toggle("pop", state.favorites.has(creatureId));
    btn.addEventListener("animationend", () => btn.classList.remove("pop"), { once: true });
  }
}

export function syncModalFavBtn(creatureId) {
  const favBtn = document.getElementById("modalFavBtn");
  if (!favBtn) return;
  const isFav = state.favorites.has(creatureId);
  favBtn.textContent = isFav ? "❤ Favorited" : "🤍 Favorite";
  favBtn.classList.toggle("favorited", isFav);
}

export function updateFavBadge() {
  const badge = document.getElementById("favBadge");
  if (badge) {
    badge.textContent = state.favorites.size > 0 ? state.favorites.size : "0";
    badge.dataset.count = state.favorites.size;
  }
}

export function exportFavorites() {
  const favCreatures = creatures.filter(c => state.favorites.has(c.id));
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    favorites: favCreatures.map(c => ({ id: c.id, name: c.name })),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mb_favorites_export.json";
  a.click();
  URL.revokeObjectURL(url);
}

export function importFavorites(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      const ids = (data.favorites || []).map(f => f.id).filter(id => creatures.find(c => c.id === id));
      if (!ids.length) { showImportToast("No valid creatures found in file.", true); return; }
      ids.forEach(id => state.favorites.add(id));
      localStorage.setItem("mb_favorites", JSON.stringify([...state.favorites]));
      updateFavBadge();
      renderFavorites();
      document.dispatchEvent(new CustomEvent("mb:favorites-changed"));
      showImportToast(`Imported ${ids.length} favorite${ids.length !== 1 ? "s" : ""}!`);
    } catch {
      showImportToast("Invalid file format.", true);
    }
  };
  reader.readAsText(file);
}

function showImportToast(msg, isError = false) {
  const existing = document.querySelector(".import-toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "share-toast import-toast" + (isError ? " error" : "");
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("out");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, 2500);
}

export function renderFavorites() {
  const list = document.getElementById("favoritesList");
  const header = document.getElementById("favoritesHeader");
  if (!list) return;

  const favCreatures = creatures.filter(c => state.favorites.has(c.id));

  // Show/hide toolbar
  const toolbar = document.getElementById("favoritesToolbar");
  if (toolbar) toolbar.style.display = favCreatures.length > 0 ? "flex" : "none";

  if (header) {
    header.style.display = favCreatures.length === 0 ? "" : "none";
  }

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
    inner.appendChild(buildCardFront(c, rarCls, rarity));
    inner.appendChild(buildCardBack(c, st, rarCls, rarity, favCreatures));
    li.appendChild(inner);

    li.addEventListener("click", () => {
      if (!li.classList.contains("flipped")) {
        if (state.currentFlippedCard && state.currentFlippedCard !== li) state.currentFlippedCard.classList.remove("flipped");
        li.classList.add("flipped");
        state.currentFlippedCard = li;
      }
    });
    list.appendChild(li);
  });
}
