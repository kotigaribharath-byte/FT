const state = {
  user: null,
  countries: [],
  categories: [],
  transactions: [],
  type: 'expense',
  page: 'dashboard',
};

// Screens, Navigation & Auth elements
const authScreenEl = document.getElementById('auth-screen');
const appScreenEl = document.getElementById('app-screen');
const navLinks = document.querySelectorAll('.nav-link');
const pageSections = {
  dashboard: document.getElementById('page-dashboard'),
  transactions: document.getElementById('page-transactions'),
  analytics: document.getElementById('page-analytics'),
  settings: document.getElementById('page-settings'),
};
const authTabs = document.querySelectorAll('.auth-tab');
const loginFormEl = document.getElementById('login-form');
const registerFormEl = document.getElementById('register-form');
const guestFormEl = document.getElementById('guest-form');
const loginErrorEl = document.getElementById('login-error');
const registerErrorEl = document.getElementById('register-error');
const guestErrorEl = document.getElementById('guest-error');

const regCountryEl = document.getElementById('reg-country');
const guestCountryEl = document.getElementById('guest-country');

// Header & Profile controls
const userNameEl = document.getElementById('user-name');
const userBadgeEl = document.getElementById('user-badge');
const profileCountryEl = document.getElementById('profile-country');
const profileRoleEl = document.getElementById('profile-role');
const themeToggleEl = document.getElementById('theme-toggle');
const logoutBtnEl = document.getElementById('logout-btn');

// Summary & Tracker elements
const totalBalanceEl = document.getElementById('total-balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const savingsPillEl = document.getElementById('savings-pill');
const heroRolePillEl = document.getElementById('hero-role-pill');
const heroAddBtnEl = document.getElementById('hero-add-btn');
const heroExploreBtnEl = document.getElementById('hero-explore-btn');
const dashboardBentoEl = document.getElementById('dashboard-bento');
const quickAddCardEl = document.getElementById('quick-add-card');
const incomeInsightEl = document.getElementById('income-insight');
const expenseInsightEl = document.getElementById('expense-insight');
const recentListEl = document.getElementById('recent-list');
const viewAllTxBtnEl = document.getElementById('view-all-tx-btn');
const incomeCardLabelEl = document.getElementById('income-card-label');
const incomeToggleBtnEl = document.getElementById('income-toggle-btn');
const filterIncomeOptionEl = document.getElementById('filter-income-option');

const formEl = document.getElementById('transaction-form');
const typeButtons = document.querySelectorAll('.type-btn');
const amountLabelEl = document.getElementById('amount-label');
const amountInput = document.getElementById('amount');
const categorySelect = document.getElementById('category');
const dateInput = document.getElementById('date');
const descriptionInput = document.getElementById('description');
const formErrorEl = document.getElementById('form-error');

const filterSearchEl = document.getElementById('filter-search');
const filterTypeEl = document.getElementById('filter-type');
const filterCategoryEl = document.getElementById('filter-category');
const txCountEl = document.getElementById('tx-count');
const transactionListEl = document.getElementById('transaction-list');

const donutWrapEl = document.getElementById('donut-wrap');
const donutSvgEl = document.getElementById('donut-svg');
const donutCaptionEl = document.getElementById('donut-caption');
const donutTotalEl = document.getElementById('donut-total');
const donutLegendEl = document.getElementById('donut-legend');
const breakdownEl = document.getElementById('category-breakdown');
const toastEl = document.getElementById('toast');

let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggleEl.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('ft_theme', theme);
  scheduleWalletUpdate();
}

function getIncomeLabel() {
  return state.user?.role === 'student' ? 'Pocket Money' : 'Income';
}

function getActiveCountry() {
  return (
    state.user?.country || {
      code: 'IN',
      name: 'India',
      currency: 'INR',
      symbol: '₹',
      locale: 'en-IN',
      decimals: 2,
    }
  );
}

function formatMoney(minorUnits) {
  const country = getActiveCountry();
  const scale = 10 ** country.decimals;
  return new Intl.NumberFormat(country.locale, {
    style: 'currency',
    currency: country.currency,
    minimumFractionDigits: country.decimals,
    maximumFractionDigits: country.decimals,
  }).format(minorUnits / scale);
}

function formatDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

async function api(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

function populateCountrySelect(selectEl, defaultCode = 'IN') {
  selectEl.replaceChildren();
  for (const country of state.countries) {
    const opt = document.createElement('option');
    opt.value = country.code;
    opt.textContent = `${country.name} (${country.currency} ${country.symbol})`;
    selectEl.appendChild(opt);
  }
  selectEl.value = defaultCode;
}

function applyUserProfileToUI() {
  const country = getActiveCountry();
  const incomeLabel = getIncomeLabel();

  userNameEl.textContent = state.user.name;
  userBadgeEl.textContent = state.user.is_guest ? 'Guest' : `@${state.user.username}`;
  profileCountryEl.value = state.user.country_code;
  profileRoleEl.value = state.user.role;

  incomeCardLabelEl.textContent = `Total ${incomeLabel}`;
  incomeToggleBtnEl.textContent = incomeLabel;
  filterIncomeOptionEl.textContent = incomeLabel;
  heroRolePillEl.textContent =
    state.user.role === 'student' ? '🎓 Student · Pocket Money' : '💼 Employee · Income';

  amountLabelEl.textContent = `Amount (${country.symbol})`;
  amountInput.step = country.decimals === 0 ? '1' : '0.01';
  amountInput.min = country.decimals === 0 ? '1' : '0.01';
  amountInput.placeholder = country.decimals === 0 ? '0' : '0.00';
}

function renderFormCategories() {
  const matching = state.categories.filter((c) => c.type === state.type);
  categorySelect.replaceChildren();

  for (const cat of matching) {
    const opt = document.createElement('option');
    opt.value = String(cat.id);
    opt.textContent = cat.name;
    categorySelect.appendChild(opt);
  }
}

function renderFilterCategories() {
  const current = filterCategoryEl.value;
  const incomeLabel = getIncomeLabel();
  filterCategoryEl.replaceChildren();

  const allOpt = document.createElement('option');
  allOpt.value = '';
  allOpt.textContent = 'All Categories';
  filterCategoryEl.appendChild(allOpt);

  for (const cat of state.categories) {
    const opt = document.createElement('option');
    opt.value = String(cat.id);
    const typeText = cat.type === 'income' ? incomeLabel : 'Expense';
    opt.textContent = `${cat.name} (${typeText})`;
    filterCategoryEl.appendChild(opt);
  }

  filterCategoryEl.value = current;
}

function renderDonutChart(summary) {
  donutSvgEl.replaceChildren();
  donutLegendEl.replaceChildren();

  const items = summary.by_category;
  const totalFlowCents = summary.income_cents + summary.expense_cents;

  if (items.length === 0 || totalFlowCents <= 0) {
    donutWrapEl.hidden = true;
    donutLegendEl.hidden = true;
    return;
  }

  donutWrapEl.hidden = false;
  donutLegendEl.hidden = false;
  donutCaptionEl.textContent = 'Balance';
  donutTotalEl.textContent = formatMoney(summary.balance_cents);
  donutTotalEl.style.color =
    summary.balance_cents >= 0 ? 'var(--income)' : 'var(--expense)';

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const svgNS = 'http://www.w3.org/2000/svg';
  const incomeLabel = getIncomeLabel();
  let offset = 0;

  for (const item of items) {
    const fraction = item.total_cents / totalFlowCents;
    const segmentLength = fraction * circumference;
    const pct = Math.round(fraction * 100);
    const typeText = item.type === 'income' ? incomeLabel : 'Expense';

    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', '60');
    circle.setAttribute('cy', '60');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('fill', 'transparent');
    circle.setAttribute('stroke', item.color);
    circle.setAttribute('stroke-width', '14');
    circle.setAttribute('stroke-dasharray', `${segmentLength} ${circumference - segmentLength}`);
    circle.setAttribute('stroke-dashoffset', String(-offset));

    const title = document.createElementNS(svgNS, 'title');
    title.textContent = `${item.name} (${typeText}): ${formatMoney(item.total_cents)} (${pct}%)`;
    circle.appendChild(title);

    offset += segmentLength;
    donutSvgEl.appendChild(circle);
  }

  const legendEntries = [
    { label: incomeLabel, cents: summary.income_cents, color: 'var(--income)' },
    { label: 'Expenses', cents: summary.expense_cents, color: 'var(--expense)' },
  ];

  for (const entry of legendEntries) {
    const itemEl = document.createElement('span');
    itemEl.className = 'legend-item tabular';

    const dot = document.createElement('span');
    dot.className = 'legend-dot';
    dot.style.backgroundColor = entry.color;

    const text = document.createElement('span');
    text.textContent = `${entry.label}: ${formatMoney(entry.cents)}`;

    itemEl.append(dot, text);
    donutLegendEl.appendChild(itemEl);
  }
}

function renderSummary(summary) {
  const incomeLabel = getIncomeLabel();
  totalBalanceEl.textContent = formatMoney(summary.balance_cents);
  totalIncomeEl.textContent = formatMoney(summary.income_cents);
  totalExpenseEl.textContent = formatMoney(summary.expense_cents);

  if (summary.income_cents > 0) {
    const savedPct = Math.round(
      ((summary.income_cents - summary.expense_cents) / summary.income_cents) * 100
    );
    savingsPillEl.textContent = savedPct >= 0 ? `Saved ${savedPct}%` : `Over by ${Math.abs(savedPct)}%`;
  } else if (summary.expense_cents > 0) {
    savingsPillEl.textContent = `No ${incomeLabel.toLowerCase()} yet`;
  } else {
    savingsPillEl.textContent = 'Ready';
  }

  renderDonutChart(summary);

  const topIncome = summary.by_category.find((c) => c.type === 'income');
  const topExpense = summary.by_category.find((c) => c.type === 'expense');

  incomeInsightEl.textContent = topIncome
    ? `Top source: ${topIncome.name} (${formatMoney(topIncome.total_cents)})`
    : `No ${incomeLabel.toLowerCase()} logged yet`;

  expenseInsightEl.textContent = topExpense
    ? `Top spend: ${topExpense.name} (${formatMoney(topExpense.total_cents)})`
    : 'No expenses logged yet';

  breakdownEl.replaceChildren();

  if (summary.by_category.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No transactions yet.';
    breakdownEl.appendChild(empty);
    return;
  }

  for (const item of summary.by_category) {
    const typeTotal = item.type === 'income' ? summary.income_cents : summary.expense_cents;
    const pct = typeTotal > 0 ? Math.round((item.total_cents / typeTotal) * 100) : 0;
    const typeText = item.type === 'income' ? incomeLabel : 'Expense';

    const wrapper = document.createElement('div');
    wrapper.className = 'breakdown-item';

    const row = document.createElement('div');
    row.className = 'breakdown-row';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'breakdown-name';

    const dot = document.createElement('span');
    dot.className = 'legend-dot';
    dot.style.backgroundColor = item.color;

    const nameText = document.createElement('span');
    nameText.textContent = `${item.name} (${typeText})`;
    nameSpan.append(dot, nameText);

    const valueSpan = document.createElement('span');
    valueSpan.className = 'tabular';
    valueSpan.textContent = `${formatMoney(item.total_cents)} · ${pct}%`;

    const track = document.createElement('div');
    track.className = 'bar-track';

    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = `${pct}%`;
    fill.style.backgroundColor = item.color;

    row.append(nameSpan, valueSpan);
    track.appendChild(fill);
    wrapper.append(row, track);
    breakdownEl.appendChild(wrapper);
  }
}

function createTransactionRow(tx) {
  const li = document.createElement('li');
  li.className = 'tx-item';

  const info = document.createElement('div');
  info.className = 'tx-info';

  const badge = document.createElement('span');
  badge.className = 'category-badge';
  badge.style.backgroundColor = tx.category_color;
  badge.textContent = tx.category_name.charAt(0).toUpperCase();

  const textWrap = document.createElement('div');

  const title = document.createElement('div');
  title.className = 'tx-title';
  title.textContent = tx.description || tx.category_name;

  const meta = document.createElement('div');
  meta.className = 'tx-meta';
  meta.textContent = `${tx.category_name} · ${formatDate(tx.date)}`;

  textWrap.append(title, meta);
  info.append(badge, textWrap);

  const actions = document.createElement('div');
  actions.className = 'tx-actions';

  const amount = document.createElement('span');
  amount.className = `tx-amount tabular ${tx.type}`;
  const sign = tx.type === 'income' ? '+' : '-';
  amount.textContent = `${sign}${formatMoney(tx.amount_cents)}`;

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'btn-delete';
  delBtn.textContent = 'Delete';
  delBtn.addEventListener('click', () => handleDelete(tx.id));

  actions.append(amount, delBtn);
  li.append(info, actions);
  return li;
}

function renderRecentTransactions(transactions) {
  recentListEl.replaceChildren();
  const recent = transactions.slice(0, 5);

  if (recent.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'No transactions yet. Add your first one above!';
    recentListEl.appendChild(empty);
    return;
  }

  for (const tx of recent) {
    recentListEl.appendChild(createTransactionRow(tx));
  }
}

function renderFilteredTransactions() {
  const query = filterSearchEl.value.trim().toLowerCase();
  const visible = query
    ? state.transactions.filter(
        (tx) =>
          tx.description.toLowerCase().includes(query) ||
          tx.category_name.toLowerCase().includes(query)
      )
    : state.transactions;

  txCountEl.textContent = `${visible.length} ${visible.length === 1 ? 'item' : 'items'}`;
  transactionListEl.replaceChildren();

  if (visible.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent =
      state.transactions.length === 0
        ? 'No transactions yet. Add one from the Dashboard!'
        : 'No transactions match your search.';
    transactionListEl.appendChild(empty);
    return;
  }

  for (const tx of visible) {
    transactionListEl.appendChild(createTransactionRow(tx));
  }
}

async function refreshData() {
  const params = new URLSearchParams();
  if (filterTypeEl.value) params.set('type', filterTypeEl.value);
  if (filterCategoryEl.value) params.set('categoryId', filterCategoryEl.value);

  const query = params.toString() ? `?${params.toString()}` : '';
  const [summary, transactions] = await Promise.all([
    api('/api/summary'),
    api(`/api/transactions${query}`),
  ]);

  state.transactions = transactions;
  renderSummary(summary);
  renderRecentTransactions(transactions);
  renderFilteredTransactions();
}

async function withButtonLoading(form, busyText, fn) {
  const btn = form.querySelector('button[type="submit"]');
  const originalText = btn ? btn.textContent : '';
  if (btn) {
    btn.disabled = true;
    btn.textContent = busyText;
  }
  try {
    return await fn();
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  }
}

async function enterApp(user) {
  state.user = user;
  authScreenEl.hidden = true;
  appScreenEl.hidden = false;

  dateInput.value = new Date().toISOString().slice(0, 10);
  applyUserProfileToUI();

  const [categories, summary, transactions] = await Promise.all([
    api('/api/categories'),
    api('/api/summary'),
    api('/api/transactions'),
  ]);

  state.categories = categories;
  state.transactions = transactions;
  renderFormCategories();
  renderFilterCategories();
  renderSummary(summary);
  renderRecentTransactions(transactions);
  renderFilteredTransactions();
  switchPage('dashboard');
}

function showAuthScreen() {
  state.user = null;
  state.transactions = [];
  appScreenEl.hidden = true;
  authScreenEl.hidden = false;
}

// --- Role Selector Card Events ---

function resetRoleCards(formEl) {
  const group = formEl.querySelector('.role-cards');
  if (!group) return;
  const targetInput = document.getElementById(group.dataset.target);
  targetInput.value = 'student';
  for (const card of group.querySelectorAll('.role-card')) {
    card.classList.toggle('active', card.dataset.role === 'student');
  }
}

for (const group of document.querySelectorAll('.role-cards')) {
  const targetInput = document.getElementById(group.dataset.target);
  const cards = group.querySelectorAll('.role-card');
  for (const card of cards) {
    card.addEventListener('click', () => {
      targetInput.value = card.dataset.role;
      for (const c of cards) {
        c.classList.toggle('active', c === card);
      }
    });
  }
}

// --- Auth Tab & Form Events ---

for (const tab of authTabs) {
  tab.addEventListener('click', () => {
    const selected = tab.dataset.tab;
    for (const t of authTabs) {
      t.classList.toggle('active', t === tab);
    }
    loginFormEl.hidden = selected !== 'login';
    registerFormEl.hidden = selected !== 'register';
    guestFormEl.hidden = selected !== 'guest';
  });
}

loginFormEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginErrorEl.hidden = true;
  try {
    await withButtonLoading(loginFormEl, 'Logging in...', async () => {
      const { user } = await api('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: document.getElementById('login-username').value,
          password: document.getElementById('login-password').value,
        }),
      });
      loginFormEl.reset();
      await enterApp(user);
      showToast(`Welcome back, ${user.name}!`);
    });
  } catch (err) {
    loginErrorEl.textContent = err.message;
    loginErrorEl.hidden = false;
  }
});

registerFormEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  registerErrorEl.hidden = true;
  try {
    await withButtonLoading(registerFormEl, 'Creating account...', async () => {
      const { user } = await api('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('reg-name').value,
          username: document.getElementById('reg-username').value,
          password: document.getElementById('reg-password').value,
          country_code: regCountryEl.value,
          role: document.getElementById('reg-role').value,
        }),
      });
      registerFormEl.reset();
      resetRoleCards(registerFormEl);
      await enterApp(user);
      showToast('Account created!');
    });
  } catch (err) {
    registerErrorEl.textContent = err.message;
    registerErrorEl.hidden = false;
  }
});

guestFormEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  guestErrorEl.hidden = true;
  try {
    await withButtonLoading(guestFormEl, 'Starting...', async () => {
      const { user } = await api('/api/auth/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('guest-name').value || 'Guest',
          country_code: guestCountryEl.value,
          role: document.getElementById('guest-role').value,
        }),
      });
      guestFormEl.reset();
      resetRoleCards(guestFormEl);
      await enterApp(user);
      showToast('Started as guest');
    });
  } catch (err) {
    guestErrorEl.textContent = err.message;
    guestErrorEl.hidden = false;
  }
});

logoutBtnEl.addEventListener('click', async () => {
  await api('/api/auth/logout', { method: 'POST' });
  showAuthScreen();
  showToast('Signed out');
});

themeToggleEl.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
});

// --- Profile Switcher Events ---

async function handleProfileChange() {
  try {
    const { user } = await api('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        country_code: profileCountryEl.value,
        role: profileRoleEl.value,
      }),
    });
    state.user = user;
    applyUserProfileToUI();
    const [categories] = await Promise.all([api('/api/categories'), refreshData()]);
    state.categories = categories;
    renderFormCategories();
    renderFilterCategories();
    showToast(`Updated to ${user.country.name} (${user.country.currency}) · ${user.role}`);
  } catch (err) {
    showToast(err.message);
  }
}

profileCountryEl.addEventListener('change', handleProfileChange);
profileRoleEl.addEventListener('change', handleProfileChange);

// --- Transaction Form & Filter Events ---

for (const btn of typeButtons) {
  btn.addEventListener('click', () => {
    state.type = btn.dataset.type;
    for (const b of typeButtons) {
      b.classList.toggle('active', b === btn);
    }
    renderFormCategories();
  });
}

formEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  formErrorEl.hidden = true;

  const country = getActiveCountry();
  const scale = 10 ** country.decimals;
  const amountMinor = Math.round(Number(amountInput.value) * scale);

  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    formErrorEl.textContent = 'Please enter an amount greater than 0.';
    formErrorEl.hidden = false;
    return;
  }

  try {
    await withButtonLoading(formEl, 'Adding...', async () => {
      await api('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: state.type,
          amount_cents: amountMinor,
          category_id: Number(categorySelect.value),
          description: descriptionInput.value,
          date: dateInput.value,
        }),
      });

      amountInput.value = '';
      descriptionInput.value = '';
      await refreshData();
      showToast('Transaction added');
    });
  } catch (err) {
    formErrorEl.textContent = err.message;
    formErrorEl.hidden = false;
  }
});

async function handleDelete(id) {
  try {
    await api(`/api/transactions/${id}`, { method: 'DELETE' });
    await refreshData();
    showToast('Transaction deleted');
  } catch (err) {
    showToast(err.message);
  }
}

filterTypeEl.addEventListener('change', refreshData);
filterCategoryEl.addEventListener('change', refreshData);
filterSearchEl.addEventListener('input', renderFilteredTransactions);

// --- Page Navigation & Scroll-Linked Apple Wallet Animation ---

function switchPage(pageName) {
  state.page = pageName;
  for (const link of navLinks) {
    link.classList.toggle('active', link.dataset.page === pageName);
  }
  for (const [key, section] of Object.entries(pageSections)) {
    if (section) {
      section.hidden = key !== pageName;
    }
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  scheduleWalletUpdate();
}

for (const link of navLinks) {
  link.addEventListener('click', () => switchPage(link.dataset.page));
}

viewAllTxBtnEl.addEventListener('click', () => switchPage('transactions'));

heroAddBtnEl.addEventListener('click', () => {
  quickAddCardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => amountInput.focus(), 350);
});

heroExploreBtnEl.addEventListener('click', () => {
  dashboardBentoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

let walletRafId = null;

function updateWalletOnScroll() {
  walletRafId = null;
  if (state.page !== 'dashboard') return;

  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    360
  );
  const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  const scale = 1 + progress * 1.75;
  const fanPx = progress * 28;
  const isDark = document.documentElement.dataset.theme === 'dark';
  const baseOpacity = isDark ? 0.24 : 0.16;
  const opacity = Math.min(baseOpacity + progress * 0.12, 0.38);

  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--wallet-scale', scale.toFixed(3));
  rootStyle.setProperty('--wallet-fan', `${fanPx.toFixed(1)}px`);
  rootStyle.setProperty('--wallet-opacity', opacity.toFixed(3));
}

function scheduleWalletUpdate() {
  if (walletRafId !== null) return;
  walletRafId = requestAnimationFrame(updateWalletOnScroll);
}

window.addEventListener('scroll', scheduleWalletUpdate, { passive: true });
window.addEventListener('resize', scheduleWalletUpdate, { passive: true });

// Reveal Bento cards smoothly as they scroll into view
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      }
    }
  },
  { threshold: 0.12 }
);

for (const el of document.querySelectorAll('.reveal-on-scroll')) {
  revealObserver.observe(el);
}

// --- Initial Load ---

async function init() {
  const savedTheme = localStorage.getItem('ft_theme') || 'light';
  applyTheme(savedTheme);

  const [countries, me] = await Promise.all([api('/api/countries'), api('/api/auth/me')]);
  state.countries = countries;
  populateCountrySelect(regCountryEl, 'IN');
  populateCountrySelect(guestCountryEl, 'IN');
  populateCountrySelect(profileCountryEl, 'IN');

  if (me.user) {
    await enterApp(me.user);
  } else {
    showAuthScreen();
  }
}

init().catch((err) => {
  showAuthScreen();
  loginErrorEl.textContent = `Failed to load app: ${err.message}`;
  loginErrorEl.hidden = false;
});
