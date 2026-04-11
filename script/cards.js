/* ============================================================
   CARDS MODULE — build card front/back, render creature grid
   ============================================================ */

import { state } from './state.js';
import { formatNum, dangerPipHTML, RARITY_CLS, statColor } from './data.js';
import { getCreatureImgEl } from './images.js';
import { openModal } from './modal.js';
import { getCreatureName, getCreatureDescription } from './i18n.js';

export function buildCardFront(c, rarCls, rarity) {
  const front = document.createElement("div");
  front.className = "card-front";

  const imgWrap = document.createElement("div");
  imgWrap.className = "img-wrap";
  imgWrap.appendChild(getCreatureImgEl(c.name));

  const rarCorner = document.createElement("span");
  rarCorner.className = `rarity-corner ${rarCls}`;
  rarCorner.textContent = rarity;
  imgWrap.appendChild(rarCorner);

  const heart = document.createElement("button");
  heart.className = "card-heart" + (state.favorites.has(c.id) ? " favorited" : "");
  heart.title = "Toggle favorite";
  heart.textContent = state.favorites.has(c.id) ? "❤" : "🤍";
  heart.addEventListener("click", e => {
    e.stopPropagation();
    // Dynamic import to break circular dep cards -> favorites -> cards
    import('./favorites.js').then(m => {
      m.toggleFavorite(c.id, null);
      heart.textContent = state.favorites.has(c.id) ? "❤" : "🤍";
      heart.classList.toggle("favorited", state.favorites.has(c.id));
    });
  });
  imgWrap.appendChild(heart);

  if (state.discovered.has(c.id)) {
    const stamp = document.createElement("span");
    stamp.className = "discovered-stamp";
    stamp.textContent = "✓ Discovered";
    imgWrap.appendChild(stamp);
  }

  const hint = document.createElement("span");
  hint.className = "flip-hint";
  hint.textContent = "tap for stats ▶";
  front.appendChild(hint);

  const frontContent = document.createElement("div");
  frontContent.className = "card-content";
  frontContent.innerHTML = `
    <div class="entry-num">${formatNum(c.id)}</div>
    <h3>${getCreatureName(c)}</h3>
    <p class="card-meta">${c.origin} &middot; ${c.category}</p>
    <div class="card-badges">${dangerPipHTML(c.dangerLevel)}</div>
  `;

  front.appendChild(imgWrap);
  front.appendChild(frontContent);
  return front;
}

export function buildCardBack(c, st, rarCls, rarity, list) {
  const back = document.createElement("div");
  back.className = "card-back";

  const backHeader = document.createElement("div");
  backHeader.className = "card-back-header";
  const backTitle = document.createElement("h4");
  backTitle.textContent = getCreatureName(c);
  const flipBackBtn = document.createElement("button");
  flipBackBtn.className = "btn-flip-back";
  flipBackBtn.textContent = "←";
  flipBackBtn.title = "Flip back";
  flipBackBtn.addEventListener("click", e => { e.stopPropagation(); flipBackBtn.closest(".creature-card").classList.remove("flipped"); });
  backHeader.appendChild(backTitle);
  backHeader.appendChild(flipBackBtn);

  const statsEl = document.createElement("div");
  statsEl.className = "card-stats";
  [{ label: "Strength", val: st.strength }, { label: "Intelligence", val: st.intelligence }, { label: "Agility", val: st.agility }].forEach(s => {
    const row = document.createElement("div");
    row.className = "stat-row";
    row.innerHTML = `<span class="stat-label">${s.label}</span><div class="stat-bar-track"><div class="stat-bar-fill" style="width:${s.val*10}%;background:${statColor(s.val)}"></div></div><span class="stat-val">${s.val}</span>`;
    statsEl.appendChild(row);
  });

  const descEl = document.createElement("p");
  descEl.className = "card-back-desc";
  descEl.textContent = getCreatureDescription(c);

  const footer = document.createElement("div");
  footer.className = "card-back-footer";
  footer.innerHTML = `<span class="rarity-badge-inline ${rarCls}">${rarity}</span>`;
  const viewBtn = document.createElement("button");
  viewBtn.className = "btn-view";
  viewBtn.textContent = "View Details";
  viewBtn.addEventListener("click", e => { e.stopPropagation(); openModal(c, list || state.filteredCreatures); });
  footer.appendChild(viewBtn);

  back.appendChild(backHeader);
  back.appendChild(statsEl);
  back.appendChild(descEl);
  back.appendChild(footer);
  return back;
}

export function renderCreatures(list) {
  const creatureList = document.getElementById("creatureList");
  creatureList.innerHTML = "";
  const countEl = document.getElementById("creatureCountText") || document.getElementById("creatureCount");
  countEl.textContent = `${list.length} creature${list.length !== 1 ? "s" : ""}`;

  if (list.length === 0) {
    const li = document.createElement("li");
    li.className = "no-results";
    li.innerHTML = `
      <div class="no-results-icon">🔮</div>
      <p class="no-results-title">No creatures found</p>
      <p class="no-results-sub">Try different search terms or filters</p>
      <button class="btn-clear-inline" id="btnClearInline">Clear all filters</button>
    `;
    li.querySelector("#btnClearInline").addEventListener("click", () => {
      document.dispatchEvent(new CustomEvent("mb:clear-filters"));
    });
    creatureList.appendChild(li);
    return;
  }

  list.forEach((c, i) => {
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
    inner.appendChild(buildCardBack(c, st, rarCls, rarity, list));
    li.appendChild(inner);

    li.addEventListener("click", () => {
      if (!li.classList.contains("flipped")) {
        if (state.currentFlippedCard && state.currentFlippedCard !== li) state.currentFlippedCard.classList.remove("flipped");
        li.classList.add("flipped");
        state.currentFlippedCard = li;
      }
    });

    creatureList.appendChild(li);
  });
}
