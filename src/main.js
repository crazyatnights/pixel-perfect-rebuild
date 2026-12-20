const oceanBg = new URL('./assets/ocean-bg.jpg', import.meta.url).href;
const bbvaLogo = new URL('./assets/bbva-logo.png', import.meta.url).href;
const debitCard = new URL('./assets/debit.png', import.meta.url).href;
const bizumActionLogo = new URL('./assets/bizum.png', import.meta.url).href;
const bizumTransactionLogo = new URL('./assets/bizum.svg', import.meta.url).href;
import { ACCOUNT_CONFIG } from './lib/account-config.js';
import { generateTransactions } from './lib/transactions.js';
import { generateStatementPDF } from './lib/generate-statement-pdf.js';
import { mountInstallNotice } from './lib/install-app.js';

const icons = {
  lock: '<rect width="16" height="12" x="4" y="10" rx="2"/><path d="M8 14v4"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 1 1 5.8 1c0 2-3 2-3 4"/><path d="M12 18h.01"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  x: '<path d="m18 6-12 12M6 6l12 12"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  plusCircle: '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
};

function icon(name, size = 24, strokeWidth = 1.8) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.more}</svg>`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  })[character]);
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const formatDate = (date) => `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()}`;
const inputDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const money = (amount) => `${amount.toFixed(2)} €`;

const brands = {
  Mercadona: ['#00a650', '#fff', 'M', 'mercadona.es'],
  Carrefour: ['#004a9f', '#fff', 'C', 'carrefour.es'],
  Lidl: ['#0050aa', '#fff', 'L', 'lidl.es'],
  Aldi: ['#00005f', '#fff', 'A', 'aldi.es'],
  Día: ['#e30613', '#fff', 'D', 'dia.es'],
  Alcampo: ['#e2001a', '#fff', 'A', 'alcampo.es'],
  'Uber Eats': ['#06c167', '#fff', 'UE', 'ubereats.com'],
  Glovo: ['#ffc244', '#000', 'G', 'glovoapp.com'],
  Amazon: ['#ff9900', '#000', 'A', 'amazon.es'],
  Zara: ['#000000', '#fff', 'Z', 'zara.com'],
  'El Corte Inglés': ['#00a04e', '#fff', 'ECI', 'elcorteingles.es'],
  MediaMarkt: ['#df0000', '#fff', 'MM', 'mediamarkt.es'],
  IKEA: ['#0058a3', '#ffdb00', 'IK', 'ikea.com'],
  Primark: ['#0074c1', '#fff', 'P', 'primark.com'],
  Decathlon: ['#0082c3', '#fff', 'D', 'decathlon.es'],
  Renfe: ['#6b2382', '#fff', 'R', 'renfe.com'],
  'Metro Madrid': ['#255b9a', '#fff', 'M', 'metromadrid.es'],
  Cabify: ['#7b4eff', '#fff', 'C', 'cabify.com'],
  Repsol: ['#ff6600', '#fff', 'R', 'repsol.com'],
  'BP Gasolinera': ['#009a4e', '#ffde00', 'BP', 'bp.com'],
  Iberdrola: ['#49a942', '#fff', 'I', 'iberdrola.es'],
  Vodafone: ['#e60000', '#fff', 'V', 'vodafone.es'],
  Naturgy: ['#003b71', '#fff', 'N', 'naturgy.es'],
  Movistar: ['#0b9ed9', '#fff', 'M', 'movistar.es'],
  Endesa: ['#00a3e0', '#fff', 'E', 'endesa.com'],
  Netflix: ['#e50914', '#fff', 'N', 'netflix.com'],
  Spotify: ['#1db954', '#fff', 'S', 'spotify.com'],
  'HBO Max': ['#5822b4', '#fff', 'H', 'hbomax.com'],
  Steam: ['#1b2838', '#fff', 'S', 'steampowered.com'],
  'PlayStation Store': ['#003087', '#fff', 'PS', 'playstation.com'],
  'iCloud Storage': ['#3693f5', '#fff', '☁', 'apple.com'],
  'Google One': ['#4285f4', '#fff', 'G', 'google.com'],
  'Gym membership': ['#ff5722', '#fff', '💪', ''],
};

function transactionIcon(transaction) {
  const description = transaction.description;
  if (description.startsWith('Bizum')) {
    return `<span class="transaction-icon" style="background:#004481"><img src="${bizumTransactionLogo}" alt="Bizum" style="width:60%;height:60%;filter:brightness(0) invert(1)"></span>`;
  }
  const brand = brands[description];
  if (brand) {
    const [background, foreground, label, domain] = brand;
    if (domain) {
      return `<span class="transaction-icon" style="background:#fff"><img src="https://logo.clearbit.com/${domain}" alt="${escapeHTML(description)}" data-brand-logo data-background="${background}" data-foreground="${foreground}" data-label="${escapeHTML(label)}"></span>`;
    }
    return `<span class="transaction-icon" style="background:${background};color:${foreground}">${escapeHTML(label)}</span>`;
  }
  return `<span class="transaction-icon" style="background:#14b8a6">${escapeHTML(transaction.icon)}</span>`;
}

function transactionRow(transaction) {
  return `<div class="transaction-row">
    ${transactionIcon(transaction)}
    <div class="transaction-copy">
      <p class="transaction-description">${escapeHTML(transaction.description)}</p>
      <p class="transaction-date">${formatDate(transaction.date)}</p>
    </div>
    <span class="transaction-amount">${money(transaction.amount)}</span>
  </div>`;
}

function topBar(title = '', showBack = false) {
  return `<header class="top-bar">
    <div class="top-bar-left">
      ${showBack ? `<button class="top-bar-action" data-action="back-home">${icon('left', 28)}<span>Back</span></button>`
        : `<button class="top-bar-action">${icon('eye', 22)}<span>Modo</span></button>`}
    </div>
    ${title ? `<span class="top-bar-title">${escapeHTML(title)}</span>` : `<img class="top-bar-logo" src="${bbvaLogo}" alt="BBVA">`}
    <div class="top-bar-right">
      <button class="top-bar-action blue">${icon('help', 28, 1.5)}<span>Blue</span></button>
      <button class="top-bar-action"><span class="menu-circle">${icon('menu', 18)}</span><span>Menú</span></button>
    </div>
  </header>`;
}

function bottomNav() {
  const items = [
    ['home', 'Home', 'home'],
    ['financial', 'Financial H...', 'heart'],
    ['apply', 'Apply now', 'plusCircle'],
    ['mailbox', 'Mailbox', 'mail'],
    ['contact', 'Contact', 'users'],
  ];
  return `<nav class="bottom-nav" aria-label="Main navigation"><div class="bottom-nav-items">
    ${items.map(([id, label, iconName]) => `<button class="nav-item ${id === 'home' ? 'active' : ''}" data-nav="${id}">
      <span class="nav-icon">${icon(iconName, 22, id === 'home' ? 2.5 : 1.5)}${id === 'mailbox' ? '<span class="nav-badge">6</span>' : ''}</span>
      <span>${label}</span>
    </button>`).join('')}
  </div></nav>`;
}

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Buenos Dias' : 'Buenas Tardes';
}

function accountCard(balance, transactions) {
  return `<div class="card account-card" data-action="open-account" role="button" tabindex="0" aria-label="Open account details">
    <div class="account-title-row"><h4 class="account-title">Account *${ACCOUNT_CONFIG.accountSuffix}</h4><span class="account-suffix">•${ACCOUNT_CONFIG.accountSuffix}</span></div>
    <p class="balance">${money(balance)}</p><p class="balance-label">Available balance</p>
    <div class="latest-transactions">
      <div class="latest-heading"><span>Latest transactions</span><button class="text-button" data-action="open-account">See all</button></div>
      ${transactions.slice(0, 3).map(transactionRow).join('')}
    </div>
  </div>`;
}

function homeTemplate(state, balance) {
  return `<main class="app-shell home-screen">
    ${topBar()}
    <section class="hero-card">
      <img src="${oceanBg}" alt=""><div class="hero-shade"></div>
      <div class="hero-content">
        <div class="hero-heading"><h2>Ya estás en tu<br>app</h2><span class="avatar">${ACCOUNT_CONFIG.initials}</span></div>
        <button class="global-button">Ir a mi posición global</button>
        <div class="hero-note">${icon('lock', 14)}<p>En BBVA nunca llamaremos para pedirte tus claves de acceso o códigos de SMS.</p></div>
      </div>
    </section>
    <section class="home-section">
      <div class="section-heading"><h3>Pagos rápidos</h3>${icon('pencil', 18)}</div>
      <p class="section-description">Copia los datos de tu tarjeta para pagos online</p>
      <div class="debit-card">
        <img src="${debitCard}" alt="Tarjeta de débito BBVA">
        <span class="card-inscription card-number">${ACCOUNT_CONFIG.cardNumber}</span>
        <div class="card-validity"><span class="card-validity-label">Válida<br>hasta</span><span class="card-inscription card-validity-value">${ACCOUNT_CONFIG.cardExpiry}</span><span class="card-validity-label">CVV</span><span class="card-inscription card-validity-value">${ACCOUNT_CONFIG.cardCvv}</span></div>
        <span class="card-inscription card-owner">${ACCOUNT_CONFIG.ownerName}</span>
      </div>
      <button class="card-data-button"><span class="plus-outline">+</span>Ver saldo, datos y CVV</button>
      <div class="carousel-controls"><span>1 de 3</span><div class="carousel-buttons"><button class="circle-button" aria-label="Previous card">${icon('left', 16)}</button><button class="circle-button" aria-label="Next card">${icon('right', 16)}</button></div></div>
    </section>
    <section class="home-section"><div class="section-heading"><h2>Productos principales</h2>${icon('pencil', 18)}</div>${accountCard(balance, state.transactions)}</section>
    ${bottomNav()}
  </main>`;
}

function accountTemplate(state, balance) {
  const groups = new Map();
  state.transactions.forEach((transaction) => {
    const date = formatDate(transaction.date);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(transaction);
  });
  return `<main class="app-shell account-screen">
    ${topBar(`Account *${ACCOUNT_CONFIG.accountSuffix}`, true)}
    <section class="card balance-card">
      <div class="account-title-row"><h3 class="account-title">Account *${ACCOUNT_CONFIG.accountSuffix}</h3><span class="account-suffix">•${ACCOUNT_CONFIG.accountSuffix}</span></div>
      <p class="balance">${money(balance)}</p><p class="balance-label">Available balance</p>
      <p class="balance">${money(balance)}</p><p class="balance-label">Current balance</p>
      <button class="text-button" style="margin-top:16px">See details and IBAN</button>
    </section>
    <div class="account-pagination"><span>${state.page} of 5</span><div class="carousel-buttons"><button class="circle-button" data-action="page-prev" aria-label="Previous account">${icon('left', 20)}</button><button class="circle-button" data-action="page-next" aria-label="Next account">${icon('right', 20)}</button></div></div>
    <section class="card feature-card"><div class="feature-title"><span>🎯</span><h4>Set money aside in your account</h4></div><p class="feature-copy">If you don't see it, you don't spend it.</p><button class="feature-more">More</button></section>
    <section class="card feature-card benefit-card"><div class="benefit-plus">+</div><div><h4>As a customer, you get much more</h4><p>Did you know you have exclusive benefits for being with BBVA? Discover them</p></div></section>
    <section class="card quick-actions">
      <button class="quick-action">${icon('file')}<span>Documents</span></button>
      <button class="quick-action">${icon('card')}<span>Cards</span></button>
      <button class="quick-action"><img src="${bizumActionLogo}" alt="Bizum"><span>Bizum</span></button>
      <button class="quick-action">${icon('more')}<span>More</span></button>
    </section>
    <button class="statement-button" data-action="statement">${icon('download', 16)}Download Statement (PDF)</button>
    <button class="generator-button" data-action="toggle-generator">${state.showConfig ? 'Hide' : '⚙️ Configure'} Transaction Generator</button>
    ${state.showConfig ? `<section class="card generator-panel">
      <div><label for="start-date">Start Date</label><input id="start-date" type="date" value="${inputDate(state.startDate)}"></div>
      <div><label for="end-date">End Date</label><input id="end-date" type="date" value="${inputDate(state.endDate)}"></div>
      <div><label for="transaction-count">Number of Transactions: ${state.count}</label><input id="transaction-count" type="range" min="5" max="50" value="${state.count}"></div>
    </section>` : ''}
    <h3 class="transactions-heading">All Transactions</h3>
    <section class="card transaction-list-card">${[...groups.entries()].map(([date, transactions]) => `<div class="transaction-group"><p class="transaction-group-date">${date}</p>${transactions.map(transactionRow).join('')}</div>`).join('')}</section>
    ${bottomNav()}
  </main>`;
}

function loginTemplate(state) {
  return `<main class="login-screen">
    <div class="login-background ${state.showPasswordSheet ? 'sheet-open' : ''}"><img src="${oceanBg}" alt=""></div>
    <header class="login-header"><div class="header-spacer"></div><img class="bbva-logo" src="${bbvaLogo}" alt="BBVA"><div class="header-actions"><button class="header-action">${icon('help', 28, 1.5)}<span>Help</span></button><button class="header-action"><span class="menu-circle">${icon('menu', 18)}</span><span>Menu</span></button></div></header>
    <div class="login-content">
      <section class="greeting-card ${state.showPasswordSheet ? 'sheet-open' : ''}">
        <div class="greeting-heading"><div><h1 class="greeting-title">${greeting()},<br>${escapeHTML(ACCOUNT_CONFIG.loginDisplayName)}</h1><button class="change-user">Change user</button></div><span class="avatar">${ACCOUNT_CONFIG.loginInitials}</span></div>
        ${!state.showPasswordSheet ? `<button class="login-open-button" data-action="open-login">Log in</button><div class="security-note">${icon('lock', 16)}<p>Alert: BBVA will never ask you via SMS to call a phone number. If you receive one like this, it is fake.</p></div>` : ''}
      </section>
      ${state.showPasswordSheet ? `<section class="password-sheet">
        <div class="sheet-handle"></div><div class="sheet-heading"><h2>Log in</h2><div class="sheet-actions"><button class="sheet-action">${icon('help')}<span>Help</span></button><button class="sheet-action" data-action="close-login">${icon('x')}<span>Close</span></button></div></div>
        <div class="password-wrap"><input id="login-password" class="password-input" type="${state.showPassword ? 'text' : 'password'}" placeholder="Login password" value="${escapeHTML(state.password)}" autocomplete="current-password"><button class="password-toggle" data-action="toggle-password" aria-label="Show password">${icon('eye', 22)}</button></div>
        <button class="forgot-button">Forgot your password?</button><button class="login-submit ${state.password ? '' : 'empty'}" data-action="login">Login</button>
      </section>` : ''}
    </div>
  </main>`;
}

export function mountApp(root, { showSplash = true } = {}) {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 1);
  const state = {
    phase: showSplash ? 'splash' : 'login',
    view: 'home',
    showPasswordSheet: false,
    showPassword: false,
    password: '',
    startDate,
    endDate: new Date(),
    count: 20,
    showConfig: false,
    page: 1,
    transactions: [],
  };
  state.transactions = generateTransactions(state.startDate, state.endDate, state.count);
  let splashTimer = null;
  let toastTimer = null;

  const balance = () => Math.round((2500 + state.transactions.reduce((sum, transaction) => sum + transaction.amount, 0)) * 100) / 100;
  const regenerate = () => {
    state.transactions = generateTransactions(state.startDate, state.endDate, state.count);
  };

  function render() {
    if (window.location.protocol !== 'file:' && !window.location.pathname.endsWith('/') && !window.location.pathname.endsWith('/index.html')) {
      root.innerHTML = `<main class="not-found"><div><h1>404</h1><p>Oops! Page not found</p><a href="/">Return to Home</a></div></main>`;
      return;
    }
    if (state.phase === 'splash') {
      root.innerHTML = `<main class="splash-screen"><img class="splash-logo" src="${bbvaLogo}" alt="BBVA"></main>`;
    } else if (state.phase === 'login') {
      root.innerHTML = loginTemplate(state);
    } else {
      root.innerHTML = state.view === 'account' ? accountTemplate(state, balance()) : homeTemplate(state, balance());
    }
  }

  function showBlockedToast() {
    root.querySelector('.blocked-toast')?.remove();
    const entry = root.querySelector('.password-wrap');
    if (!entry) return;
    const bounds = entry.getBoundingClientRect();
    const toast = document.createElement('div');
    toast.className = 'blocked-toast';
    toast.setAttribute('role', 'alert');
    toast.style.bottom = `${window.innerHeight - bounds.top + 12}px`;
    toast.style.left = `${bounds.left + bounds.width / 2}px`;
    toast.style.width = `${bounds.width}px`;
    toast.innerHTML = '<strong>Acceso bloqueado</strong><p>Su cuenta se encuentra bloqueada. Por su seguridad, no es posible iniciar sesión. Para más información, contacte con su oficina o con el servicio de atención al cliente.</p>';
    root.appendChild(toast);
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.remove(), 8000);
  }

  function login() {
    if (state.password === '738188') {
      showBlockedToast();
      return;
    }
    if (state.password.length > 0) {
      state.phase = 'dashboard';
      state.view = 'home';
      render();
    }
  }

  const onClick = (event) => {
    const actionElement = event.target.closest('[data-action]');
    if (!actionElement || !root.contains(actionElement)) return;
    const action = actionElement.dataset.action;
    if (action === 'open-login') { state.showPasswordSheet = true; render(); }
    if (action === 'close-login') { state.showPasswordSheet = false; state.password = ''; render(); }
    if (action === 'toggle-password') { state.showPassword = !state.showPassword; render(); }
    if (action === 'login') login();
    if (action === 'open-account') { state.view = 'account'; render(); }
    if (action === 'back-home') { state.view = 'home'; render(); }
    if (action === 'toggle-generator') { state.showConfig = !state.showConfig; render(); }
    if (action === 'page-prev') { state.page = Math.max(1, state.page - 1); render(); }
    if (action === 'page-next') { state.page = Math.min(5, state.page + 1); render(); }
    if (action === 'statement') generateStatementPDF(state.transactions, balance(), state.startDate, state.endDate);
  };

  const onInput = (event) => {
    if (event.target.id === 'login-password') {
      state.password = event.target.value;
      root.querySelector('.login-submit')?.classList.toggle('empty', !state.password);
    }
    if (event.target.id === 'transaction-count') {
      state.count = Number(event.target.value);
      regenerate();
      render();
    }
  };

  const onChange = (event) => {
    if (event.target.id !== 'start-date' && event.target.id !== 'end-date') return;
    const selected = new Date(`${event.target.value}T00:00:00`);
    if (Number.isNaN(selected.getTime())) return;
    if (event.target.id === 'start-date') state.startDate = selected;
    else state.endDate = selected;
    regenerate();
    render();
  };

  const onKeyDown = (event) => {
    if (event.target.id === 'login-password' && event.key === 'Enter') login();
    if (event.target.matches('[data-action="open-account"]') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      state.view = 'account';
      render();
    }
  };

  const onImageError = (event) => {
    const image = event.target;
    if (!image.matches?.('img[data-brand-logo]')) return;
    const parent = image.parentElement;
    parent.style.background = image.dataset.background;
    parent.style.color = image.dataset.foreground;
    parent.textContent = image.dataset.label;
  };

  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  root.addEventListener('keydown', onKeyDown);
  root.addEventListener('error', onImageError, true);
  render();
  if (state.phase === 'splash') {
    splashTimer = window.setTimeout(() => { state.phase = 'login'; render(); }, 2500);
  }

  return () => {
    window.clearTimeout(splashTimer);
    window.clearTimeout(toastTimer);
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onChange);
    root.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('error', onImageError, true);
    root.innerHTML = '';
  };
}

const root = document.getElementById('root');
if (root) {
  mountApp(root);
  mountInstallNotice();
}
