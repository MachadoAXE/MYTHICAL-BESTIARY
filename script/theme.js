/* ============================================================
   THEME MODULE — light/dark toggle
   ============================================================ */

const STORAGE_KEY = "mb_theme";

export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light") document.documentElement.classList.add("light-theme");

  const btn = document.getElementById("btnTheme");
  if (!btn) return;

  btn.textContent = document.documentElement.classList.contains("light-theme") ? "🌙" : "☀";

  btn.addEventListener("click", () => {
    const isLight = document.documentElement.classList.toggle("light-theme");
    btn.textContent = isLight ? "🌙" : "☀";
    localStorage.setItem(STORAGE_KEY, isLight ? "light" : "dark");
  });
}
