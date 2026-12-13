const state = {
  user: null,
  countries: [],
  categories: [],
  transactions: [],
  type: 'expense',
  page: 'dashboard',
  txSubpage: 'overview',
  loginMethod: 'password',
};

// Screens, Navigation & Auth elements
const authScreenEl = document.getElementById('auth-screen');
const appScreenEl = document.getElementById('app-screen');
const walletBackdropEl = document.getElementById('wallet-backdrop');
const navLinks = document.querySelectorAll('.nav-link');
const pageSections = {
  dashboard: document.getElementById('page-dashboard'),
  transactions: document.getElementById('page-transactions'),
  analytics: document.getElementById('page-analytics'),
  profile: document.getElementById('page-profile'),
};
const authTabs = document.querySelectorAll('.auth-tab');
const authThemeToggleEl = document.getElementById('auth-theme-toggle');
const methodButtons = document.querySelectorAll('.method-btn');
const loginFormEl = document.getElementById('login-form');
const loginIdentifierInput = document.getElementById('login-identifier');
const loginPasswordGroupEl = document.getElementById('login-password-group');
const loginPasswordInput = document.getElementById('login-password');
const loginOtpGroupEl = document.getElementById('login-otp-group');
const sendOtpBtnEl = document.getElementById('send-otp-btn');
const loginOtpInput = document.getElementById('login-otp');
const otpDemoBoxEl = document.getElementById('otp-demo-box');
const loginSubmitBtnEl = document.getElementById('login-submit-btn');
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
const navAvatarBtnEl = document.getElementById('nav-avatar-btn');
const navAvatarImgEl = document.getElementById('nav-avatar-img');
const navAvatarInitialsEl = document.getElementById('nav-avatar-initials');
const logoutBtnEl = document.getElementById('logout-btn');

// Profile Page elements
const profileAvatarImgEl = document.getElementById('profile-avatar-img');
const profileAvatarInitialsEl = document.getElementById('profile-avatar-initials');
const avatarInputEl = document.getElementById('avatar-input');
const avatarUploadBtnEl = document.getElementById('avatar-upload-btn');
const avatarRemoveBtnEl = document.getElementById('avatar-remove-btn');
const profileDisplayNameEl = document.getElementById('profile-display-name');
const profileDisplayHandleEl = document.getElementById('profile-display-handle');
const profileDisplayBioEl = document.getElementById('profile-display-bio');
const profileRoleBadgeEl = document.getElementById('profile-role-badge');
const profileCurrencyBadgeEl = document.getElementById('profile-currency-badge');
const profileTxBadgeEl = document.getElementById('profile-tx-badge');
const profileJoinedBadgeEl = document.getElementById('profile-joined-badge');
const profileFormEl = document.getElementById('profile-form');
const editNameInput = document.getElementById('edit-name');
const editAgeInput = document.getElementById('edit-age');
const editEmailInput = document.getElementById('edit-email');
const editPhoneInput = document.getElementById('edit-phone');
const editCountrySelect = document.getElementById('edit-country');
const editRoleSelect = document.getElementById('edit-role');
const editBioInput = document.getElementById('edit-bio');
const profileErrorEl = document.getElementById('profile-error');
const passwordCardEl = document.getElementById('password-card');
const passwordFormEl = document.getElementById('password-form');
const currentPasswordInput = document.getElementById('current-password');
const newPasswordInput = document.getElementById('new-password');
const confirmPasswordInput = document.getElementById('confirm-password');
const passwordErrorEl = document.getElementById('password-error');

// Dashboard App Info & Dynamic Spotlight elements
const navBrandBtnEl = document.getElementById('nav-brand-btn');
const quickPrefsBtnEl = document.getElementById('quick-prefs-btn');
const quickPrefsPopoverEl = document.getElementById('quick-prefs-popover');
const infoRolePillEl = document.getElementById('info-role-pill');
const infoUserBadgeEl = document.getElementById('info-user-badge');
const infoGreetingNameEl = document.getElementById('info-greeting-name');
const infoBalancePreviewEl = document.getElementById('info-balance-preview');
const infoCurrencyPillEl = document.getElementById('info-currency-pill');
const infoOpenTxBtnEl = document.getElementById('info-open-tx-btn');
const infoExploreBtnEl = document.getElementById('info-explore-btn');
const infoFeaturesEl = document.getElementById('info-features');
const infoCtaTxBtnEl = document.getElementById('info-cta-tx-btn');
const featureStageEl = document.getElementById('feature-stage');
const featureSlideBodyEl = document.getElementById('feature-slide-body');
const featureTagEl = document.getElementById('feature-tag');
const featureIconEl = document.getElementById('feature-icon');
const featureTitleEl = document.getElementById('feature-title');
const featureDescEl = document.getElementById('feature-desc');
const featurePrevEl = document.getElementById('feature-prev');
const featureNextEl = document.getElementById('feature-next');
const featureDotsEl = document.getElementById('feature-dots');

// Transactions Sub-Pages
const subpageTabs = document.querySelectorAll('.subpage-tab');
const txSubpages = {
  overview: document.getElementById('tx-subpage-overview'),
  history: document.getElementById('tx-subpage-history'),
};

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
const bookTransitionEl = document.getElementById('book-transition');
const bookWelcomeEl = document.getElementById('book-welcome');
const toastEl = document.getElementById('toast');

let toastTimer = null;
let bookTimer = null;

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function openBookIntoDashboard(user) {
  if (!bookTransitionEl) {
    await enterApp(user);
    return;
  }

  clearTimeout(bookTimer);
  bookWelcomeEl.textContent = `Welcome, ${user.name}`;
  bookTransitionEl.classList.remove('is-visible', 'is-opening');
  bookTransitionEl.hidden = false;
  void bookTransitionEl.offsetWidth;

  // Beat 1: Closed book cover with Wallet emblem appears cleanly
  appScreenEl.classList.add('book-waiting');
  bookTransitionEl.classList.add('is-visible');

  // Load Dashboard data behind the closed cover while letting the user see the cover
  await Promise.all([enterApp(user), waitMs(650)]);

  // Beat 2: Swing open cover + inner pages while Dashboard emerges from inside
  appScreenEl.classList.remove('book-waiting', 'book-reveal');
  void appScreenEl.offsetWidth;
  appScreenEl.classList.add('book-reveal');
  bookTransitionEl.classList.add('is-opening');

  bookTimer = setTimeout(() => {
    bookTransitionEl.hidden = true;
    bookTransitionEl.classList.remove('is-visible', 'is-opening');
    appScreenEl.classList.remove('book-waiting', 'book-reveal');
  }, 1380);
}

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
  const icon = theme === 'dark' ? '☀️' : '🌙';
  themeToggleEl.textContent = icon;
  authThemeToggleEl.textContent = icon;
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

function getInitials(name = 'User') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderAvatarElements() {
  const initials = getInitials(state.user.name);
  const avatarUrl = state.user.avatar_url;

  navAvatarInitialsEl.textContent = initials;
  profileAvatarInitialsEl.textContent = initials;

  if (avatarUrl) {
    navAvatarImgEl.src = avatarUrl;
    navAvatarImgEl.hidden = false;
    navAvatarInitialsEl.hidden = true;

    profileAvatarImgEl.src = avatarUrl;
    profileAvatarImgEl.hidden = false;
    profileAvatarInitialsEl.hidden = true;
    avatarRemoveBtnEl.hidden = false;
  } else {
    navAvatarImgEl.hidden = true;
    navAvatarInitialsEl.hidden = false;

    profileAvatarImgEl.hidden = true;
    profileAvatarInitialsEl.hidden = false;
    avatarRemoveBtnEl.hidden = true;
  }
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

  // Dashboard App Info hero sync
  infoGreetingNameEl.textContent = state.user.name;
  infoUserBadgeEl.textContent = state.user.is_guest ? 'Guest' : `@${state.user.username}`;
  infoRolePillEl.textContent =
    state.user.role === 'student' ? '🎓 Student Mode' : '💼 Employee Mode';
  infoCurrencyPillEl.textContent = `${country.name} · ${country.currency} (${country.symbol})`;

  amountLabelEl.textContent = `Amount (${country.symbol})`;
  amountInput.step = country.decimals === 0 ? '1' : '0.01';
  amountInput.min = country.decimals === 0 ? '1' : '0.01';
  amountInput.placeholder = country.decimals === 0 ? '0' : '0.00';

  // Profile page identity + form sync
  renderAvatarElements();
  profileDisplayNameEl.textContent = state.user.name;
  profileDisplayHandleEl.textContent = state.user.is_guest
    ? 'Guest Account'
    : `@${state.user.username}`;
  profileDisplayBioEl.textContent = state.user.bio || 'Add a short bio or occupation';
  profileRoleBadgeEl.textContent =
    state.user.role === 'student' ? '🎓 Student' : '💼 Employee';
  profileCurrencyBadgeEl.textContent = `${country.name} · ${country.currency} (${country.symbol})`;
  profileTxBadgeEl.textContent = String(state.transactions.length);

  if (state.user.created_at) {
    const joinedDate = new Date(state.user.created_at.replace(' ', 'T') + (state.user.created_at.includes('T') ? '' : 'Z'));
    profileJoinedBadgeEl.textContent = Number.isNaN(joinedDate.getTime())
      ? state.user.created_at.slice(0, 10)
      : joinedDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } else {
    profileJoinedBadgeEl.textContent = 'Today';
  }

  editNameInput.value = state.user.name || '';
  editAgeInput.value = state.user.age ?? '';
  editEmailInput.value = state.user.email || '';
  editPhoneInput.value = state.user.phone || '';
  editCountrySelect.value = state.user.country_code;
  editRoleSelect.value = state.user.role;
  editBioInput.value = state.user.bio || '';

  passwordCardEl.hidden = state.user.is_guest;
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
  infoBalancePreviewEl.textContent = formatMoney(summary.balance_cents);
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
  profileTxBadgeEl.textContent = String(transactions.length);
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
  profileTxBadgeEl.textContent = String(transactions.length);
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
  scheduleWalletUpdate();
}

function setLoginMethod(method) {
  state.loginMethod = method;
  for (const btn of methodButtons) {
    btn.classList.toggle('active', btn.dataset.method === method);
  }
  const isOtp = method === 'otp';
  loginPasswordGroupEl.hidden = isOtp;
  loginOtpGroupEl.hidden = !isOtp;
  loginPasswordInput.required = !isOtp;
  loginOtpInput.required = isOtp;
  loginSubmitBtnEl.textContent = isOtp ? 'Verify & Log In' : 'Log In';
  loginErrorEl.hidden = true;
}

for (const btn of methodButtons) {
  btn.addEventListener('click', () => setLoginMethod(btn.dataset.method));
}

let otpCooldownTimer = null;

function startOtpCooldown(seconds) {
  clearInterval(otpCooldownTimer);
  let remaining = seconds;
  sendOtpBtnEl.disabled = true;
  sendOtpBtnEl.textContent = `Resend (${remaining}s)`;

  otpCooldownTimer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(otpCooldownTimer);
      sendOtpBtnEl.disabled = false;
      sendOtpBtnEl.textContent = 'Send OTP';
      return;
    }
    sendOtpBtnEl.textContent = `Resend (${remaining}s)`;
  }, 1000);
}

sendOtpBtnEl.addEventListener('click', async () => {
  loginErrorEl.hidden = true;
  otpDemoBoxEl.hidden = true;

  const identifier = loginIdentifierInput.value.trim();
  if (!identifier) {
    loginErrorEl.textContent = 'Enter your email, username, or mobile number first.';
    loginErrorEl.hidden = false;
    loginIdentifierInput.focus();
    return;
  }

  sendOtpBtnEl.disabled = true;
  sendOtpBtnEl.textContent = 'Sending...';
  try {
    const res = await api('/api/auth/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier }),
    });
    otpDemoBoxEl.textContent = res.message;
    otpDemoBoxEl.hidden = false;
    loginOtpInput.focus();
    startOtpCooldown(res.cooldown_seconds || 30);
  } catch (err) {
    loginErrorEl.textContent = err.message;
    loginErrorEl.hidden = false;
    sendOtpBtnEl.disabled = false;
    sendOtpBtnEl.textContent = 'Send OTP';
  }
});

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
    const isOtp = state.loginMethod === 'otp';
    const busyText = isOtp ? 'Verifying OTP...' : 'Logging in...';
    await withButtonLoading(loginFormEl, busyText, async () => {
      const endpoint = isOtp ? '/api/auth/otp/verify' : '/api/auth/login';
      const payload = isOtp
        ? { identifier: loginIdentifierInput.value, otp: loginOtpInput.value }
        : { identifier: loginIdentifierInput.value, password: loginPasswordInput.value };

      const { user } = await api(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      loginFormEl.reset();
      otpDemoBoxEl.hidden = true;
      setLoginMethod('password');
      await openBookIntoDashboard(user);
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
          email: document.getElementById('reg-email').value,
          phone: document.getElementById('reg-phone').value,
          password: document.getElementById('reg-password').value,
          country_code: regCountryEl.value,
          role: document.getElementById('reg-role').value,
        }),
      });
      registerFormEl.reset();
      resetRoleCards(registerFormEl);
      await openBookIntoDashboard(user);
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
      await openBookIntoDashboard(user);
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

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

themeToggleEl.addEventListener('click', toggleTheme);
authThemeToggleEl.addEventListener('click', toggleTheme);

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
navAvatarBtnEl.addEventListener('click', () => switchPage('profile'));

// --- Profile Page: Photo Resize, Personal Details & Password ---

function resizeAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read that image file'));
    };
    img.src = objectUrl;
  });
}

avatarUploadBtnEl.addEventListener('click', () => avatarInputEl.click());

avatarInputEl.addEventListener('change', async () => {
  const file = avatarInputEl.files?.[0];
  avatarInputEl.value = '';
  if (!file) return;

  avatarUploadBtnEl.disabled = true;
  avatarUploadBtnEl.textContent = 'Uploading...';
  try {
    const avatarUrl = await resizeAvatarToDataUrl(file);
    const { user } = await api('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatar_url: avatarUrl }),
    });
    state.user = user;
    applyUserProfileToUI();
    showToast('Profile photo updated!');
  } catch (err) {
    showToast(err.message);
  } finally {
    avatarUploadBtnEl.disabled = false;
    avatarUploadBtnEl.textContent = 'Change Photo';
  }
});

avatarRemoveBtnEl.addEventListener('click', async () => {
  try {
    const { user } = await api('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatar_url: null }),
    });
    state.user = user;
    applyUserProfileToUI();
    showToast('Profile photo removed');
  } catch (err) {
    showToast(err.message);
  }
});

profileFormEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  profileErrorEl.hidden = true;
  try {
    await withButtonLoading(profileFormEl, 'Saving...', async () => {
      const prevRole = state.user.role;
      const { user } = await api('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editNameInput.value,
          age: editAgeInput.value === '' ? null : Number(editAgeInput.value),
          email: editEmailInput.value,
          phone: editPhoneInput.value,
          country_code: editCountrySelect.value,
          role: editRoleSelect.value,
          bio: editBioInput.value,
        }),
      });
      state.user = user;
      applyUserProfileToUI();
      if (user.role !== prevRole) {
        state.categories = await api('/api/categories');
        renderFormCategories();
        renderFilterCategories();
      }
      await refreshData();
      showToast('Profile saved!');
    });
  } catch (err) {
    profileErrorEl.textContent = err.message;
    profileErrorEl.hidden = false;
  }
});

passwordFormEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  passwordErrorEl.hidden = true;

  if (newPasswordInput.value !== confirmPasswordInput.value) {
    passwordErrorEl.textContent = 'New passwords do not match.';
    passwordErrorEl.hidden = false;
    return;
  }

  try {
    await withButtonLoading(passwordFormEl, 'Updating...', async () => {
      await api('/api/profile/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: currentPasswordInput.value,
          new_password: newPasswordInput.value,
        }),
      });
      passwordFormEl.reset();
      showToast('Password updated!');
    });
  } catch (err) {
    passwordErrorEl.textContent = err.message;
    passwordErrorEl.hidden = false;
  }
});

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

function switchTxSubpage(subpageName) {
  state.txSubpage = subpageName;
  for (const tab of subpageTabs) {
    tab.classList.toggle('active', tab.dataset.subpage === subpageName);
  }
  for (const [key, panel] of Object.entries(txSubpages)) {
    if (panel) {
      panel.hidden = key !== subpageName;
    }
  }
}

for (const link of navLinks) {
  link.addEventListener('click', () => switchPage(link.dataset.page));
}

navBrandBtnEl.addEventListener('click', () => switchPage('dashboard'));

quickPrefsBtnEl.addEventListener('click', (event) => {
  event.stopPropagation();
  const nextHidden = !quickPrefsPopoverEl.hidden;
  quickPrefsPopoverEl.hidden = nextHidden;
  quickPrefsBtnEl.setAttribute('aria-expanded', String(!nextHidden));
});

document.addEventListener('click', (event) => {
  if (
    !quickPrefsPopoverEl.hidden &&
    !quickPrefsPopoverEl.contains(event.target) &&
    event.target !== quickPrefsBtnEl
  ) {
    quickPrefsPopoverEl.hidden = true;
    quickPrefsBtnEl.setAttribute('aria-expanded', 'false');
  }
});

for (const tab of subpageTabs) {
  tab.addEventListener('click', () => switchTxSubpage(tab.dataset.subpage));
}

infoOpenTxBtnEl.addEventListener('click', () => {
  switchPage('transactions');
  switchTxSubpage('overview');
});

infoExploreBtnEl.addEventListener('click', () => {
  infoFeaturesEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

infoCtaTxBtnEl.addEventListener('click', () => {
  switchPage('transactions');
  switchTxSubpage('overview');
});

viewAllTxBtnEl.addEventListener('click', () => switchTxSubpage('history'));

// --- Dynamic Swapping Feature Spotlight ---

const FEATURE_SLIDES = [
  {
    tag: 'NEW FEATURE',
    icon: '📖',
    title: '3D Book-Opening Launch',
    desc: 'Every time you log in or register, your personal wallet opens like a physical hardcover ledger straight into your workspace.',
  },
  {
    tag: 'ADAPTIVE DESIGN',
    icon: '🌍',
    title: 'Country & Role Intelligence',
    desc: 'Automatically formats currency for your country (₹, $, £, €, ¥) and switches Pocket Money for Students or Income for Employees.',
  },
  {
    tag: 'VISUAL FLOW',
    icon: '◔',
    title: 'Unified Money Flow Graph',
    desc: 'See both your Pocket Money / Income and Expenses together in one interactive donut chart with category bars and savings rate.',
  },
  {
    tag: 'SECURITY & PROFILE',
    icon: '🔐',
    title: 'Email OTP & Personal Profile',
    desc: 'Sign in with Email, Username, or Mobile via salted password or hashed Email OTP, plus upload your cropped profile photo.',
  },
];

let currentFeatureIndex = 0;
let featureSwapTimer = null;
let featureAutoTimer = null;

function renderFeatureDots() {
  featureDotsEl.replaceChildren();
  FEATURE_SLIDES.forEach((slide, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `spotlight-dot${idx === currentFeatureIndex ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Show ${slide.title}`);
    dot.addEventListener('click', () => goToFeatureSlide(idx));
    featureDotsEl.appendChild(dot);
  });
}

function goToFeatureSlide(nextIndex) {
  const normalized = (nextIndex + FEATURE_SLIDES.length) % FEATURE_SLIDES.length;
  if (normalized === currentFeatureIndex && featureDotsEl.children.length > 0) return;
  currentFeatureIndex = normalized;
  renderFeatureDots();

  clearTimeout(featureSwapTimer);
  featureSlideBodyEl.classList.add('is-swapping');
  featureSwapTimer = setTimeout(() => {
    const slide = FEATURE_SLIDES[currentFeatureIndex];
    featureTagEl.textContent = slide.tag;
    featureIconEl.textContent = slide.icon;
    featureTitleEl.textContent = slide.title;
    featureDescEl.textContent = slide.desc;
    featureSlideBodyEl.classList.remove('is-swapping');
  }, 180);
}

function startFeatureAutoSwap() {
  clearInterval(featureAutoTimer);
  featureAutoTimer = setInterval(() => {
    goToFeatureSlide(currentFeatureIndex + 1);
  }, 4200);
}

featurePrevEl.addEventListener('click', () => {
  goToFeatureSlide(currentFeatureIndex - 1);
  startFeatureAutoSwap();
});

featureNextEl.addEventListener('click', () => {
  goToFeatureSlide(currentFeatureIndex + 1);
  startFeatureAutoSwap();
});

featureStageEl.addEventListener('mouseenter', () => clearInterval(featureAutoTimer));
featureStageEl.addEventListener('mouseleave', startFeatureAutoSwap);

renderFeatureDots();
startFeatureAutoSwap();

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
  const isDark = document.documentElement.dataset.theme === 'dark';
  const rootStyle = document.documentElement.style;

  if (!authScreenEl.hidden) {
    walletBackdropEl.hidden = false;
    rootStyle.setProperty('--wallet-scale', '1.55');
    rootStyle.setProperty('--wallet-fan', '26px');
    rootStyle.setProperty('--wallet-opacity', isDark ? '0.68' : '0.62');
    return;
  }

  if (state.page !== 'dashboard') {
    walletBackdropEl.hidden = true;
    return;
  }

  walletBackdropEl.hidden = false;
  rootStyle.setProperty('--wallet-tx', '0px');
  rootStyle.setProperty('--wallet-ty', '0px');

  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    360
  );
  const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  const scale = 1 + progress * 1.75;
  const fanPx = progress * 28;
  const baseOpacity = isDark ? 0.24 : 0.16;
  const opacity = Math.min(baseOpacity + progress * 0.12, 0.38);

  rootStyle.setProperty('--wallet-scale', scale.toFixed(3));
  rootStyle.setProperty('--wallet-fan', `${fanPx.toFixed(1)}px`);
  rootStyle.setProperty('--wallet-opacity', opacity.toFixed(3));
}

// Gentle mouse parallax for the Wallet backdrop on the Login screen
window.addEventListener(
  'mousemove',
  (event) => {
    if (authScreenEl.hidden) return;
    const dx = (event.clientX / window.innerWidth - 0.5) * 24;
    const dy = (event.clientY / window.innerHeight - 0.5) * 18;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--wallet-tx', `${dx.toFixed(1)}px`);
    rootStyle.setProperty('--wallet-ty', `${dy.toFixed(1)}px`);
  },
  { passive: true }
);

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
  populateCountrySelect(editCountrySelect, 'IN');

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
