// ---------------------------------------------------------------------------
// Sovib Reflectiekaarten — simpele, statische kaarten-app
// Data komt uit data/cards.json. Kaarten toevoegen/vervangen = dat bestand
// aanpassen, verder hoeft er niets in deze code te veranderen.
// ---------------------------------------------------------------------------

const CAT_COLOR = {
  "ANTICIPEREN": "#2BBED8",
  "LEREN": "#CDCE00",
  "MONITOREN": "#00A88F",
  "REAGEREN": "#EE7300",
  "RELATIE & EIGEN REGIE": "#E50278",
};
const DECK_ORDER_HINT = ["ANTICIPEREN", "LEREN", "MONITOREN", "REAGEREN", "RELATIE & EIGEN REGIE"];

let ALL_CARDS = [];
let DECKS = {};        // { deckName: { catName: [card, ...] } }
let DECK_NAMES = [];

let state = {
  deck: null,
  category: null,
  cards: [],      // ordered list of cards within current category
  index: 0,
};

const el = (sel) => document.querySelector(sel);

function accentFor(cat) { return CAT_COLOR[cat] || "#EE7300"; }

// ---------- Data laden & groeperen ----------
fetch("data/cards.json")
  .then(r => r.json())
  .then(data => {
    ALL_CARDS = data;
    groupData();
    renderDeckList();
    showScreen("screen-decks");
  })
  .catch(err => {
    document.body.innerHTML =
      "<p style='padding:40px;font-family:sans-serif;color:#042965'>Kon data/cards.json niet laden. " +
      "Controleer of het bestand bestaat en of je de app via een (lokale) webserver bekijkt, " +
      "niet direct als bestand.</p>";
    console.error(err);
  });

function groupData() {
  DECKS = {};
  DECK_NAMES = [];
  for (const card of ALL_CARDS) {
    if (!DECKS[card.deck]) { DECKS[card.deck] = {}; DECK_NAMES.push(card.deck); }
    const cat = card.category || "OVERIG";
    if (!DECKS[card.deck][cat]) DECKS[card.deck][cat] = [];
    DECKS[card.deck][cat].push(card);
  }
  // Sorteer kaarten binnen elke categorie op hun originele nummer (vaste rotatie)
  for (const deck of Object.values(DECKS)) {
    for (const cat of Object.keys(deck)) {
      deck[cat].sort((a, b) => a.num - b.num);
    }
  }
}

const DECK_LABEL_OVERRIDES = { "VVT": "VVT" };
function deckLabel(name) {
  if (DECK_LABEL_OVERRIDES[name]) return DECK_LABEL_OVERRIDES[name];
  return name.charAt(0) + name.slice(1).toLowerCase();
}

// ---------- Scherm 1: doelgroepen ----------
function renderDeckList() {
  const list = el("#deck-list");
  list.innerHTML = "";
  DECK_NAMES.forEach(deckName => {
    const cats = DECKS[deckName];
    const total = Object.values(cats).reduce((s, arr) => s + arr.length, 0);
    const btn = document.createElement("button");
    btn.className = "deck-card";
    btn.innerHTML = `
      <span class="deck-name">${deckLabel(deckName)}</span>
      <span class="deck-meta">${Object.keys(cats).length} categorieën · ${total} kaarten</span>
    `;
    btn.addEventListener("click", () => openDeck(deckName));
    list.appendChild(btn);
  });
}

function openDeck(deckName) {
  state.deck = deckName;
  renderCategoryList(deckName);
  el("#cat-eyebrow").textContent = "SOVIB REFLECTIEKAARTEN · " + deckLabel(deckName).toUpperCase();
  el("#cat-title").textContent = "Kies een categorie";
  showScreen("screen-categories");
}

// ---------- Scherm 2: categorieën ----------
function renderCategoryList(deckName) {
  const list = el("#cat-list");
  list.innerHTML = "";
  const cats = DECKS[deckName];
  const orderedCats = Object.keys(cats).sort((a, b) => {
    const ia = DECK_ORDER_HINT.indexOf(a), ib = DECK_ORDER_HINT.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  orderedCats.forEach(cat => {
    const cards = cats[cat];
    const btn = document.createElement("button");
    btn.className = "cat-card";
    btn.innerHTML = `
      <span class="cat-dot" style="background:${accentFor(cat)}"></span>
      <span class="cat-info">
        <span class="cat-name">${cat}</span>
        <span class="cat-count">${cards.length} kaarten</span>
      </span>
      <span class="cat-arrow">→</span>
    `;
    btn.addEventListener("click", () => openCategory(deckName, cat));
    list.appendChild(btn);
  });
}

// ---------- Scherm 3: kaarten swipen ----------
function openCategory(deckName, cat) {
  state.deck = deckName;
  state.category = cat;
  state.cards = DECKS[deckName][cat];
  state.index = 0;
  el("#card-eyebrow").textContent = deckLabel(deckName) + " · " + cat;
  showScreen("screen-cards");
  renderCurrentCard();
}

function cardHTML(card) {
  const accent = accentFor(card.category);
  const subHTML = card.sub ? `<div class="rk-sub">${escapeHTML(card.sub)}</div>` : "";
  return `
    <div class="rk-cat" style="color:${accent === '#CDCE00' ? '#042965' : accent}">${escapeHTML(card.category)}</div>
    <div class="rk-underline" style="background:${accent}"></div>
    <div class="rk-body">
      <div class="rk-question">${escapeHTML(card.question)}</div>
      ${subHTML}
    </div>
    <div class="rk-footer">
      <img src="assets/logo-bol.png" alt="">
      <span>Sovib &nbsp;·&nbsp; Samen steeds beter!</span>
    </div>
  `;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderCurrentCard() {
  const track = el("#card-track");
  track.innerHTML = "";
  const card = state.cards[state.index];
  const div = document.createElement("div");
  div.className = "rk-card";
  div.innerHTML = cardHTML(card);
  track.appendChild(div);
  updateProgress();
}

function updateProgress() {
  el("#card-progress").textContent = `${state.index + 1} / ${state.cards.length}`;
}

// Wissel naar een andere kaart met een schuifanimatie.
// direction: 1 = volgende kaart komt van rechts (swipe naar links = "verder")
//           -1 = vorige kaart komt van links (swipe naar rechts = "terug")
function goTo(newIndex, direction) {
  const track = el("#card-track");
  const oldEl = track.querySelector(".rk-card");
  const card = state.cards[newIndex];

  const newEl = document.createElement("div");
  newEl.className = "rk-card";
  newEl.innerHTML = cardHTML(card);
  newEl.style.transform = `translateX(${direction * 100}%)`;
  track.appendChild(newEl);

  requestAnimationFrame(() => {
    newEl.style.transition = "transform 0.28s ease";
    oldEl && (oldEl.style.transition = "transform 0.28s ease");
    newEl.style.transform = "translateX(0)";
    if (oldEl) oldEl.style.transform = `translateX(${-direction * 100}%)`;
  });

  setTimeout(() => { oldEl && oldEl.remove(); }, 300);

  state.index = newIndex;
  updateProgress();
}

function nextCard() {
  const n = state.cards.length;
  goTo((state.index + 1) % n, 1);
}
function prevCard() {
  const n = state.cards.length;
  goTo((state.index - 1 + n) % n, -1);
}
function randomCard() {
  const n = state.cards.length;
  if (n <= 1) return;
  let target;
  do { target = Math.floor(Math.random() * n); } while (target === state.index);
  // Kies de visuele richting op basis van de kortste weg in de vaste rotatie —
  // puur voor een consistente swipe-animatie, de kaart wordt direct getoond.
  const forwardDist = (target - state.index + n) % n;
  const backwardDist = (state.index - target + n) % n;
  const direction = forwardDist <= backwardDist ? 1 : -1;
  goTo(target, direction);
}

// ---------- Swipe / drag ----------
function setupSwipe() {
  const stage = el("#stage");
  let startX = 0, startY = 0, dragging = false, currentEl = null;

  const threshold = 60;

  function onStart(x, y) {
    dragging = true;
    startX = x; startY = y;
    currentEl = el("#card-track .rk-card");
    if (currentEl) currentEl.style.transition = "none";
  }
  function onMove(x, y) {
    if (!dragging || !currentEl) return;
    const dx = x - startX;
    const dy = y - startY;
    if (Math.abs(dy) > Math.abs(dx)) return; // verticaal scrollen: negeren
    currentEl.style.transform = `translateX(${dx}px)`;
  }
  function onEnd(x) {
    if (!dragging) return;
    dragging = false;
    const dx = x - startX;
    if (currentEl) currentEl.style.transform = "";
    if (dx <= -threshold) {
      nextCard();
    } else if (dx >= threshold) {
      prevCard();
    } else if (currentEl) {
      currentEl.style.transition = "transform 0.2s ease";
      currentEl.style.transform = "translateX(0)";
    }
  }

  stage.addEventListener("touchstart", e => {
    const t = e.touches[0];
    onStart(t.clientX, t.clientY);
  }, { passive: true });
  stage.addEventListener("touchmove", e => {
    const t = e.touches[0];
    onMove(t.clientX, t.clientY);
  }, { passive: true });
  stage.addEventListener("touchend", e => {
    const t = e.changedTouches[0];
    onEnd(t.clientX);
  }, { passive: true });

  // Muis (handig voor testen op desktop)
  stage.addEventListener("mousedown", e => onStart(e.clientX, e.clientY));
  window.addEventListener("mousemove", e => onMove(e.clientX, e.clientY));
  window.addEventListener("mouseup", e => onEnd(e.clientX));

  // Toetsenbord (handig voor testen op desktop)
  window.addEventListener("keydown", e => {
    if (!el("#screen-cards").classList.contains("active")) return;
    if (e.key === "ArrowLeft") prevCard();
    if (e.key === "ArrowRight") nextCard();
  });
}

// ---------- Navigatie tussen schermen ----------
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  el("#" + id).classList.add("active");
}

el("#btn-back-to-decks").addEventListener("click", () => showScreen("screen-decks"));
el("#btn-back-to-cats").addEventListener("click", () => renderCategoryBack());
el("#btn-random").addEventListener("click", randomCard);

function renderCategoryBack() {
  renderCategoryList(state.deck);
  el("#cat-eyebrow").textContent = "SOVIB REFLECTIEKAARTEN · " + deckLabel(state.deck).toUpperCase();
  el("#cat-title").textContent = "Kies een categorie";
  showScreen("screen-categories");
}

setupSwipe();
