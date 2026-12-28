(() => {
  'use strict';

  const STORAGE_KEY = 'moneylens_v1';
  const LEGACY_STORAGE_KEY = 'pocketledger_v1';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 29; // r = 29 in SVG

  const CURRENCIES = {
    INR: { symbol: '₹', locale: 'en-IN', decimals: 0, quick: [50, 100, 500, 1000], budgetQuick: [15000, 30000, 50000, 75000] },
    USD: { symbol: '$', locale: 'en-US', decimals: 2, quick: [5, 10, 25, 100], budgetQuick: [1000, 2000, 3500, 5000] },
    EUR: { symbol: '€', locale: 'de-DE', decimals: 2, quick: [5, 10, 25, 100], budgetQuick: [1000, 2000, 3000, 4500] },
    GBP: { symbol: '£', locale: 'en-GB', decimals: 2, quick: [5, 10, 25, 100], budgetQuick: [1000, 1800, 2500, 4000] },
    AED: { symbol: 'AED ', locale: 'en-AE', decimals: 0, quick: [20, 50, 100, 250], budgetQuick: [3000, 6000, 10000, 15000] },
    SGD: { symbol: 'S$', locale: 'en-SG', decimals: 2, quick: [5, 15, 30, 100], budgetQuick: [1500, 2500, 4000, 6000] },
    AUD: { symbol: 'A$', locale: 'en-AU', decimals: 2, quick: [10, 20, 50, 100], budgetQuick: [1500, 3000, 4500, 6000] },
    JPY: { symbol: '¥', locale: 'ja-JP', decimals: 0, quick: [500, 1000, 3000, 10000], budgetQuick: [100000, 150000, 250000, 350000] },
  };

  const CATEGORIES = {
    expense: [
      { id: 'food', label: 'Food', short: 'Food', color: '#C84B31', bg: 'rgba(200,75,49,0.12)', icon: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>' },
      { id: 'groceries', label: 'Groceries', short: 'Grocery', color: '#1F7A5C', bg: 'rgba(31,122,92,0.12)', icon: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>' },
      { id: 'transport', label: 'Transport', short: 'Transit', color: '#2563EB', bg: 'rgba(37,99,235,0.12)', icon: '<path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M3 12h18"/>' },
      { id: 'shopping', label: 'Shopping', short: 'Shop', color: '#B45309', bg: 'rgba(180,83,9,0.12)', icon: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
      { id: 'bills', label: 'Bills & Rent', short: 'Bills', color: '#475569', bg: 'rgba(71,85,105,0.13)', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>' },
      { id: 'health', label: 'Health', short: 'Health', color: '#BE123C', bg: 'rgba(190,18,60,0.12)', icon: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' },
      { id: 'entertainment', label: 'Fun', short: 'Fun', color: '#0F766E', bg: 'rgba(15,118,110,0.12)', icon: '<rect x="2" y="7" width="20" height="15" rx="2"/><polyline points="17 2 12 7 7 2"/>' },
      { id: 'travel', label: 'Travel', short: 'Travel', color: '#0369A1', bg: 'rgba(3,105,161,0.12)', icon: '<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.7l-.3.7 5.3 3.4-2.8 2.8-2.3-.4-.6.6 2.1 1.7 1.7 2.1.6-.6-.4-2.3 2.8-2.8 3.4 5.3.7-.3c.5-.2.8-.6.7-1.1z"/>' },
      { id: 'subscriptions', label: 'Subs', short: 'Subs', color: '#4F46E5', bg: 'rgba(79,70,229,0.11)', icon: '<path d="M21 12a9 9 0 1 1-9-9"/><polyline points="21 3 21 9 15 9"/>' },
      { id: 'other', label: 'Other', short: 'Other', color: '#64748B', bg: 'rgba(100,116,139,0.12)', icon: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>' },
    ],
    income: [
      { id: 'salary', label: 'Salary', short: 'Salary', color: '#0D6B4F', bg: 'rgba(13,107,79,0.13)', icon: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>' },
      { id: 'freelance', label: 'Freelance', short: 'Work', color: '#0F766E', bg: 'rgba(15,118,110,0.12)', icon: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>' },
      { id: 'investment', label: 'Returns', short: 'Invest', color: '#0369A1', bg: 'rgba(3,105,161,0.12)', icon: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>' },
      { id: 'refund', label: 'Refund', short: 'Refund', color: '#B45309', bg: 'rgba(180,83,9,0.12)', icon: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>' },
      { id: 'gift', label: 'Gift', short: 'Gift', color: '#BE123C', bg: 'rgba(190,18,60,0.12)', icon: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/>' },
    ],
  };

  const TAB_TITLES = {
    home: 'Overview',
    activity: 'Activity',
    budgets: 'Budgets',
    split: 'Split Bills',
    settings: 'More',
  };

  const DEFAULT_STATE = {
    transactions: [],
    budgets: { overall: 0, categories: {} },
    splits: [],
    settings: { currency: 'INR', theme: 'system', hideInstallBanner: false },
  };

  let state = loadState();
  let activeTab = 'home';
  const now = new Date();
  let currentYear = now.getFullYear();
  let currentMonth = now.getMonth(); // 0-indexed

  // UI transient state
  let activityTypeFilter = 'all';
  let activityCategoryFilter = null;
  let activitySearch = '';
  let selectedDonutCat = null;

  let editingTxId = null;
  let txFormType = 'expense';
  let txFormCategory = 'food';

  let editingBudgetKey = 'overall';

  // Split draft state
  let splitDraft = {
    title: '',
    total: '',
    tipPct: '',
    mode: 'equal',
    people: [
      { id: uid(), name: 'You', custom: '' },
      { id: uid(), name: 'Friend', custom: '' },
    ],
    payerId: '',
  };
  splitDraft.payerId = splitDraft.people[0].id;

  let toastTimer = null;
  let lastDeletedTx = null;

  // ---------- Helpers ----------

  function uid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        budgets: {
          overall: Number(parsed.budgets?.overall) || 0,
          categories: parsed.budgets?.categories && typeof parsed.budgets.categories === 'object' ? parsed.budgets.categories : {},
        },
        splits: Array.isArray(parsed.splits) ? parsed.splits : [],
        settings: {
          currency: CURRENCIES[parsed.settings?.currency] ? parsed.settings.currency : 'INR',
          theme: ['system', 'light', 'dark'].includes(parsed.settings?.theme) ? parsed.settings.theme : 'system',
          hideInstallBanner: Boolean(parsed.settings?.hideInstallBanner),
        },
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Storage is full on this device');
    }
  }

  function getCurrency() {
    return CURRENCIES[state.settings.currency] || CURRENCIES.INR;
  }

  function formatMoney(amount, opts = {}) {
    const cur = getCurrency();
    const abs = Math.abs(Number(amount) || 0);
    const hasCents = cur.decimals > 0 && Math.round(abs * 100) % 100 !== 0;
    const formatted = abs.toLocaleString(cur.locale, {
      minimumFractionDigits: opts.forceDecimals ? cur.decimals : hasCents ? cur.decimals : 0,
      maximumFractionDigits: opts.compact ? 0 : cur.decimals,
    });
    const sign = opts.signed ? (amount < 0 ? '-' : amount > 0 ? '+' : '') : (amount < 0 ? '-' : '');
    return `${sign}${cur.symbol}${formatted}`;
  }

  function getCategory(type, id) {
    const list = CATEGORIES[type] || CATEGORIES.expense;
    return list.find((c) => c.id === id) || list[list.length - 1];
  }

  function categorySvg(cat, size = 18) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${cat.icon}</svg>`;
  }

  function toISODate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function monthKey(year, month) {
    return `${year}-${String(month + 1).padStart(2, '0')}`;
  }

  function formatMonthLabel(year, month) {
    return new Date(year, month, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function formatDateHeading(isoDate) {
    const todayStr = toISODate(new Date());
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    const yestStr = toISODate(yDate);
    if (isoDate === todayStr) return 'Today';
    if (isoDate === yestStr) return 'Yesterday';
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function formatShortDate(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function getMonthTransactions() {
    const prefix = monthKey(currentYear, currentMonth);
    return state.transactions
      .filter((t) => typeof t.date === 'string' && t.date.startsWith(prefix))
      .sort((a, b) => (b.date.localeCompare(a.date)) || (b.createdAt || 0) - (a.createdAt || 0));
  }

  function getDaysRemainingInMonth() {
    const today = new Date();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    if (currentYear === today.getFullYear() && currentMonth === today.getMonth()) {
      return Math.max(1, daysInMonth - today.getDate() + 1);
    }
    if (currentYear > today.getFullYear() || (currentYear === today.getFullYear() && currentMonth > today.getMonth())) {
      return daysInMonth;
    }
    return 0;
  }

  function applyTheme() {
    const pref = state.settings.theme;
    const isDark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }

  function showToast(message, actionLabel = null, actionFn = null) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-message');
    const btnEl = document.getElementById('toast-action');
    msgEl.textContent = message;
    if (actionLabel && actionFn) {
      btnEl.textContent = actionLabel;
      btnEl.classList.remove('hidden');
      btnEl.onclick = () => {
        hideToast();
        actionFn();
      };
    } else {
      btnEl.classList.add('hidden');
      btnEl.onclick = null;
    }
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, actionLabel ? 4200 : 2400);
  }

  function hideToast() {
    document.getElementById('toast').classList.add('hidden');
  }

  // ---------- Navigation & Sheets ----------

  function switchTab(tab) {
    if (!TAB_TITLES[tab]) tab = 'home';
    activeTab = tab;
    document.querySelectorAll('.view').forEach((el) => el.classList.toggle('active', el.id === `view-${tab}`));
    document.querySelectorAll('.tab-item').forEach((el) => el.classList.toggle('active', el.dataset.tab === tab));
    document.getElementById('page-title').textContent = TAB_TITLES[tab];

    const fab = document.getElementById('fab-add');
    fab.classList.toggle('hidden', tab === 'split' || tab === 'settings');

    if (history.replaceState) {
      history.replaceState(null, '', `#${tab}`);
    }
    document.getElementById('main-content').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  function openSheet(sheetId) {
    document.getElementById('sheet-backdrop').classList.remove('hidden');
    document.querySelectorAll('.sheet').forEach((s) => s.classList.toggle('hidden', s.id !== sheetId));
    document.body.style.overflow = 'hidden';
  }

  function closeSheets() {
    document.getElementById('sheet-backdrop').classList.add('hidden');
    document.querySelectorAll('.sheet').forEach((s) => s.classList.add('hidden'));
    document.body.style.overflow = '';
  }

  // ---------- Rendering ----------

  function render() {
    document.getElementById('month-label').textContent = formatMonthLabel(currentYear, currentMonth);
    if (activeTab === 'home') renderHome();
    if (activeTab === 'activity') renderActivity();
    if (activeTab === 'budgets') renderBudgets();
    if (activeTab === 'split') renderSplit();
    if (activeTab === 'settings') renderSettings();
  }

  function renderHome() {
    const txs = getMonthTransactions();
    const spent = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const net = income - spent;
    const budget = state.budgets.overall || 0;
    const daysLeft = getDaysRemainingInMonth();

    // Install banner check (show on non-standalone browsers unless dismissed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    document.getElementById('install-banner').classList.toggle('hidden', isStandalone || state.settings.hideInstallBanner);

    document.getElementById('hero-spent').textContent = formatMoney(spent);
    document.getElementById('hero-income').textContent = formatMoney(income, { compact: true });
    const netEl = document.getElementById('hero-net');
    netEl.textContent = formatMoney(net, { signed: true, compact: true });

    // Budget Ring & Daily Safe-to-Spend
    const ring = document.getElementById('hero-ring-progress');
    ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    const ringPctEl = document.getElementById('hero-ring-pct');
    const dailyEl = document.getElementById('hero-daily');
    const budgetLabelEl = document.getElementById('hero-budget-label');
    const budgetTextEl = document.getElementById('hero-budget-text');

    ring.classList.remove('warn', 'over');

    if (budget > 0) {
      const ratio = spent / budget;
      const pct = Math.round(ratio * 100);
      const offset = RING_CIRCUMFERENCE * (1 - Math.min(1, ratio));
      ring.style.strokeDashoffset = `${offset}`;
      ringPctEl.textContent = `${pct}%`;
      if (ratio >= 1) ring.classList.add('over');
      else if (ratio >= 0.8) ring.classList.add('warn');

      const remaining = budget - spent;
      if (daysLeft > 0) {
        budgetLabelEl.textContent = 'Safe / Day';
        dailyEl.textContent = remaining >= 0 ? formatMoney(remaining / daysLeft, { compact: true }) : 'Over';
      } else {
        budgetLabelEl.textContent = 'Budget';
        dailyEl.textContent = formatMoney(remaining, { signed: true, compact: true });
      }
      budgetTextEl.textContent = remaining >= 0
        ? `${formatMoney(remaining)} left of ${formatMoney(budget)} budget`
        : `${formatMoney(Math.abs(remaining))} over your ${formatMoney(budget)} budget`;
    } else if (income > 0) {
      const ratio = spent / income;
      const pct = Math.round(ratio * 100);
      ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - Math.min(1, ratio))}`;
      ringPctEl.textContent = `${pct}%`;
      if (ratio >= 1) ring.classList.add('over');
      else if (ratio >= 0.85) ring.classList.add('warn');

      budgetLabelEl.textContent = 'Saved';
      dailyEl.textContent = income > 0 ? `${Math.max(0, Math.round(((income - spent) / income) * 100))}%` : '—';
      budgetTextEl.textContent = 'Set a monthly budget to unlock daily allowance';
    } else {
      ring.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
      ringPctEl.textContent = '—';
      budgetLabelEl.textContent = 'Safe / Day';
      dailyEl.textContent = '—';
      budgetTextEl.textContent = 'Set a monthly budget to see your daily allowance';
    }

    const empty = txs.length === 0;
    document.getElementById('home-empty').classList.toggle('hidden', !empty);
    document.getElementById('home-breakdown-card').classList.toggle('hidden', spent === 0);
    document.getElementById('home-recent-card').classList.toggle('hidden', empty);

    if (spent > 0) {
      renderDonut(txs.filter((t) => t.type === 'expense'), spent);
    }

    const recentList = document.getElementById('recent-list');
    recentList.innerHTML = txs.slice(0, 5).map(txRowHtml).join('');
    attachTxRowListeners(recentList);
  }

  function renderDonut(expenses, total) {
    const totalsByCat = {};
    for (const tx of expenses) {
      totalsByCat[tx.category] = (totalsByCat[tx.category] || 0) + tx.amount;
    }
    const items = Object.entries(totalsByCat)
      .map(([id, value]) => ({ cat: getCategory('expense', id), value }))
      .sort((a, b) => b.value - a.value);

    const svg = document.getElementById('donut-svg');
    const r = 64;
    const cx = 90;
    const cy = 90;
    const circ = 2 * Math.PI * r;
    const gap = items.length > 1 ? 4 : 0;

    let offset = 0;
    svg.innerHTML = items.map((item) => {
      const segLen = Math.max(2, (item.value / total) * circ - gap);
      const isDim = selectedDonutCat && selectedDonutCat !== item.cat.id;
      const html = `<circle class="donut-segment" data-cat-id="${escapeHtml(item.cat.id)}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.cat.color}" stroke-width="${selectedDonutCat === item.cat.id ? 26 : 22}" stroke-dasharray="${segLen} ${circ}" stroke-dashoffset="${-offset}" style="opacity:${isDim ? 0.3 : 1}" />`;
      offset += (item.value / total) * circ;
      return html;
    }).join('');

    const activeItem = selectedDonutCat ? items.find((i) => i.cat.id === selectedDonutCat) : null;
    if (!activeItem) selectedDonutCat = null;
    document.getElementById('donut-center-label').textContent = activeItem ? activeItem.cat.label : 'Total';
    document.getElementById('donut-center-value').textContent = formatMoney(activeItem ? activeItem.value : total, { compact: true });

    const legend = document.getElementById('donut-legend');
    legend.innerHTML = items.slice(0, 5).map((item) => {
      const pct = Math.round((item.value / total) * 100);
      return `
        <li class="legend-item" data-cat-id="${escapeHtml(item.cat.id)}">
          <div class="legend-left">
            <span class="legend-dot" style="background:${item.cat.color}"></span>
            <span class="legend-name">${escapeHtml(item.cat.label)}</span>
          </div>
          <span class="legend-pct tabular">${pct}%</span>
        </li>
      `;
    }).join('');

    svg.querySelectorAll('.donut-segment').forEach((seg) => {
      seg.addEventListener('click', () => {
        const id = seg.dataset.catId;
        selectedDonutCat = selectedDonutCat === id ? null : id;
        renderDonut(expenses, total);
      });
    });

    legend.querySelectorAll('.legend-item').forEach((li) => {
      li.addEventListener('click', () => {
        activityTypeFilter = 'expense';
        activityCategoryFilter = li.dataset.catId;
        switchTab('activity');
      });
    });
  }

  function txRowHtml(tx) {
    const cat = getCategory(tx.type, tx.category);
    const title = tx.note?.trim() ? tx.note.trim() : cat.label;
    const metaParts = [cat.label];
    if (tx.method) metaParts.push(tx.method);
    if (activeTab === 'home') metaParts.push(formatShortDate(tx.date));
    return `
      <li class="tx-row" data-tx-id="${escapeHtml(tx.id)}" role="button" tabindex="0">
        <div class="tx-icon" style="background:${cat.bg};color:${cat.color}">
          ${categorySvg(cat, 19)}
        </div>
        <div class="tx-info">
          <span class="tx-title">${escapeHtml(title)}</span>
          <span class="tx-meta">${escapeHtml(metaParts.join(' · '))}</span>
        </div>
        <span class="tx-amount tabular ${tx.type}">
          ${tx.type === 'income' ? '+' : '-'}${formatMoney(tx.amount)}
        </span>
      </li>
    `;
  }

  function attachTxRowListeners(container) {
    container.querySelectorAll('.tx-row').forEach((row) => {
      const open = () => openTxModal(row.dataset.txId);
      row.addEventListener('click', open);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderActivity() {
    let txs = getMonthTransactions();
    const q = activitySearch.trim().toLowerCase();

    if (activityTypeFilter === 'expense' || activityTypeFilter === 'income') {
      txs = txs.filter((t) => t.type === activityTypeFilter);
    }
    if (activityCategoryFilter) {
      txs = txs.filter((t) => t.category === activityCategoryFilter);
    }
    if (q) {
      txs = txs.filter((t) => {
        const cat = getCategory(t.type, t.category);
        return (
          (t.note || '').toLowerCase().includes(q) ||
          cat.label.toLowerCase().includes(q) ||
          (t.method || '').toLowerCase().includes(q) ||
          String(t.amount).includes(q)
        );
      });
    }

    // Update filter pills
    document.querySelectorAll('.filter-chip[data-type-filter]').forEach((btn) => {
      if (btn.dataset.typeFilter === 'clear-cat') return;
      btn.classList.toggle('active', btn.dataset.typeFilter === activityTypeFilter);
    });
    const catPill = document.getElementById('category-filter-pill');
    if (activityCategoryFilter) {
      const cat = getCategory('expense', activityCategoryFilter);
      catPill.textContent = `${cat.label} ×`;
      catPill.classList.remove('hidden');
      catPill.classList.add('active');
    } else {
      catPill.classList.add('hidden');
    }

    document.getElementById('activity-search-clear').classList.toggle('hidden', !activitySearch);

    const totalOut = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const totalIn = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    document.getElementById('act-sum-out').textContent = formatMoney(totalOut, { compact: true });
    document.getElementById('act-sum-in').textContent = formatMoney(totalIn, { compact: true });
    document.getElementById('act-sum-count').textContent = String(txs.length);

    const groupsEl = document.getElementById('activity-groups');
    const emptyEl = document.getElementById('activity-empty');

    if (txs.length === 0) {
      groupsEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    const grouped = new Map();
    for (const tx of txs) {
      if (!grouped.has(tx.date)) grouped.set(tx.date, []);
      grouped.get(tx.date).push(tx);
    }

    groupsEl.innerHTML = Array.from(grouped.entries()).map(([date, list]) => {
      const dayNet = list.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
      return `
        <div class="card tx-group-card">
          <div class="tx-group-header">
            <span class="tx-group-date">${escapeHtml(formatDateHeading(date))}</span>
            <span class="tx-group-total tabular">${formatMoney(dayNet, { signed: true })}</span>
          </div>
          <ul class="tx-list">${list.map(txRowHtml).join('')}</ul>
        </div>
      `;
    }).join('');
    attachTxRowListeners(groupsEl);
  }

  function renderBudgets() {
    const expenses = getMonthTransactions().filter((t) => t.type === 'expense');
    const totalSpent = expenses.reduce((s, t) => s + t.amount, 0);
    const overall = state.budgets.overall || 0;

    document.getElementById('budget-master-total').textContent = overall > 0 ? formatMoney(overall) : 'Not set';
    document.getElementById('edit-overall-budget-btn').textContent = overall > 0 ? 'Edit cap' : 'Set cap';
    document.getElementById('budget-master-spent').textContent = `${formatMoney(totalSpent)} spent`;

    const bar = document.getElementById('budget-master-bar');
    const pacing = document.getElementById('budget-master-pacing');
    bar.classList.remove('warn', 'over');
    pacing.classList.remove('warn', 'over');

    if (overall > 0) {
      const ratio = totalSpent / overall;
      bar.style.width = `${Math.min(100, ratio * 100)}%`;

      const today = new Date();
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
      const elapsedRatio = (currentYear === today.getFullYear() && currentMonth === today.getMonth())
        ? today.getDate() / daysInMonth
        : 1;

      if (ratio >= 1) {
        bar.classList.add('over');
        pacing.classList.add('over');
        pacing.textContent = `${formatMoney(totalSpent - overall)} over`;
      } else if (ratio >= 0.8 || ratio > elapsedRatio + 0.15) {
        bar.classList.add('warn');
        pacing.classList.add('warn');
        pacing.textContent = ratio >= 0.8 ? `${Math.round(ratio * 100)}% used` : 'Spending fast';
      } else {
        pacing.textContent = 'On track';
      }
    } else {
      bar.style.width = '0%';
      pacing.textContent = 'Tap Set cap';
    }

    const spentByCat = {};
    for (const tx of expenses) {
      spentByCat[tx.category] = (spentByCat[tx.category] || 0) + tx.amount;
    }

    const listEl = document.getElementById('budget-list');
    listEl.innerHTML = CATEGORIES.expense.map((cat) => {
      const limit = Number(state.budgets.categories[cat.id]) || 0;
      const spent = spentByCat[cat.id] || 0;
      const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
      const barClass = limit > 0 ? (spent > limit ? 'over' : spent / limit >= 0.8 ? 'warn' : '') : '';
      const subText = limit > 0
        ? (spent > limit ? `${formatMoney(spent - limit)} over limit` : `${formatMoney(limit - spent)} left`)
        : 'No limit set';

      return `
        <button class="budget-row" type="button" data-budget-key="${escapeHtml(cat.id)}">
          <div class="budget-row-top">
            <div class="budget-cat-left">
              <div class="budget-cat-icon" style="background:${cat.bg};color:${cat.color}">
                ${categorySvg(cat, 17)}
              </div>
              <div>
                <div class="budget-cat-name">${escapeHtml(cat.label)}</div>
                <div class="budget-cat-sub">${escapeHtml(subText)}</div>
              </div>
            </div>
            <div class="budget-cat-amounts tabular">
              ${formatMoney(spent)}
              <span>${limit > 0 ? `of ${formatMoney(limit)}` : 'Tap to set'}</span>
            </div>
          </div>
          ${limit > 0 ? `<div class="progress-track"><div class="progress-fill ${barClass}" style="width:${pct}%"></div></div>` : ''}
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.budget-row').forEach((btn) => {
      btn.addEventListener('click', () => openBudgetModal(btn.dataset.budgetKey));
    });
  }

  // ---------- Split Bills ----------

  function computeSplit() {
    const base = Math.max(0, Number(splitDraft.total) || 0);
    const tipPct = Math.max(0, Number(splitDraft.tipPct) || 0);
    const grandTotal = base * (1 + tipPct / 100);
    const people = splitDraft.people;
    const shares = {};

    let warning = '';
    if (splitDraft.mode === 'equal') {
      const each = people.length > 0 ? grandTotal / people.length : 0;
      people.forEach((p) => { shares[p.id] = each; });
    } else {
      let sum = 0;
      people.forEach((p) => {
        const val = Math.max(0, Number(p.custom) || 0);
        shares[p.id] = val;
        sum += val;
      });
      const diff = grandTotal - sum;
      if (grandTotal > 0 && Math.abs(diff) > 0.5) {
        warning = diff > 0
          ? `${formatMoney(diff)} unassigned`
          : `${formatMoney(Math.abs(diff))} over the bill total`;
      }
    }

    const payerId = people.some((p) => p.id === splitDraft.payerId) ? splitDraft.payerId : people[0]?.id;
    const payer = people.find((p) => p.id === payerId);
    const settlements = [];
    if (payer && grandTotal > 0) {
      for (const p of people) {
        if (p.id === payer.id) continue;
        const owe = shares[p.id] || 0;
        if (owe >= 0.5) {
          settlements.push({ from: p.name, to: payer.name, amount: owe });
        }
      }
    }

    return { grandTotal, shares, payer, settlements, warning };
  }

  function renderSplit() {
    document.getElementById('split-title').value = splitDraft.title;
    if (document.activeElement !== document.getElementById('split-total')) {
      document.getElementById('split-total').value = splitDraft.total;
    }
    if (document.activeElement !== document.getElementById('split-tip')) {
      document.getElementById('split-tip').value = splitDraft.tipPct;
    }

    document.querySelectorAll('.seg-btn[data-split-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.splitMode === splitDraft.mode);
    });

    const { grandTotal, shares, settlements, warning } = computeSplit();
    document.getElementById('split-total-with-tip').textContent = `Total: ${formatMoney(grandTotal)}`;

    const peopleList = document.getElementById('split-people-list');
    peopleList.innerHTML = splitDraft.people.map((p) => `
      <div class="person-row" data-person-id="${escapeHtml(p.id)}">
        <span class="person-name">${escapeHtml(p.name)}</span>
        ${splitDraft.mode === 'equal'
          ? `<span class="person-share tabular">${formatMoney(shares[p.id] || 0)}</span>`
          : `<input type="number" inputmode="decimal" min="0" step="any" class="person-custom-input tabular" data-custom-id="${escapeHtml(p.id)}" value="${escapeHtml(p.custom)}" placeholder="0" aria-label="Share for ${escapeHtml(p.name)}" />`
        }
        ${splitDraft.people.length > 2 ? `<button type="button" class="icon-btn-xs" data-remove-person="${escapeHtml(p.id)}" aria-label="Remove ${escapeHtml(p.name)}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>` : ''}
      </div>
    `).join('');

    peopleList.querySelectorAll('[data-remove-person]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.removePerson;
        splitDraft.people = splitDraft.people.filter((p) => p.id !== id);
        if (splitDraft.payerId === id) splitDraft.payerId = splitDraft.people[0].id;
        renderSplit();
      });
    });

    peopleList.querySelectorAll('[data-custom-id]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const person = splitDraft.people.find((p) => p.id === inp.dataset.customId);
        if (person) {
          person.custom = inp.value;
          updateSplitSummaryOnly();
        }
      });
    });

    const payerSelect = document.getElementById('split-payer');
    payerSelect.innerHTML = splitDraft.people
      .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === splitDraft.payerId ? 'selected' : ''}>${escapeHtml(p.name)}</option>`)
      .join('');

    updateSplitSummaryOnly(grandTotal, settlements, warning);

    // Saved splits
    const section = document.getElementById('saved-splits-section');
    const historyEl = document.getElementById('saved-splits-list');
    if (state.splits.length === 0) {
      section.classList.add('hidden');
      return;
    }
    section.classList.remove('hidden');
    historyEl.innerHTML = state.splits.map((s) => `
      <div class="card split-history-card">
        <div class="split-history-top">
          <div>
            <div class="split-history-title">${escapeHtml(s.title)}</div>
            <div class="split-history-meta">${escapeHtml(s.date)} · ${s.count} people · Paid by ${escapeHtml(s.payer)}</div>
          </div>
          <span class="split-history-total tabular">${formatMoney(s.total)}</span>
        </div>
        <div class="split-history-actions">
          <button type="button" class="status-pill ${s.settled ? 'settled' : ''}" data-toggle-split="${escapeHtml(s.id)}">${s.settled ? 'Settled' : 'Mark settled'}</button>
          <button type="button" class="text-btn danger" data-delete-split="${escapeHtml(s.id)}" style="font-size:0.8rem">Delete</button>
        </div>
      </div>
    `).join('');

    historyEl.querySelectorAll('[data-toggle-split]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sp = state.splits.find((x) => x.id === btn.dataset.toggleSplit);
        if (sp) {
          sp.settled = !sp.settled;
          saveState();
          renderSplit();
        }
      });
    });

    historyEl.querySelectorAll('[data-delete-split]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.splits = state.splits.filter((x) => x.id !== btn.dataset.deleteSplit);
        saveState();
        renderSplit();
        showToast('Split deleted');
      });
    });
  }

  function updateSplitSummaryOnly() {
    const { grandTotal, settlements, warning } = computeSplit();
    document.getElementById('split-total-with-tip').textContent = `Total: ${formatMoney(grandTotal)}`;
    const box = document.getElementById('split-result-box');
    if (grandTotal <= 0) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');

    document.getElementById('split-settlements').innerHTML = settlements.length > 0
      ? settlements.map((s) => `<li><span>${escapeHtml(s.from)} pays ${escapeHtml(s.to)}</span><strong class="tabular">${formatMoney(s.amount)}</strong></li>`).join('')
      : '<li><span>No payments needed</span></li>';

    const warnEl = document.getElementById('split-warning');
    warnEl.textContent = warning;
    warnEl.classList.toggle('hidden', !warning);
  }

  // ---------- Settings ----------

  function renderSettings() {
    document.getElementById('setting-currency').value = state.settings.currency;
    document.getElementById('setting-theme').value = state.settings.theme;
    const count = state.transactions.length;
    document.getElementById('storage-stats').textContent =
      `${count} ${count === 1 ? 'entry' : 'entries'} · ${state.splits.length} saved ${state.splits.length === 1 ? 'split' : 'splits'} on this device`;
  }

  // ---------- Add / Edit Transaction Modal ----------

  function openTxModal(txId = null, prefill = null) {
    editingTxId = txId;
    const existing = txId ? state.transactions.find((t) => t.id === txId) : null;

    document.getElementById('tx-sheet-title').textContent = existing ? 'Edit Entry' : 'Add Entry';
    document.getElementById('tx-delete-btn').classList.toggle('hidden', !existing);
    document.getElementById('tx-header-spacer').classList.toggle('hidden', Boolean(existing));

    txFormType = existing ? existing.type : (prefill?.type || 'expense');
    txFormCategory = existing ? existing.category : (prefill?.category || CATEGORIES[txFormType][0].id);

    document.getElementById('tx-amount').value = existing ? existing.amount : (prefill?.amount || '');
    document.getElementById('tx-date').value = existing ? existing.date : (prefill?.date || toISODate(new Date()));
    document.getElementById('tx-method').value = existing ? (existing.method || 'UPI') : 'UPI';
    document.getElementById('tx-note').value = existing ? (existing.note || '') : (prefill?.note || '');
    document.getElementById('tx-currency-symbol').textContent = getCurrency().symbol.trim();

    renderTxModalControls();
    openSheet('tx-sheet');
    if (!existing) {
      setTimeout(() => document.getElementById('tx-amount').focus(), 200);
    }
  }

  function renderTxModalControls() {
    document.querySelectorAll('.seg-btn[data-tx-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.txType === txFormType);
    });
    document.getElementById('tx-submit-btn').textContent = editingTxId
      ? 'Update Entry'
      : txFormType === 'income' ? 'Save Income' : 'Save Expense';

    const cur = getCurrency();
    const qa = document.getElementById('quick-amounts');
    qa.innerHTML = cur.quick.map((v) => `<button type="button" class="quick-amt-btn tabular" data-add-amt="${v}">+${v}</button>`).join('');
    qa.querySelectorAll('.quick-amt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('tx-amount');
        const next = (Number(inp.value) || 0) + Number(btn.dataset.addAmt);
        inp.value = String(next);
      });
    });

    const cats = CATEGORIES[txFormType];
    if (!cats.some((c) => c.id === txFormCategory)) txFormCategory = cats[0].id;
    const grid = document.getElementById('tx-category-grid');
    grid.innerHTML = cats.map((cat) => `
      <button type="button" class="cat-tile ${cat.id === txFormCategory ? 'active' : ''}" data-cat-pick="${escapeHtml(cat.id)}">
        <div class="cat-tile-icon" style="background:${cat.bg};color:${cat.color}">
          ${categorySvg(cat, 16)}
        </div>
        <span class="cat-tile-label">${escapeHtml(cat.short)}</span>
      </button>
    `).join('');

    grid.querySelectorAll('.cat-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        txFormCategory = tile.dataset.catPick;
        renderTxModalControls();
      });
    });
  }

  function handleTxSubmit(e) {
    e.preventDefault();
    const amount = Number(document.getElementById('tx-amount').value);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('Enter an amount greater than 0');
      document.getElementById('tx-amount').focus();
      return;
    }
    const date = document.getElementById('tx-date').value || toISODate(new Date());
    const method = document.getElementById('tx-method').value;
    const note = document.getElementById('tx-note').value.trim();

    if (editingTxId) {
      const idx = state.transactions.findIndex((t) => t.id === editingTxId);
      if (idx !== -1) {
        state.transactions[idx] = { ...state.transactions[idx], type: txFormType, amount, category: txFormCategory, date, method, note };
      }
      showToast('Entry updated');
    } else {
      state.transactions.push({
        id: uid(),
        type: txFormType,
        amount,
        category: txFormCategory,
        date,
        method,
        note,
        createdAt: Date.now(),
      });
      showToast(txFormType === 'income' ? 'Income logged' : 'Expense logged');
    }

    // Jump view to that transaction's month so user immediately sees it
    const [y, m] = date.split('-').map(Number);
    if (y && m) {
      currentYear = y;
      currentMonth = m - 1;
    }

    saveState();
    closeSheets();
    render();
  }

  function handleTxDelete() {
    if (!editingTxId) return;
    const idx = state.transactions.findIndex((t) => t.id === editingTxId);
    if (idx === -1) return;
    lastDeletedTx = state.transactions[idx];
    state.transactions.splice(idx, 1);
    saveState();
    closeSheets();
    render();
    showToast('Entry deleted', 'Undo', () => {
      if (lastDeletedTx) {
        state.transactions.push(lastDeletedTx);
        lastDeletedTx = null;
        saveState();
        render();
      }
    });
  }

  // ---------- Budget Modal ----------

  function openBudgetModal(key) {
    editingBudgetKey = key;
    const isOverall = key === 'overall';
    const cat = isOverall ? null : getCategory('expense', key);
    const currentVal = isOverall ? (state.budgets.overall || 0) : (Number(state.budgets.categories[key]) || 0);

    document.getElementById('budget-sheet-title').textContent = isOverall ? 'Monthly Budget' : cat.label;
    document.getElementById('budget-sheet-sub').textContent = isOverall
      ? 'Total amount you plan to spend per month'
      : `Monthly limit for ${cat.label}`;
    document.getElementById('budget-amount').value = currentVal > 0 ? currentVal : '';
    document.getElementById('budget-currency-symbol').textContent = getCurrency().symbol.trim();
    document.getElementById('budget-remove-btn').classList.toggle('hidden', currentVal <= 0);
    document.getElementById('budget-header-spacer').classList.toggle('hidden', currentVal > 0);

    const cur = getCurrency();
    const qa = document.getElementById('budget-quick-amounts');
    const presets = isOverall ? cur.budgetQuick : cur.budgetQuick.map((n) => Math.round(n * 0.2));
    qa.innerHTML = presets.map((v) => `<button type="button" class="quick-amt-btn tabular" data-set-budget="${v}">${formatMoney(v, { compact: true })}</button>`).join('');
    qa.querySelectorAll('[data-set-budget]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('budget-amount').value = btn.dataset.setBudget;
      });
    });

    openSheet('budget-sheet');
    setTimeout(() => document.getElementById('budget-amount').focus(), 200);
  }

  function handleBudgetSubmit(e) {
    e.preventDefault();
    const val = Math.max(0, Number(document.getElementById('budget-amount').value) || 0);
    if (editingBudgetKey === 'overall') {
      state.budgets.overall = val;
    } else if (val > 0) {
      state.budgets.categories[editingBudgetKey] = val;
    } else {
      delete state.budgets.categories[editingBudgetKey];
    }
    saveState();
    closeSheets();
    render();
    showToast(val > 0 ? 'Budget saved' : 'Budget cleared');
  }

  // ---------- Sample Data, Export, Backup ----------

  function loadSampleData() {
    const scale = state.settings.currency === 'INR' ? 1 : state.settings.currency === 'JPY' ? 1.8 : 0.015;
    const round = (n) => scale === 1 ? n : Math.max(1, Math.round(n * scale));
    const y = currentYear;
    const m = currentMonth;
    const d = (day) => toISODate(new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate())));
    const t = Date.now();

    state.transactions = [
      { id: uid(), type: 'income', amount: round(85000), category: 'salary', date: d(1), method: 'Bank', note: 'Monthly salary', createdAt: t - 9000 },
      { id: uid(), type: 'expense', amount: round(22000), category: 'bills', date: d(2), method: 'Bank', note: 'Apartment rent', createdAt: t - 8000 },
      { id: uid(), type: 'expense', amount: round(3250), category: 'groceries', date: d(5), method: 'UPI', note: 'Weekly groceries', createdAt: t - 7000 },
      { id: uid(), type: 'expense', amount: round(890), category: 'food', date: d(7), method: 'UPI', note: 'Coffee & sourdough toast', createdAt: t - 6000 },
      { id: uid(), type: 'expense', amount: round(1450), category: 'transport', date: d(9), method: 'UPI', note: 'Metro pass & cab', createdAt: t - 5000 },
      { id: uid(), type: 'expense', amount: round(649), category: 'subscriptions', date: d(11), method: 'Card', note: 'Streaming & cloud', createdAt: t - 4000 },
      { id: uid(), type: 'expense', amount: round(2800), category: 'shopping', date: d(14), method: 'Card', note: 'Running socks & shirt', createdAt: t - 3000 },
      { id: uid(), type: 'expense', amount: round(1650), category: 'health', date: d(17), method: 'Card', note: 'Pharmacy & vitamins', createdAt: t - 2000 },
      { id: uid(), type: 'expense', amount: round(1820), category: 'food', date: d(Math.min(new Date().getDate(), 24)), method: 'UPI', note: 'Dinner with friends', createdAt: t - 1000 },
    ];
    state.budgets = {
      overall: round(50000),
      categories: {
        food: round(8000),
        groceries: round(9000),
        transport: round(4000),
        shopping: round(6000),
        bills: round(24000),
      },
    };
    saveState();
    render();
    showToast('Sample month loaded');
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCSV() {
    if (state.transactions.length === 0) {
      showToast('No entries to export yet');
      return;
    }
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['Date', 'Type', 'Category', 'Amount', 'Currency', 'Payment', 'Note'].join(',')];
    for (const tx of [...state.transactions].sort((a, b) => b.date.localeCompare(a.date))) {
      const cat = getCategory(tx.type, tx.category);
      rows.push([
        tx.date,
        tx.type,
        esc(cat.label),
        tx.amount,
        state.settings.currency,
        esc(tx.method || ''),
        esc(tx.note || ''),
      ].join(','));
    }
    downloadFile(rows.join('\n'), `moneylens-${toISODate(new Date())}.csv`, 'text/csv;charset=utf-8');
    showToast('CSV downloaded');
  }

  function exportJSON() {
    downloadFile(JSON.stringify(state, null, 2), `moneylens-backup-${toISODate(new Date())}.json`, 'application/json');
    showToast('Backup saved');
  }

  function handleRestoreFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.transactions)) throw new Error('Invalid');
        state = {
          transactions: parsed.transactions,
          budgets: parsed.budgets || { overall: 0, categories: {} },
          splits: Array.isArray(parsed.splits) ? parsed.splits : [],
          settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        };
        saveState();
        applyTheme();
        render();
        showToast('Backup restored');
      } catch {
        showToast('Could not read that backup file');
      }
    };
    reader.readAsText(file);
  }

  // ---------- Event Wiring ----------

  function bindEvents() {
    // Tabs
    document.querySelectorAll('.tab-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Month switcher
    document.getElementById('month-prev').addEventListener('click', () => {
      currentMonth -= 1;
      if (currentMonth < 0) { currentMonth = 11; currentYear -= 1; }
      selectedDonutCat = null;
      render();
    });
    document.getElementById('month-next').addEventListener('click', () => {
      currentMonth += 1;
      if (currentMonth > 11) { currentMonth = 0; currentYear += 1; }
      selectedDonutCat = null;
      render();
    });
    document.getElementById('month-label').addEventListener('click', () => {
      const today = new Date();
      currentYear = today.getFullYear();
      currentMonth = today.getMonth();
      selectedDonutCat = null;
      render();
    });

    // Home actions
    document.getElementById('fab-add').addEventListener('click', () => openTxModal());
    document.getElementById('empty-add-btn').addEventListener('click', () => openTxModal());
    document.getElementById('empty-sample-btn').addEventListener('click', loadSampleData);
    document.getElementById('home-see-all').addEventListener('click', () => switchTab('activity'));
    document.getElementById('home-see-budgets').addEventListener('click', () => switchTab('budgets'));
    document.getElementById('hero-budget-cta').addEventListener('click', () => switchTab('budgets'));

    // Install banner & guide
    document.getElementById('install-show-guide').addEventListener('click', () => openSheet('install-sheet'));
    document.getElementById('setting-install-guide').addEventListener('click', () => openSheet('install-sheet'));
    document.getElementById('install-close-btn').addEventListener('click', closeSheets);
    document.getElementById('install-dismiss').addEventListener('click', () => {
      state.settings.hideInstallBanner = true;
      saveState();
      document.getElementById('install-banner').classList.add('hidden');
    });

    // Backdrop & Escape
    document.getElementById('sheet-backdrop').addEventListener('click', closeSheets);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSheets();
    });

    // Activity search & filters
    document.getElementById('activity-search').addEventListener('input', (e) => {
      activitySearch = e.target.value;
      renderActivity();
    });
    document.getElementById('activity-search-clear').addEventListener('click', () => {
      activitySearch = '';
      document.getElementById('activity-search').value = '';
      renderActivity();
    });
    document.querySelectorAll('.filter-chip[data-type-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.typeFilter;
        if (val === 'clear-cat') {
          activityCategoryFilter = null;
        } else {
          activityTypeFilter = val;
        }
        renderActivity();
      });
    });
    document.getElementById('activity-reset-filters').addEventListener('click', () => {
      activityTypeFilter = 'all';
      activityCategoryFilter = null;
      activitySearch = '';
      document.getElementById('activity-search').value = '';
      renderActivity();
    });

    // Budget modal
    document.getElementById('edit-overall-budget-btn').addEventListener('click', () => openBudgetModal('overall'));
    document.getElementById('budget-cancel-btn').addEventListener('click', closeSheets);
    document.getElementById('budget-form').addEventListener('submit', handleBudgetSubmit);
    document.getElementById('budget-remove-btn').addEventListener('click', () => {
      if (editingBudgetKey === 'overall') state.budgets.overall = 0;
      else delete state.budgets.categories[editingBudgetKey];
      saveState();
      closeSheets();
      render();
      showToast('Budget cleared');
    });

    // Transaction modal
    document.getElementById('tx-cancel-btn').addEventListener('click', closeSheets);
    document.getElementById('tx-delete-btn').addEventListener('click', handleTxDelete);
    document.getElementById('tx-form').addEventListener('submit', handleTxSubmit);
    document.querySelectorAll('.seg-btn[data-tx-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        txFormType = btn.dataset.txType;
        txFormCategory = CATEGORIES[txFormType][0].id;
        renderTxModalControls();
      });
    });
    document.querySelectorAll('[data-date-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = new Date();
        if (btn.dataset.datePreset === 'yesterday') d.setDate(d.getDate() - 1);
        document.getElementById('tx-date').value = toISODate(d);
      });
    });

    // Split bill inputs
    document.getElementById('split-title').addEventListener('input', (e) => {
      splitDraft.title = e.target.value;
    });
    document.getElementById('split-total').addEventListener('input', (e) => {
      splitDraft.total = e.target.value;
      updateSplitSummaryOnly();
      if (splitDraft.mode === 'equal') {
        const { shares } = computeSplit();
        document.querySelectorAll('.person-row').forEach((row) => {
          const shareEl = row.querySelector('.person-share');
          if (shareEl) shareEl.textContent = formatMoney(shares[row.dataset.personId] || 0);
        });
      }
    });
    document.getElementById('split-tip').addEventListener('input', (e) => {
      splitDraft.tipPct = e.target.value;
      updateSplitSummaryOnly();
      if (splitDraft.mode === 'equal') {
        const { shares } = computeSplit();
        document.querySelectorAll('.person-row').forEach((row) => {
          const shareEl = row.querySelector('.person-share');
          if (shareEl) shareEl.textContent = formatMoney(shares[row.dataset.personId] || 0);
        });
      }
    });
    document.querySelectorAll('.seg-btn[data-split-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        splitDraft.mode = btn.dataset.splitMode;
        renderSplit();
      });
    });
    const addPerson = () => {
      const inp = document.getElementById('split-new-person');
      const name = inp.value.trim();
      if (!name) return;
      splitDraft.people.push({ id: uid(), name, custom: '' });
      inp.value = '';
      renderSplit();
    };
    document.getElementById('split-add-person-btn').addEventListener('click', addPerson);
    document.getElementById('split-new-person').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); addPerson(); }
    });
    document.getElementById('split-payer').addEventListener('change', (e) => {
      splitDraft.payerId = e.target.value;
      updateSplitSummaryOnly();
    });
    document.getElementById('split-reset-btn').addEventListener('click', () => {
      splitDraft = {
        title: '',
        total: '',
        tipPct: '',
        mode: 'equal',
        people: [
          { id: uid(), name: 'You', custom: '' },
          { id: uid(), name: 'Friend', custom: '' },
        ],
        payerId: '',
      };
      splitDraft.payerId = splitDraft.people[0].id;
      renderSplit();
    });
    document.getElementById('split-copy-btn').addEventListener('click', async () => {
      const { grandTotal, settlements } = computeSplit();
      const title = splitDraft.title.trim() || 'Shared Bill';
      const lines = [`${title} — Total ${formatMoney(grandTotal)}`];
      settlements.forEach((s) => lines.push(`• ${s.from} pays ${s.to}: ${formatMoney(s.amount)}`));
      const text = lines.join('\n');
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copied summary');
      } catch {
        showToast('Could not copy automatically');
      }
    });
    document.getElementById('split-save-btn').addEventListener('click', () => {
      const { grandTotal, payer } = computeSplit();
      if (grandTotal <= 0) return;
      state.splits.unshift({
        id: uid(),
        title: splitDraft.title.trim() || 'Shared Bill',
        total: grandTotal,
        payer: payer ? payer.name : 'You',
        count: splitDraft.people.length,
        date: formatShortDate(toISODate(new Date())),
        settled: false,
      });
      saveState();
      renderSplit();
      showToast('Split saved');
    });
    document.getElementById('split-log-share-btn').addEventListener('click', () => {
      const { shares } = computeSplit();
      const you = splitDraft.people[0];
      const myShare = you ? Math.round((shares[you.id] || 0) * 100) / 100 : 0;
      if (myShare <= 0) return;
      openTxModal(null, {
        type: 'expense',
        amount: myShare,
        category: 'food',
        note: splitDraft.title.trim() ? `${splitDraft.title.trim()} (my share)` : 'Shared bill share',
      });
    });

    // Settings
    document.getElementById('setting-currency').addEventListener('change', (e) => {
      state.settings.currency = e.target.value;
      saveState();
      render();
      showToast(`Currency set to ${e.target.value}`);
    });
    document.getElementById('setting-theme').addEventListener('change', (e) => {
      state.settings.theme = e.target.value;
      saveState();
      applyTheme();
    });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (state.settings.theme === 'system') applyTheme();
    });
    document.getElementById('export-csv-btn').addEventListener('click', exportCSV);
    document.getElementById('backup-json-btn').addEventListener('click', exportJSON);
    document.getElementById('restore-json-btn').addEventListener('click', () => {
      document.getElementById('restore-file-input').click();
    });
    document.getElementById('restore-file-input').addEventListener('change', (e) => {
      handleRestoreFile(e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('load-sample-btn').addEventListener('click', () => {
      loadSampleData();
      switchTab('home');
    });
    document.getElementById('clear-all-btn').addEventListener('click', () => {
      if (!confirm('Clear all transactions, budgets, and saved splits from this device? This cannot be undone.')) return;
      state.transactions = [];
      state.budgets = { overall: 0, categories: {} };
      state.splits = [];
      saveState();
      render();
      showToast('All data cleared');
    });
  }

  // ---------- Init ----------

  function init() {
    applyTheme();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    const hashTab = window.location.hash.replace('#', '');
    switchTab(TAB_TITLES[hashTab] ? hashTab : 'home');

    if (params.get('action') === 'add') {
      setTimeout(() => openTxModal(), 150);
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
  }

  init();
})();
