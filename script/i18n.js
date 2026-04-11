/* ============================================================
   I18N MODULE — PT/EN language toggle
   ============================================================ */

import { state } from './state.js';

const STORAGE_KEY = "mb_lang";
export let currentLang = localStorage.getItem(STORAGE_KEY) || "en";

export function initI18n(creatures) {
  const btn = document.getElementById("btnLang");
  if (!btn) return;

  updateLangBtn(btn);

  btn.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "ptbr" : "en";
    localStorage.setItem(STORAGE_KEY, currentLang);
    updateLangBtn(btn);
    document.dispatchEvent(new CustomEvent("mb:lang-changed", { detail: currentLang }));
  });
}

function updateLangBtn(btn) {
  btn.textContent = currentLang === "en" ? "🇧🇷 PT" : "🇺🇸 EN";
  btn.title = currentLang === "en" ? "Switch to Portuguese" : "Mudar para Inglês";
}

export function getCreatureName(creature) {
  return currentLang === "ptbr" && creature.name_ptbr ? creature.name_ptbr : creature.name;
}

export function getCreatureDescription(creature) {
  return currentLang === "ptbr" && creature.description_ptbr ? creature.description_ptbr : creature.description;
}
