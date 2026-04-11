/* ============================================================
   MODAL MODULE — modal, lightbox, share
   ============================================================ */

import { state } from './state.js';
import { creatures, getDanger, formatNum } from './data.js';
import { getCreatureName, getCreatureDescription } from './i18n.js';
import { getCreatureImgEl } from './images.js';
import { discoverCreature } from './discovery.js';
import { checkAchievement } from './achievements.js';
import { toggleFavorite, syncModalFavBtn as _syncFavBtn } from './favorites.js';

let modal, modalImageWrap, lightbox, lightboxImg, lightboxCaption;
let prevBtn, nextBtn;
let modalEls = {};

export { _syncFavBtn as syncModalFavBtn };

export function initModalRefs() {
  lightbox        = document.getElementById("lightbox");
  lightboxImg     = document.getElementById("lightboxImg");
  lightboxCaption = document.getElementById("lightboxCaption");
  modal           = document.getElementById("modal");
  modalImageWrap  = document.getElementById("modalImageWrap");
  prevBtn         = document.getElementById("prevCreature");
  nextBtn         = document.getElementById("nextCreature");

  modalEls = {
    entryNum:    document.getElementById("modalEntryNum"),
    name:        document.getElementById("modalName"),
    tags:        document.getElementById("modalTags"),
    dangerBar:   document.getElementById("modalDangerBar"),
    originText:  document.getElementById("modalOriginText"),
    habits:      document.getElementById("modalHabits"),
    weakness:    document.getElementById("modalWeakness"),
    description: document.getElementById("modalDescription"),
    navInfo:     document.getElementById("modalNavInfo"),
  };
}

function populateModal(creature) {
  const d = getDanger(creature.dangerLevel);

  modalImageWrap.innerHTML = "";
  modalImageWrap.appendChild(getCreatureImgEl(creature.name));
  modalEls.entryNum.textContent = formatNum(creature.id);
  modalEls.name.textContent = getCreatureName(creature);

  modalEls.tags.innerHTML = `
    <span class="tag tag-origin">${creature.origin}</span>
    <span class="tag tag-category">${creature.category}</span>
  `;

  const badge = document.getElementById("modalDangerBadge");
  badge.textContent = `⚠ ${creature.dangerLevel}`;
  badge.style.background = d.badge;
  badge.style.color = d.color;
  badge.style.border = `1px solid ${d.border}`;

  modalEls.dangerBar.innerHTML = `
    <div class="danger-bar-label">
      <span>Danger Level</span>
      <span style="color:${d.color}">${creature.dangerLevel}</span>
    </div>
    <div class="danger-bar-track">
      <div class="danger-bar-fill" style="width:${d.pct}%;background:${d.bar}"></div>
    </div>
  `;

  modalEls.originText.textContent  = creature.originAndHistory || "";
  modalEls.habits.textContent      = creature.habits || "";
  modalEls.weakness.textContent    = creature.weaknesses || "";
  modalEls.description.textContent = getCreatureDescription(creature) || "";

  // Personal notes
  const notesEl = document.getElementById("modalNotes");
  if (notesEl) {
    const notes = JSON.parse(localStorage.getItem("mb_notes") || "{}");
    notesEl.value = notes[creature.id] || "";
    notesEl.oninput = null;
    notesEl.oninput = () => {
      const all = JSON.parse(localStorage.getItem("mb_notes") || "{}");
      if (notesEl.value.trim()) all[creature.id] = notesEl.value;
      else delete all[creature.id];
      localStorage.setItem("mb_notes", JSON.stringify(all));
    };
  }

  modalEls.navInfo.textContent = `${state.currentIndex + 1} / ${state.filteredCreatures.length}`;
  prevBtn.disabled = state.currentIndex <= 0;
  nextBtn.disabled = state.currentIndex >= state.filteredCreatures.length - 1;
}

// ── Lightbox ─────────────────────────────────────────
export function openLightbox(imgSrc, name) {
  if (!imgSrc || imgSrc.startsWith("data:image/svg")) return;
  lightboxImg.src = imgSrc;
  lightboxImg.alt = name;
  lightboxCaption.textContent = name;
  lightbox.classList.remove("hidden");
  const content = lightbox.querySelector(".lightbox-content");
  content.style.animation = "none";
  content.offsetHeight;
  content.style.animation = "";
}

export function closeLightbox() {
  lightbox.classList.add("hidden");
  lightboxImg.src = "";
}

// ── Share ─────────────────────────────────────────────
function shareCreature(creatureId) {
  const url = window.location.origin + window.location.pathname + "#creature=" + creatureId;
  navigator.clipboard.writeText(url).then(() => {
    showShareToast("Link copied to clipboard!");
  }).catch(() => {
    const input = document.createElement("input");
    input.value = url;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
    showShareToast("Link copied to clipboard!");
  });
}

function showShareToast(msg) {
  const existing = document.querySelector(".share-toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "share-toast";
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("out");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, 2000);
}

// ── Modal open / close ────────────────────────────────────
function wireModalButtons(creature) {
  _syncFavBtn(creature.id);
  const favBtn = document.getElementById("modalFavBtn");
  if (favBtn) {
    favBtn.onclick = null;
    favBtn.onclick = () => toggleFavorite(creature.id, favBtn);
  }
  const shareBtn = document.getElementById("modalShareBtn");
  if (shareBtn) {
    shareBtn.onclick = null;
    shareBtn.onclick = () => shareCreature(creature.id);
  }
}

export function openModal(creature, list) {
  state.filteredCreatures = list || state.filteredCreatures;
  state.currentIndex = state.filteredCreatures.findIndex(c => c.id === creature.id);
  if (state.currentIndex < 0) state.currentIndex = 0;
  populateModal(state.filteredCreatures[state.currentIndex]);
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  discoverCreature(creature.id);
  if (creature.dangerLevel === "Extreme") checkAchievement("fearless");
  if (creature.rarity === "Mythic") checkAchievement("mythologist");
  if (new Date().getHours() >= 22) checkAchievement("nocturnal");
  const discoveredOrigins = new Set(creatures.filter(c => state.discovered.has(c.id)).map(c => c.origin));
  if (discoveredOrigins.size >= 5) checkAchievement("globetrotter");

  const discovBadge = document.getElementById("modalDiscoveredBadge");
  if (discovBadge) discovBadge.classList.remove("hidden");
  wireModalButtons(creature);
  history.replaceState(null, "", "#creature=" + creature.id);
}

export function closeModalHandler() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
  history.replaceState(null, "", window.location.pathname + window.location.search);
}

export function surpriseMe() {
  const pick = creatures[Math.floor(Math.random() * creatures.length)];
  state.filteredCreatures = [...creatures];
  openModal(pick, state.filteredCreatures);
}

export function goTo(dir) {
  const next = dir === "next" ? state.currentIndex + 1 : state.currentIndex - 1;
  if (next < 0 || next >= state.filteredCreatures.length) return;
  state.currentIndex = next;
  const creature = state.filteredCreatures[state.currentIndex];
  populateModal(creature);
  discoverCreature(creature.id);
  if (creature.dangerLevel === "Extreme") checkAchievement("fearless");
  if (creature.rarity === "Mythic") checkAchievement("mythologist");
  const discovBadge = document.getElementById("modalDiscoveredBadge");
  if (discovBadge) discovBadge.classList.remove("hidden");
  wireModalButtons(creature);
  history.replaceState(null, "", "#creature=" + creature.id);
}

export function initModalEvents() {
  modalImageWrap.addEventListener("click", () => {
    const img = modalImageWrap.querySelector("img");
    if (img) openLightbox(img.src, modalEls.name.textContent);
  });

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", e => {
    if (e.target.classList.contains("lightbox-backdrop") || e.target === lightbox) closeLightbox();
  });

  document.getElementById("closeModal").addEventListener("click", closeModalHandler);
  modal.addEventListener("click", e => {
    if (e.target.classList.contains("modal-backdrop")) closeModalHandler();
  });

  prevBtn.addEventListener("click", () => goTo("prev"));
  nextBtn.addEventListener("click", () => goTo("next"));

  document.addEventListener("keydown", e => {
    if (!lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      return;
    }
    if (modal.classList.contains("hidden")) return;
    if (e.key === "Escape")      closeModalHandler();
    if (e.key === "ArrowLeft")   goTo("prev");
    if (e.key === "ArrowRight")  goTo("next");
  });
}
