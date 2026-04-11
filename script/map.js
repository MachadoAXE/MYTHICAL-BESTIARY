/* ============================================================
   MAP MODULE — Leaflet integration
   ============================================================ */

import { creatures, formatNum, CREATURE_COORDS, CAT_EMOJI, DANGER_COLOR, RARITY_CLS } from './data.js';
import { CREATURE_IMAGES } from './images.js';
import { checkAchievement } from './achievements.js';
import { openModal } from './modal.js';

let leafletMap = null;

export function initMap() {
  if (leafletMap) return;
  if (typeof L === "undefined") { setTimeout(initMap, 300); return; }

  leafletMap = L.map("leafletMap", {
    center: [20, 10],
    zoom: 2,
    minZoom: 1,
    maxZoom: 6,
    zoomControl: true,
    attributionControl: true,
  });

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: "abcd",
    maxZoom: 19,
  }).addTo(leafletMap);

  // Expose for popup onclick
  window.__creatures__ = creatures;
  window.__openModal__ = openModal;
  window.__checkAchievement__ = checkAchievement;

  creatures.forEach(c => {
    const coords = CREATURE_COORDS[c.name];
    if (!coords) return;

    const emoji = CAT_EMOJI[c.category] || "❓";
    const borderColor = DANGER_COLOR[c.dangerLevel] || "#c084fc";

    const icon = L.divIcon({
      className: "",
      html: `<div class="creature-marker" style="background:rgba(6,9,26,0.85);border-color:${borderColor};color:${borderColor}">${emoji}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -18],
    });

    const marker = L.marker(coords, { icon }).addTo(leafletMap);

    marker.bindTooltip(c.name, {
      permanent: false, direction: "top",
      className: "leaflet-dark-tooltip",
      offset: [0, -10],
    });

    const imgEntry = CREATURE_IMAGES[c.name];
    const imgHtml = imgEntry
      ? `<img class="map-popup-img" src="${imgEntry.src}" alt="${c.name}" onerror="this.parentNode.innerHTML='<div class=map-popup-img-placeholder>${emoji}</div>'">`
      : `<div class="map-popup-img-placeholder">${emoji}</div>`;

    const popupContent = `
      <div class="map-popup">
        ${imgHtml}
        <div class="map-popup-body">
          <div class="map-popup-num">${formatNum(c.id)}</div>
          <div class="map-popup-name">${c.name}</div>
          <div class="map-popup-meta">${c.origin} &middot; ${c.category}</div>
          <button class="map-popup-btn" onclick="window.__checkAchievement__('cartographer'); window.__openModal__(window.__creatures__[${c.id - 1}], window.__creatures__)">View Details</button>
        </div>
      </div>`;

    marker.bindPopup(popupContent, { maxWidth: 220 });
  });

  setTimeout(() => leafletMap.invalidateSize(), 50);
}
