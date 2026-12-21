// ============================================
// CAMO//FORGE – Core Game Logic
// ============================================

const RARITIES = {
  common:    { id: 'common',    name: 'Gewöhnlich',   color: 'common',    order: 1 },
  uncommon:  { id: 'uncommon',  name: 'Ungewöhnlich', color: 'uncommon',  order: 2 },
  rare:      { id: 'rare',      name: 'Selten',       color: 'rare',      order: 3 },
  epic:      { id: 'epic',      name: 'Episch',       color: 'epic',      order: 4 },
  legendary: { id: 'legendary', name: 'Legendär',     color: 'legendary', order: 5 },
  rainbow:   { id: 'rainbow',   name: 'Rainbow',      color: 'rainbow',   order: 6 },
  mythic:    { id: 'mythic',    name: 'Mythisch',     color: 'mythic',    order: 7 }
};

const FIGURES = [
  // Common
  { id: 'rookie_trooper', name: 'Rookie Trooper', rarity: 'common', power: 10, value: 25, image: 'assets/figures/rookie_trooper.jpg' },
  { id: 'slime_grunt', name: 'Slime Grunt', rarity: 'common', power: 12, value: 28, image: 'assets/figures/slime_grunt.jpg' },
  { id: 'scrap_bot', name: 'Scrap Bot', rarity: 'common', power: 11, value: 26, image: 'assets/figures/scrap_bot.jpg' },
  { id: 'star_scout', name: 'Star Scout', rarity: 'common', power: 13, value: 30, image: 'assets/figures/star_scout.jpg' },
  { id: 'dust_runner', name: 'Dust Runner', rarity: 'common', power: 9, value: 22, image: null },

  // Uncommon
  { id: 'veteran_soldier', name: 'Veteran Soldier', rarity: 'uncommon', power: 28, value: 70, image: 'assets/figures/veteran_soldier.jpg' },
  { id: 'cyber_drone', name: 'Cyber Drone', rarity: 'uncommon', power: 32, value: 80, image: 'assets/figures/cyber_drone.jpg' },
  { id: 'shadow_beast', name: 'Shadow Beast', rarity: 'uncommon', power: 30, value: 75, image: null },
  { id: 'plasma_scout', name: 'Plasma Scout', rarity: 'uncommon', power: 35, value: 85, image: null },

  // Rare
  { id: 'elite_trooper', name: 'Elite Trooper', rarity: 'rare', power: 65, value: 180, image: 'assets/figures/elite_trooper.jpg' },
  { id: 'void_mage', name: 'Void Mage', rarity: 'rare', power: 72, value: 200, image: 'assets/figures/void_mage.jpg' },
  { id: 'neon_assassin', name: 'Neon Assassin', rarity: 'rare', power: 68, value: 190, image: null },
  { id: 'iron_colossus', name: 'Iron Colossus', rarity: 'rare', power: 80, value: 220, image: null },

  // Epic
  { id: 'arcane_warden', name: 'Arcane Warden', rarity: 'epic', power: 140, value: 450, image: null },
  { id: 'void_reaver', name: 'Void Reaver', rarity: 'epic', power: 155, value: 500, image: null },
  { id: 'storm_caller', name: 'Storm Caller', rarity: 'epic', power: 148, value: 480, image: null },

  // Legendary
  { id: 'golden_sentinel', name: 'Golden Sentinel', rarity: 'legendary', power: 280, value: 1200, image: null },
  { id: 'phoenix_knight', name: 'Phoenix Knight', rarity: 'legendary', power: 310, value: 1350, image: null },
  { id: 'aether_lord', name: 'Aether Lord', rarity: 'legendary', power: 295, value: 1280, image: null },

  // Rainbow
  { id: 'prism_sovereign', name: 'Prism Sovereign', rarity: 'rainbow', power: 520, value: 3500, image: null },
  { id: 'chromatic_beast', name: 'Chromatic Beast', rarity: 'rainbow', power: 540, value: 3800, image: null },

  // Mythic
  { id: 'crimson_overlord', name: 'Crimson Overlord', rarity: 'mythic', power: 900, value: 9000, image: null },
  { id: 'void_emperor', name: 'Void Emperor', rarity: 'mythic', power: 950, value: 10000, image: null }
];

const CRATES = [
  {
    id: 'grey',
    name: 'Graue Kiste',
    rarityLabel: 'Gewöhnlich',
    price: 100,
    unlockLevel: 1,
    iconClass: 'grey',
    rates: { common: 78, uncommon: 18, rare: 3.5, epic: 0.5, legendary: 0, rainbow: 0, mythic: 0 }
  },
  {
    id: 'green',
    name: 'Grüne Kiste',
    rarityLabel: 'Ungewöhnlich',
    price: 250,
    unlockLevel: 1,
    iconClass: 'green',
    rates: { common: 45, uncommon: 40, rare: 12, epic: 2.5, legendary: 0.5, rainbow: 0, mythic: 0 }
  },
  {
    id: 'blue',
    name: 'Blaue Kiste',
    rarityLabel: 'Selten',
    price: 600,
    unlockLevel: 3,
    iconClass: 'blue',
    rates: { common: 20, uncommon: 35, rare: 32, epic: 10, legendary: 2.5, rainbow: 0.5, mythic: 0 }
  },
  {
    id: 'purple',
    name: 'Lila Kiste',
    rarityLabel: 'Episch',
    price: 1400,
    unlockLevel: 5,
    iconClass: 'purple',
    rates: { common: 5, uncommon: 20, rare: 35, epic: 30, legendary: 8, rainbow: 1.5, mythic: 0.5 }
  },
  {
    id: 'gold',
    name: 'Goldene Kiste',
    rarityLabel: 'Legendär',
    price: 3500,
    unlockLevel: 8,
    iconClass: 'gold',
    rates: { common: 0, uncommon: 8, rare: 25, epic: 35, legendary: 25, rainbow: 5, mythic: 2 }
  },
  {
    id: 'rainbow',
    name: 'Rainbow-Kiste',
    rarityLabel: 'Besonders',
    price: 9000,
    unlockLevel: 12,
    iconClass: 'rainbow',
    rates: { common: 0, uncommon: 0, rare: 10, epic: 25, legendary: 35, rainbow: 22, mythic: 8 }
  },
  {
    id: 'red',
    name: 'Rote Kiste',
    rarityLabel: 'Mythisch',
    price: 20000,
    unlockLevel: 15,
    iconClass: 'red',
    rates: { common: 0, uncommon: 0, rare: 0, epic: 15, legendary: 30, rainbow: 30, mythic: 25 }
  }
];

// XP needed per level (simple progressive)
function xpForLevel(level) {
  return Math.floor(100 * Math.pow(1.35, level - 1));
}

// Default state
function defaultState() {
  return {
    credits: 500,
    level: 1,
    xp: 0,
    collection: {}, // figureId -> { tiers: { '1': count, ... } }
    recentFinds: [],
    opens: 0,
    fusions: 0,
    dailyClaimed: null, // ISO date string
    bonusClaimed: false
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem('camoforge_save');
    if (raw) {
      const parsed = JSON.parse(raw);
      const restored = { ...defaultState(), ...parsed };
      // Migrate older saves ({count, stars}) to separate star tiers.
      for (const [id, entry] of Object.entries(restored.collection || {})) {
        if (entry && !entry.tiers) {
          const count = Math.max(0, Number(entry.count) || 0);
          const stars = Math.min(5, Math.max(1, Number(entry.stars) || 1));
          entry.tiers = count ? { [stars]: count } : {};
          delete entry.count;
          delete entry.stars;
        }
        if (!entry || typeof entry.tiers !== 'object' || Array.isArray(entry.tiers)) {
          restored.collection[id] = { tiers: {} };
        }
      }
      return restored;
    }
  } catch (e) {}
  return defaultState();
}

function getTierCount(entry) {
  if (!entry || !entry.tiers) return 0;
  return Object.values(entry.tiers).reduce((sum, count) => sum + (Number(count) || 0), 0);
}

function getHighestTier(entry) {
  if (!entry || !entry.tiers) return 0;
  const tiers = Object.keys(entry.tiers).filter(t => Number(entry.tiers[t]) > 0).map(Number);
  return tiers.length ? Math.max(...tiers) : 0;
}

function localDateKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function saveState() {
  localStorage.setItem('camoforge_save', JSON.stringify(state));
}

// ---------- UI Helpers ----------
function showToast(msg, duration = 2500) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), duration);
}

function updateHeader() {
  document.getElementById('credits-display').textContent = state.credits.toLocaleString('de-DE');
  document.getElementById('level-display').textContent = state.level;

  const needed = xpForLevel(state.level);
  const pct = Math.min(100, (state.xp / needed) * 100);
  document.getElementById('xp-bar').style.width = pct + '%';
  document.getElementById('xp-current').textContent = state.xp;
  document.getElementById('xp-needed').textContent = needed;

  // Profile page
  document.getElementById('profile-level').textContent = state.level;
  document.getElementById('profile-credits').textContent = state.credits.toLocaleString('de-DE');
  document.getElementById('profile-xp').textContent = state.xp;
  document.getElementById('profile-opens').textContent = state.opens;
  document.getElementById('profile-fusions').textContent = state.fusions;

  let total = 0;
  let unique = 0;
  for (const id in state.collection) {
    const count = getTierCount(state.collection[id]);
    total += count;
    if (count > 0) unique++;
  }
  document.getElementById('profile-total').textContent = total;
  document.getElementById('profile-unique').textContent = unique;

  // Recent finds
  const recentEl = document.getElementById('recent-finds');
  if (state.recentFinds.length === 0) {
    recentEl.innerHTML = '<p class="empty">Noch keine Funde</p>';
  } else {
    recentEl.innerHTML = state.recentFinds.slice(0, 5).map(f => {
      const fig = FIGURES.find(x => x.id === f.id);
      const img = fig && fig.image
        ? `<img src="${fig.image}" alt="">`
        : `<div class="placeholder-img" style="width:36px;height:36px;border-radius:6px;background:#1a1a24;display:flex;align-items:center;justify-content:center;font-size:0.8rem;">?</div>`;
      return `<div class="recent-item">${img}<span>${fig ? fig.name : f.id} <small>(${RARITIES[f.rarity]?.name || f.rarity})</small></span></div>`;
    }).join('');
  }

  // Daily / Bonus buttons
  const today = localDateKey();
  const dailyBtn = document.getElementById('daily-btn');
  if (dailyBtn) {
    if (state.dailyClaimed === today) {
      dailyBtn.disabled = true;
      dailyBtn.textContent = 'Bereits abgeholt';
    } else {
      dailyBtn.disabled = false;
      dailyBtn.textContent = 'Abholen';
    }
  }
  const bonusBtn = document.getElementById('bonus-btn');
  if (bonusBtn) {
    if (state.bonusClaimed) {
      bonusBtn.disabled = true;
      bonusBtn.textContent = 'Bereits abgeholt';
    } else {
      bonusBtn.disabled = false;
      bonusBtn.textContent = 'Abholen';
    }
  }
}

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const page = document.getElementById('page-' + pageId);
  if (page) page.classList.add('active');
  const btn = document.querySelector(`.nav-btn[data-page="${pageId}"]`);
  if (btn) btn.classList.add('active');

  if (pageId === 'crates') renderCrates();
  if (pageId === 'collection') renderCollection();
  if (pageId === 'fusion') renderFusion();
  updateHeader();
}

// ---------- Crates ----------
function renderCrates() {
  const grid = document.getElementById('crates-grid');
  grid.innerHTML = CRATES.map(c => {
    const locked = state.level < c.unlockLevel;
    return `
      <div class="crate-card ${locked ? 'locked' : ''}" onclick="${locked ? '' : `openCrate('${c.id}')`}">
        <div class="crate-icon ${c.iconClass}">${c.name.charAt(0)}</div>
        <div class="crate-name">${c.name}</div>
        <div class="crate-rarity">${c.rarityLabel}</div>
        <div class="crate-price">${c.price.toLocaleString('de-DE')} ⬡</div>
        ${locked ? `<div class="crate-lock">Level ${c.unlockLevel}</div>` : ''}
      </div>
    `;
  }).join('');
}

function rollRarity(rates) {
  const roll = Math.random() * 100;
  let cum = 0;
  for (const [rarity, chance] of Object.entries(rates)) {
    cum += chance;
    if (roll < cum) return rarity;
  }
  return 'common';
}

function getFiguresOfRarity(rarity) {
  return FIGURES.filter(f => f.rarity === rarity);
}

function openCrate(crateId) {
  const crate = CRATES.find(c => c.id === crateId);
  if (!crate) return;
  if (state.level < crate.unlockLevel) {
    showToast('Noch gesperrt – Level ' + crate.unlockLevel + ' benötigt');
    return;
  }
  if (state.credits < crate.price) {
    showToast('Nicht genug Credits');
    return;
  }

  state.credits -= crate.price;
  state.opens += 1;

  // Roll rarity then figure
  const rarity = rollRarity(crate.rates);
  const pool = getFiguresOfRarity(rarity);
  const figure = pool[Math.floor(Math.random() * pool.length)];

  // Add to collection
  if (!state.collection[figure.id]) {
    state.collection[figure.id] = { tiers: {} };
  }
  const tiers = state.collection[figure.id].tiers;
  tiers[1] = (tiers[1] || 0) + 1;

  // XP
  const xpGain = {
    common: 8, uncommon: 18, rare: 40, epic: 90, legendary: 180, rainbow: 350, mythic: 600
  }[rarity] || 10;
  addXP(xpGain);

  // Recent
  state.recentFinds.unshift({ id: figure.id, rarity, ts: Date.now() });
  if (state.recentFinds.length > 10) state.recentFinds.pop();

  saveState();
  updateHeader();

  // Animation
  showOpenAnimation(crate, figure);
}

function showOpenAnimation(crate, figure) {
  const modal = document.getElementById('open-modal');
  const box = document.getElementById('crate-box');
  const result = document.getElementById('result-area');
  const figEl = document.getElementById('result-figure');
  const nameEl = document.getElementById('result-name');
  const rarityEl = document.getElementById('result-rarity');
  const statsEl = document.getElementById('result-stats');

  result.classList.add('hidden');
  box.className = 'crate-box';
  box.style.background = '';
  box.textContent = crate.name.charAt(0);
  box.classList.add(crate.iconClass);

  // Apply icon color via class already on parent styles
  modal.classList.remove('hidden');

  setTimeout(() => {
    // Reveal
    result.classList.remove('hidden');
    if (figure.image) {
      figEl.innerHTML = `<img src="${figure.image}" alt="${figure.name}">`;
      figEl.className = 'result-figure';
    } else {
      figEl.innerHTML = figure.name.charAt(0);
      figEl.className = 'result-figure placeholder';
    }
    nameEl.textContent = figure.name;
    rarityEl.textContent = RARITIES[figure.rarity].name;
    rarityEl.className = 'rarity-badge ' + figure.rarity;
    const stars = getHighestTier(state.collection[figure.id]) || 1;
    statsEl.textContent = `Stärke ${figure.power * stars} · Wert ${figure.value * stars} · ★${stars}`;
  }, 900);
}

function closeOpenModal() {
  document.getElementById('open-modal').classList.add('hidden');
}

// ---------- Collection ----------
let currentFilter = 'all';

function renderCollection() {
  const grid = document.getElementById('collection-grid');
  const filter = currentFilter;

  const items = FIGURES.map(fig => {
    const owned = state.collection[fig.id];
    const count = getTierCount(owned);
    const has = count > 0;
    if (filter === 'owned' && !has) return '';
    if (filter === 'missing' && has) return '';

    const stars = has ? getHighestTier(owned) : 0;
    const rarity = RARITIES[fig.rarity];
    const imgHtml = fig.image
      ? `<img class="figure-img" src="${fig.image}" alt="${fig.name}">`
      : `<div class="figure-img placeholder">${fig.name.charAt(0)}</div>`;

    return `
      <div class="figure-card ${has ? 'owned' : 'missing'}">
        ${has && count > 1 ? `<div class="figure-count">×${count}</div>` : ''}
        ${imgHtml}
        <div class="figure-info">
          <div class="figure-name">${has ? fig.name : '???'}</div>
          <div class="figure-rarity" style="color: var(--${fig.rarity})">${rarity.name}</div>
          ${has ? `<div class="figure-stars">${'★'.repeat(stars)}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  grid.innerHTML = items || '<p class="empty">Keine Figuren in dieser Ansicht</p>';
}

// Filter buttons
document.addEventListener('click', e => {
  if (e.target.classList.contains('filter-btn')) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentFilter = e.target.dataset.filter;
    renderCollection();
  }
});

// ---------- Fusion ----------
function renderFusion() {
  const list = document.getElementById('fusion-list');
  const candidates = [];

  for (const id in state.collection) {
    const entry = state.collection[id];
    for (let tier = 1; tier < 5; tier++) {
      const count = Number(entry.tiers?.[tier] || 0);
      if (count >= 3) {
        const fig = FIGURES.find(f => f.id === id);
        if (fig) candidates.push({ fig, tier, count });
      }
    }
  }

  if (candidates.length === 0) {
    list.innerHTML = '<p class="empty">Keine fusionierbaren Figuren (3 gleiche Figuren auf derselben Sternstufe erforderlich).</p>';
    return;
  }

  list.innerHTML = candidates.map(({ fig, tier, count }) => {
    const img = fig.image
      ? `<img src="${fig.image}" alt="">`
      : `<div class="placeholder-img">${fig.name.charAt(0)}</div>`;
    return `
      <div class="fusion-item">
        ${img}
        <div class="fusion-info">
          <h4>${fig.name}</h4>
          <p>${count}× ★${tier} → 1× ★${tier + 1}</p>
        </div>
        <button class="btn btn-primary fusion-btn" onclick="doFusion('${fig.id}', ${tier})">Fusionieren</button>
      </div>
    `;
  }).join('');
}

function doFusion(figureId, tier) {
  const entry = state.collection[figureId];
  const count = Number(entry?.tiers?.[tier] || 0);
  if (!entry || count < 3 || tier < 1 || tier >= 5) {
    showToast('Fusion nicht möglich');
    return;
  }

  // Three equal figures are consumed and one upgraded figure is created.
  entry.tiers[tier] = count - 3;
  entry.tiers[tier + 1] = (Number(entry.tiers[tier + 1]) || 0) + 1;

  state.fusions += 1;
  addXP(50 + (tier + 1) * 20);
  saveState();
  updateHeader();
  renderFusion();
  showToast(`Fusion erfolgreich! 1× ★${tier + 1} erhalten`);
}

// ---------- XP & Level ----------
function addXP(amount) {
  state.xp += amount;
  let needed = xpForLevel(state.level);
  while (state.xp >= needed) {
    state.xp -= needed;
    state.level += 1;
    showToast(`Level aufgestiegen! Level ${state.level}`);
    needed = xpForLevel(state.level);
  }
}

// ---------- Shop ----------
function claimDaily() {
  const today = localDateKey();
  if (state.dailyClaimed === today) {
    showToast('Heute schon abgeholt');
    return;
  }
  state.credits += 200;
  state.dailyClaimed = today;
  saveState();
  updateHeader();
  showToast('+200 Credits erhalten!');
}

function claimBonus() {
  if (state.bonusClaimed) {
    showToast('Bereits abgeholt');
    return;
  }
  state.credits += 500;
  state.bonusClaimed = true;
  saveState();
  updateHeader();
  showToast('+500 Credits erhalten!');
}

// ---------- Reset ----------
function resetGame() {
  if (confirm('Wirklich den gesamten Spielstand löschen?')) {
    state = defaultState();
    saveState();
    updateHeader();
    showPage('dashboard');
    showToast('Spielstand zurückgesetzt');
  }
}

// ---------- Init ----------
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.page));
});

// Initial render
updateHeader();
renderCrates();
showPage('dashboard');
