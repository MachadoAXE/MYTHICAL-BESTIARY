/* ============================================================
   DISCOVERY MODULE — track which creatures have been examined
   ============================================================ */

import { state } from './state.js';
import { creatures } from './data.js';
import { checkAchievement } from './achievements.js';

function saveDiscovered() {
  localStorage.setItem("mb_discovered", JSON.stringify([...state.discovered]));
}

export function discoverCreature(creatureId) {
  if (state.discovered.has(creatureId)) return;
  state.discovered.add(creatureId);
  saveDiscovered();
  updateDiscoveryUI();
  if (state.discovered.size === 1) checkAchievement("firststeps");
  if (state.discovered.size >= 5) checkAchievement("explorer");
  if (state.discovered.size >= creatures.length) checkAchievement("scholar");
}

export function updateDiscoveryUI() {
  const bar   = document.getElementById("discoveryBar");
  const label = document.getElementById("discoveryLabel");
  const stat  = document.getElementById("statDiscovered");
  const pct   = Math.round((state.discovered.size / creatures.length) * 100);
  if (bar)   bar.style.width = pct + "%";
  if (label) label.textContent = `${state.discovered.size} / ${creatures.length} discovered`;
  if (stat)  stat.textContent = state.discovered.size;
}
