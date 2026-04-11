/* ============================================================
   ACHIEVEMENTS MODULE — unlock, toast, screen rendering
   ============================================================ */

import { state } from './state.js';

export const ACHIEVEMENTS = {
  firststeps:  { icon: "🔍", title: "First Steps",     desc: "Examine your first creature" },
  explorer:    { icon: "🗺", title: "Explorer",        desc: "Discovered 5 creatures" },
  scholar:     { icon: "📚", title: "True Scholar",    desc: "Discovered all creatures" },
  fearless:    { icon: "⚔️", title: "Fearless",        desc: "Dared to view an Extreme threat" },
  collector:   { icon: "⭐", title: "Collector",       desc: "Added your first favorite" },
  obsessed:    { icon: "👑", title: "Obsessed",        desc: "Favorited every creature" },
  navigator:   { icon: "🧭", title: "Navigator",      desc: "Opened the World Map" },
  nocturnal:   { icon: "🌙", title: "Nocturnal",      desc: "Explored the bestiary after 10 PM" },
  cartographer:{ icon: "📍", title: "Cartographer",   desc: "Clicked a creature marker on the map" },
  mythologist: { icon: "🐉", title: "Mythologist",    desc: "Viewed a Mythic rarity creature" },
  globetrotter:{ icon: "🌍", title: "Globetrotter",   desc: "Discovered creatures from 5+ origins" },
  audiophile:  { icon: "🎵", title: "Audiophile",     desc: "Activated the ambient sound" },
  quizmaster:  { icon: "🎯", title: "Quiz Master",    desc: "Got 5 correct quiz answers in a row" },
};

export function checkAchievement(key) {
  if (state.unlockedAchievements.has(key)) return;
  state.unlockedAchievements.add(key);
  state.achievementDates[key] = new Date().toISOString();
  localStorage.setItem("mb_achievements", JSON.stringify([...state.unlockedAchievements]));
  localStorage.setItem("mb_achievement_dates", JSON.stringify(state.achievementDates));
  showAchievementToast(ACHIEVEMENTS[key]);
  updateAchieveBadge();
  renderAchievements();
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

export function renderAchievements() {
  const grid = document.getElementById("achievementGrid");
  if (!grid) return;
  grid.innerHTML = "";

  const total = Object.keys(ACHIEVEMENTS).length;
  const unlocked = state.unlockedAchievements.size;

  const progressText = document.getElementById("achieveProgress");
  const progressBar = document.getElementById("achieveProgressBar");
  if (progressText) progressText.textContent = `${unlocked} / ${total} unlocked`;
  if (progressBar) progressBar.style.width = Math.round((unlocked / total) * 100) + "%";

  Object.entries(ACHIEVEMENTS).forEach(([key, a]) => {
    const isUnlocked = state.unlockedAchievements.has(key);
    const date = state.achievementDates[key];

    const card = document.createElement("div");
    card.className = "achieve-card" + (isUnlocked ? " unlocked" : " locked");
    card.innerHTML = `
      <div class="achieve-card-icon">${a.icon}</div>
      <div class="achieve-card-info">
        <div class="achieve-card-title">${a.title}</div>
        <div class="achieve-card-desc">${a.desc}</div>
        ${isUnlocked && date ? `<div class="achieve-card-date">${new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</div>` : ""}
      </div>
      ${isUnlocked ? '<div class="achieve-card-check">✓</div>' : '<div class="achieve-card-lock">🔒</div>'}
    `;
    grid.appendChild(card);
  });
}

export function updateAchieveBadge() {
  const badge = document.getElementById("achieveBadge");
  if (badge) {
    badge.textContent = state.unlockedAchievements.size > 0 ? state.unlockedAchievements.size : "0";
    badge.dataset.count = state.unlockedAchievements.size;
  }
}

// Listen for achievement events from other modules
document.addEventListener("mb:achievement", e => checkAchievement(e.detail));
