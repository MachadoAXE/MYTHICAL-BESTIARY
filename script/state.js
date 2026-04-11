/* ============================================================
   STATE MODULE — shared mutable state (breaks circular deps)
   ============================================================ */

export const state = {
  filteredCreatures: [],
  currentIndex: 0,
  searchTimeout: null,
  currentFlippedCard: null,
  favorites: new Set(JSON.parse(localStorage.getItem("mb_favorites") || "[]")),
  discovered: new Set(JSON.parse(localStorage.getItem("mb_discovered") || "[]")),
  unlockedAchievements: new Set(JSON.parse(localStorage.getItem("mb_achievements") || "[]")),
  achievementDates: JSON.parse(localStorage.getItem("mb_achievement_dates") || "{}"),
};
