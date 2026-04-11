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

export function renderFavorites() {
  const list = document.getElementById("favoritesList");
  const header = document.getElementById("favoritesHeader");
  if (!list) return;

  const favCreatures = creatures.filter(c => state.favorites.has(c.id));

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
