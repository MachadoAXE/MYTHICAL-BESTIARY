/* ============================================================
   QUIZ MODULE — "Guess the Creature" silhouette game
   ============================================================ */

import { creatures, RARITY_CLS, statColor, dangerPipHTML } from './data.js';
import { CREATURE_IMAGES } from './images.js';
import { checkAchievement } from './achievements.js';

let quizScore = 0;
let quizStreak = 0;
let currentCreature = null;
let answered = false;

export function initQuiz() {
  nextQuestion();
}

function nextQuestion() {
  answered = false;
  const pool = [...creatures];
  currentCreature = pool[Math.floor(Math.random() * pool.length)];

  // Pick 3 wrong answers
  const wrongs = pool.filter(c => c.id !== currentCreature.id)
    .sort(() => Math.random() - 0.5).slice(0, 3);
  const options = [...wrongs, currentCreature].sort(() => Math.random() - 0.5);

  renderQuestion(currentCreature, options);
}

function renderQuestion(creature, options) {
  const content = document.getElementById("quizContent");
  if (!content) return;

  const imgEntry = CREATURE_IMAGES[creature.name];
  const st = creature.stats || { strength: 5, intelligence: 5, agility: 5 };

  content.innerHTML = `
    <div class="quiz-card">
      <div class="quiz-silhouette-wrap">
        ${imgEntry
          ? `<img src="${imgEntry.src}" alt="???" class="quiz-silhouette" />`
          : `<div class="quiz-silhouette-placeholder">?</div>`}
        <div class="quiz-silhouette-overlay" id="quizOverlay"></div>
      </div>
      <div class="quiz-clues">
        <div class="quiz-clue-row">
          <span class="quiz-clue-label">Danger</span>
          ${dangerPipHTML(creature.dangerLevel)}
        </div>
        <div class="quiz-clue-row">
          <span class="quiz-clue-label">Origin</span>
          <span class="quiz-clue-val">???</span>
        </div>
        <div class="quiz-stats">
          ${["strength","intelligence","agility"].map(k => `
            <div class="stat-row">
              <span class="stat-label">${k.charAt(0).toUpperCase()+k.slice(1)}</span>
              <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${st[k]*10}%;background:${statColor(st[k])}"></div></div>
              <span class="stat-val">${st[k]}</span>
            </div>`).join("")}
        </div>
      </div>
      <div class="quiz-options">
        ${options.map(c => `
          <button class="quiz-option" data-id="${c.id}">${c.name}</button>
        `).join("")}
      </div>
      <div class="quiz-feedback" id="quizFeedback"></div>
    </div>
  `;

  content.querySelectorAll(".quiz-option").forEach(btn => {
    btn.addEventListener("click", () => handleAnswer(btn, creature));
  });
}

function handleAnswer(btn, creature) {
  if (answered) return;
  answered = true;
  const chosen = parseInt(btn.dataset.id);
  const correct = chosen === creature.id;

  // Reveal image
  const overlay = document.getElementById("quizOverlay");
  if (overlay) overlay.style.display = "none";

  // Reveal origin
  const originEl = document.querySelector(".quiz-clue-val");
  if (originEl) originEl.textContent = creature.origin;

  // Mark options
  document.querySelectorAll(".quiz-option").forEach(b => {
    const id = parseInt(b.dataset.id);
    if (id === creature.id) b.classList.add("correct");
    else if (id === chosen && !correct) b.classList.add("wrong");
  });

  const feedback = document.getElementById("quizFeedback");
  if (correct) {
    quizScore++;
    quizStreak++;
    if (feedback) feedback.innerHTML = `<span class="quiz-correct">✓ Correct! It's the ${creature.name}!</span>`;
    if (quizStreak >= 5) checkAchievement("quizmaster");
  } else {
    quizStreak = 0;
    if (feedback) feedback.innerHTML = `<span class="quiz-wrong">✗ It was the ${creature.name}!</span>`;
  }

  document.getElementById("quizScore").textContent = quizScore;
  document.getElementById("quizStreak").textContent = quizStreak;

  // Next button
  setTimeout(() => {
    if (feedback) {
      const nextBtn = document.createElement("button");
      nextBtn.className = "btn-view quiz-next-btn";
      nextBtn.textContent = "Next →";
      nextBtn.addEventListener("click", nextQuestion);
      feedback.appendChild(nextBtn);
    }
  }, 600);
}
