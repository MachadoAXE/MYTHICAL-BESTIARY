/* ============================================================
   COMPARE MODULE — side-by-side creature comparison
   ============================================================ */

import { creatures, getDanger, RARITY_CLS, statColor } from './data.js';
import { CREATURE_IMAGES } from './images.js';
import { openModal } from './modal.js';
import { state } from './state.js';

export function initCompare() {
  const selA = document.getElementById("compareA");
  const selB = document.getElementById("compareB");
  if (!selA || !selB) return;

  creatures.forEach(c => {
    [selA, selB].forEach(sel => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.name} (${c.origin})`;
      sel.appendChild(opt);
    });
  });

  selA.addEventListener("change", renderCompare);
  selB.addEventListener("change", renderCompare);
}

function renderCompare() {
  const result = document.getElementById("compareResult");
  const idA = parseInt(document.getElementById("compareA").value);
  const idB = parseInt(document.getElementById("compareB").value);

  if (!idA || !idB) {
    result.innerHTML = "";
    return;
  }

  const a = creatures.find(c => c.id === idA);
  const b = creatures.find(c => c.id === idB);
  if (!a || !b) return;

  result.innerHTML = `
    <div class="compare-grid">
      ${renderCreatureSide(a, b)}
      ${renderCreatureSide(b, a)}
    </div>
    ${renderStatsComparison(a, b)}
  `;

  // Wire view buttons
  result.querySelectorAll(".compare-view-btn").forEach(btn => {
    const id = parseInt(btn.dataset.id);
    const c = creatures.find(x => x.id === id);
    btn.addEventListener("click", () => {
      state.filteredCreatures = [...creatures];
      openModal(c, state.filteredCreatures);
    });
  });
}

function renderCreatureSide(c, opponent) {
  const d = getDanger(c.dangerLevel);
  const imgEntry = CREATURE_IMAGES[c.name];
  const imgHtml = imgEntry
    ? `<img src="${imgEntry.src}" alt="${c.name}" class="compare-img" loading="lazy" />`
    : `<div class="compare-img-placeholder">${c.name[0]}</div>`;
  const rarCls = RARITY_CLS[c.rarity] || "r-common";

  const str = c.stats?.strength || 5;
  const intel = c.stats?.intelligence || 5;
  const agi = c.stats?.agility || 5;
  const total = str + intel + agi;
  const oppTotal = (opponent.stats?.strength || 5) + (opponent.stats?.intelligence || 5) + (opponent.stats?.agility || 5);
  const winner = total > oppTotal;

  return `
    <div class="compare-side ${winner ? "compare-winner" : ""}">
      ${winner ? '<div class="compare-crown">👑</div>' : ""}
      <div class="compare-img-wrap">${imgHtml}</div>
      <h3 class="compare-name">${c.name}</h3>
      <div class="compare-badges">
        <span class="danger-pip ${getDanger(c.dangerLevel).cls}">${c.dangerLevel}</span>
        <span class="rarity-badge-inline ${rarCls}">${c.rarity}</span>
      </div>
      <p class="compare-origin">${c.origin} · ${c.category}</p>
      <p class="compare-total ${winner ? "compare-total-win" : ""}">Total: ${total}/30</p>
      <button class="compare-view-btn btn-view" data-id="${c.id}">View Details</button>
    </div>
  `;
}

function renderStatsComparison(a, b) {
  const stats = ["strength", "intelligence", "agility"];
  const rows = stats.map(key => {
    const va = a.stats?.[key] || 0;
    const vb = b.stats?.[key] || 0;
    const maxVal = Math.max(va, vb, 1);
    return `
      <div class="cmp-stat-row">
        <div class="cmp-bar-wrap cmp-bar-left">
          <div class="cmp-bar-fill" style="width:${(va/10)*100}%;background:${statColor(va)};"></div>
        </div>
        <div class="cmp-stat-label">${key.charAt(0).toUpperCase() + key.slice(1)}</div>
        <div class="cmp-bar-wrap cmp-bar-right">
          <div class="cmp-bar-fill" style="width:${(vb/10)*100}%;background:${statColor(vb)};"></div>
        </div>
      </div>
      <div class="cmp-stat-vals">
        <span style="color:${statColor(va)}">${va}</span>
        <span style="color:${statColor(vb)}">${vb}</span>
      </div>
    `;
  }).join("");

  return `<div class="compare-stats-grid">${rows}</div>`;
}
