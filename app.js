/**
 * ==============================================================================
 * UMID-SYSTEM — SAVDO, OMBOR VA YETKAZIB BERISH CRM/ERP
 * Muallif: Abdulaziz
 * Modullar: Savdo, Qarz Hisoboti, Omborxona & Ishlab Chiqarish, Google Maps
 * ==============================================================================
 */

// ============================================================
// 1. ADMIN MAXFIY MA'LUMOTLARI
// ============================================================
const SUPABASE_URL = 'https://xbrtsgocrbogimjcosxa.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_3Nrz3XjVe2S55Rpbug55JA_XXNwNGul';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const ADMIN_CRED = {
  id: 'root-admin',
  name: 'Bosh Admin (Boshqaruvchi)',
  phone: 'admin',
  password: 'admin123',
  role: 'admin',
  cashOnHand: 0,
  cardOnHand: 0,
  courierDiscountLimit: 100
};

// ============================================================
// 2. LOCALSTORAGE YORDAMCHI FUNKSIYALARI
// ============================================================
const LS = {
  get: (k, def = null) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; }
  },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.error(e); } }
};

// ============================================================
// 3. STANDART NAMUNAVIY MA'LUMOTLAR
// ============================================================
const INITIAL_PRODUCTS = [
  {
    id: 'p-1',
    name: 'Kungaboqar Yog\'i "Oltin Don" 5L',
    buyPrice: 55000,
    price: 75000,
    discountVal: 5,
    discountType: 'percent',
    images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80'],
    createdAt: '2026-11-20'
  },
  {
    id: 'p-2',
    name: 'Shakar (Xorazm) 50kg qop',
    buyPrice: 380000,
    price: 450000,
    discountVal: 10000,
    discountType: 'fixed',
    images: ['https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=400&q=80'],
    createdAt: '2026-11-20'
  },
  {
    id: 'p-3',
    name: 'Tabiiy Choy "Ahmad Tea" 250g',
    buyPrice: 28000,
    price: 39000,
    discountVal: 0,
    discountType: 'percent',
    images: ['https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&q=80'],
    createdAt: '2026-11-21'
  }
];

const INITIAL_CUSTOMERS = [
  { id: 'c-1', name: 'Sarvar Karimov ("Fayz" Do\'koni)', phone: '+998 99 876 54 32', region: 'Yunusobod tumani', address: 'Amir Temur shoh ko\'chasi, 45-uy', lat: 41.3285, lng: 69.2845 },
  { id: 'c-2', name: 'Dilshod Shukurov (Chilonzor Mini-Market)', phone: '+998 99 765 43 21', region: 'Chilonzor tumani', address: 'Qatortol ko\'chasi, 18-uy', lat: 41.2824, lng: 69.2136 },
  { id: 'c-3', name: 'Oqtepa Oziq-Ovqat Do\'koni', phone: '+998 90 333 44 55', region: 'Yakkasaroy tumani', address: 'Bobur ko\'chasi, 12-uy', lat: 41.2915, lng: 69.2555 }
];

// Standart Xomashyolar (Xomashyo ombori — foydalanuvchi o'zi kiritadi)
const INITIAL_RAW_MATERIALS = [];

// Standart Retseptlar (Foydalanuvchi o'zi kiritadi)
const INITIAL_RECIPES = [];

const DB = {
  users: [],
  products: [],
  customers: [],
  orders: [],
  rawMaterials: [],
  recipes: [],
  productionLogs: [],
  settlements: [],
  adminNotifications: [],
  current: null,

  load() {
    this.users          = LS.get('umid_users', []);
    this.products       = LS.get('umid_products', INITIAL_PRODUCTS);
    this.customers      = LS.get('umid_customers', INITIAL_CUSTOMERS);
    this.orders         = LS.get('umid_orders', []);

    // Demo ma'lumotlarni faqat bir marta tozalash (keyin foydalanuvchi kiritgan ma'lumotlarga tegmaydi)
    let rawMats = LS.get('umid_raw_materials', []);
    let rcps = LS.get('umid_recipes', []);
    if (!LS.get('umid_demo_cleaned_v1', false)) {
      if (Array.isArray(rawMats) && rawMats.some(m => m.id === 'rm-1' && m.name && m.name.includes('Un'))) {
        rawMats = [];
        LS.set('umid_raw_materials', []);
      }
      if (Array.isArray(rcps) && rcps.some(r => r.id === 'rec-1' || r.id === 'rec-2')) {
        rcps = [];
        LS.set('umid_recipes', []);
      }
      LS.set('umid_demo_cleaned_v1', true);
    }
    this.rawMaterials = rawMats;
    this.recipes = rcps;

    this.productionLogs      = LS.get('umid_production_logs', []);
    this.settlements         = LS.get('umid_settlements', []);
    this.adminNotifications  = LS.get('umid_admin_notifications', []);
    this.current             = LS.get('umid_current', null);
  },

  saveUsers()          { LS.set('umid_users', this.users); this.syncToServerNow(); },
  saveProducts()       { LS.set('umid_products', this.products); this.syncToServer(); },
  saveCustomers()      { LS.set('umid_customers', this.customers); this.syncToServer(); },
  saveOrders()         { LS.set('umid_orders', this.orders); this.syncToServer(); },
  saveRawMaterials()   { LS.set('umid_raw_materials', this.rawMaterials); this.syncToServer(); },
  saveRecipes()        { LS.set('umid_recipes', this.recipes); this.syncToServer(); },
  saveProductionLogs() { LS.set('umid_production_logs', this.productionLogs); this.syncToServer(); },
  saveSettlements()    { LS.set('umid_settlements', this.settlements); this.syncToServer(); },
  saveCurrent()        { LS.set('umid_current', this.current); },

_syncTimer: null,
  _lastServerTs: 0,

  async syncToServerNow() {
    clearTimeout(this._syncTimer);
    try {
      const now = Date.now();
      const payload = {
        users: this.users,
        products: this.products,
        customers: this.customers,
        orders: this.orders,
        rawMaterials: this.rawMaterials,
        recipes: this.recipes,
        productionLogs: this.productionLogs,
        settlements: this.settlements,
        adminNotifications: this.adminNotifications
      };
      const { error } = await sb
        .from('umid_db')
        .upsert({ id: 'main', data: payload, updated_at: now });
      if (!error) this._lastServerTs = now;
    } catch (e) {
      console.error('Supabase sync xatosi:', e);
    }
  },

  syncToServer() {
    clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => this.syncToServerNow(), 400);
  },

  async loadFromServer() {
    try {
      const { data: row, error } = await sb
        .from('umid_db')
        .select('data, updated_at')
        .eq('id', 'main')
        .maybeSingle();

      if (error || !row || !row.data) return false;
      if (row.updated_at === this._lastServerTs) return false;
      this._lastServerTs = row.updated_at;

      const data = row.data;
      if (Array.isArray(data.users))              { this.users = data.users; LS.set('umid_users', data.users); }
      if (Array.isArray(data.products))           { this.products = data.products; LS.set('umid_products', data.products); }
      if (Array.isArray(data.customers))          { this.customers = data.customers; LS.set('umid_customers', data.customers); }
      if (Array.isArray(data.orders))             { this.orders = data.orders; LS.set('umid_orders', data.orders); }
      if (Array.isArray(data.rawMaterials))       { this.rawMaterials = data.rawMaterials; LS.set('umid_raw_materials', data.rawMaterials); }
      if (Array.isArray(data.recipes))            { this.recipes = data.recipes; LS.set('umid_recipes', data.recipes); }
      if (Array.isArray(data.productionLogs))     { this.productionLogs = data.productionLogs; LS.set('umid_production_logs', data.productionLogs); }
      if (Array.isArray(data.settlements))        { this.settlements = data.settlements; LS.set('umid_settlements', data.settlements); }
      if (Array.isArray(data.adminNotifications)) { this.adminNotifications = data.adminNotifications; LS.set('umid_admin_notifications', data.adminNotifications); }
      return true;
    } catch (e) {
      console.error('Supabase load xatosi:', e);
      return false;
    }
  }
};

// ============================================================
// 4. YORDAMCHI FUNKSIYALAR
// ============================================================
function fmt(n) {
  if (!n || isNaN(n)) return "0 so'm";
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}
function fmtSum(n) { return fmt(n); }

function fmtNum(n) {
  if (n === null || n === undefined || isNaN(n)) return "0";
  return Number(Number(n).toFixed(3)).toString();
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function statusBadge(status) {
  const map = {
    pending:   ['badge badge-pending',   '⏳ Kutilmoqda'],
    on_way:    ['badge badge-on_way',    '🏍️ Yo\'lda'],
    delivered: ['badge badge-delivered', '✅ Yetkazildi'],
    cancelled: ['badge badge-cancelled', '❌ Bekor'],
  };
  const [cls, label] = map[status] || ['badge', status];
  return `<span class="${cls}">${label}</span>`;
}

function toast(msg, type = 'ok') {
  const c = document.getElementById('toastContainer');
  if (!c) return;
  const d = document.createElement('div');
  const bg = type === 'err' ? 'bg-red-700' : type === 'warn' ? 'bg-amber-600' : 'bg-slate-900';
  d.className = `${bg} text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold opacity-0 transition-opacity duration-300 pointer-events-auto flex items-center gap-2`;
  d.innerHTML = `<span>${type === 'err' ? '⚠️' : '✅'}</span><span>${msg}</span>`;
  c.appendChild(d);
  requestAnimationFrame(() => d.classList.add('opacity-100'));
  setTimeout(() => { d.classList.remove('opacity-100'); setTimeout(() => d.remove(), 300); }, 3500);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');

  if (id === 'modalAddRecipe') {
    const form = document.querySelector('#modalAddRecipe form');
    if (form) form.reset();

    const prodSel = document.getElementById('rcpProductId');
    if (prodSel) {
      prodSel.innerHTML = `<option value="">— Nomi bo'yicha avtomatik —</option>` +
        DB.products.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    }

    const container = document.getElementById('recipeIngredientsRows');
    if (container) {
      container.innerHTML = '';
      if (!DB.rawMaterials || DB.rawMaterials.length === 0) {
        container.innerHTML = `
          <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
            ⚠️ <b>Omborda xomashyo mavjud emas!</b><br>
            Retsept tuzishdan oldin xomashyolarni kiritish uchun <a href="javascript:void(0)" onclick="closeModal('modalAddRecipe');openModal('modalAddRawMaterial')" class="font-bold underline text-amber-900">+ Xomashyo Kirim Qilish</a> tugmasidan foydalaning.
          </div>
        `;
      } else {
        addRecipeIngredientRow();
      }
    }
    if (typeof recalcRecipeCostPreview === 'function') recalcRecipeCostPreview();
  }
}
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function km(lat1, lng1, lat2, lng2) {
  const R = 6371, dL = (lat2-lat1)*Math.PI/180, dN = (lng2-lng1)*Math.PI/180;
  const a = Math.sin(dL/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dN/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Google Maps Layer (Leaflet uchun)
const GOOGLE_TILES = 'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
const GOOGLE_TILE_OPTIONS = {
  maxZoom: 20,
  subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  attribution: '&copy; Google Maps'
};

// ============================================================
// 5. AUTENTIFIKATSIYA
// ============================================================
let selectedRole = '';

function switchAuthTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('form-login').classList.toggle('hidden', !isLogin);
  document.getElementById('form-register').classList.toggle('hidden', isLogin);
  document.getElementById('tab-login-btn').className   = `auth-tab flex-1 py-3 text-sm font-bold ${isLogin ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 border-b-2 border-transparent'}`;
  document.getElementById('tab-register-btn').className = `auth-tab flex-1 py-3 text-sm font-bold ${!isLogin ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 border-b-2 border-transparent'}`;
}

function selectRole(role) {
  selectedRole = role;
  document.getElementById('regRole').value = role;
  document.getElementById('roleCardClient').classList.toggle('selected', role === 'klient');
  document.getElementById('roleCardDriver').classList.toggle('selected', role === 'dastavchik');
}

function togglePass(inputId, btn) {
  const inp = document.getElementById(inputId);
  inp.type = inp.type === 'password' ? 'text' : 'password';
  btn.innerHTML = inp.type === 'password' ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
}

function normalizePhone(val) {
  const s = String(val || '').trim();
  const digits = s.replace(/\D/g, '');
  if (!digits) return s.toLowerCase();
  // O'zbekiston raqamlari (+998 90 123 45 67 yoki 901234567) uchun oxirgi 9 ta raqam
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

async function doLogin() {
  const rawPhone = document.getElementById('loginPhone').value.trim();
  const pass     = document.getElementById('loginPass').value.trim();
  const errEl    = document.getElementById('loginError');

  if (rawPhone.toLowerCase() === ADMIN_CRED.phone && pass === ADMIN_CRED.password) {
    DB.current = { ...ADMIN_CRED };
    DB.saveCurrent();
    errEl.classList.add('hidden');
    bootApp();
    return;
  }

  const norm = normalizePhone(rawPhone);
  let user = DB.users.find(u => (normalizePhone(u.phone) === norm || u.phone.trim() === rawPhone) && String(u.password).trim() === pass);

  if (!user) {
    await DB.loadFromServer();
    user = DB.users.find(u => (normalizePhone(u.phone) === norm || u.phone.trim() === rawPhone) && String(u.password).trim() === pass);
  }

  if (user) {
    DB.current = user;
    DB.saveCurrent();
    errEl.classList.add('hidden');
    bootApp();
  } else {
    errEl.classList.remove('hidden');
  }
}

function doRegister() {
  const name  = document.getElementById('regName').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const pass  = document.getElementById('regPass').value.trim();
  const role  = document.getElementById('regRole').value;
  const errEl = document.getElementById('regError');

  if (!name || !phone || !pass || !role) {
    errEl.textContent = "Barcha maydonlarni to'ldiring va rolni tanlang!";
    errEl.classList.remove('hidden'); return;
  }
  if (phone.toLowerCase() === ADMIN_CRED.phone) {
    errEl.textContent = "Bu login band qilingan!";
    errEl.classList.remove('hidden'); return;
  }
  const norm = normalizePhone(phone);
  if (DB.users.find(u => normalizePhone(u.phone) === norm || u.phone.trim() === phone)) {
    errEl.textContent = "Ushbu telefon raqam allaqachon ro'yxatdan o'tgan!";
    errEl.classList.remove('hidden'); return;
  }

  const newUser = {
    id: 'u-' + uid(),
    name,
    phone,
    password: pass,
    role,
    cashOnHand: 0,
    cardOnHand: 0,
    courierDiscountLimit: role === 'dastavchik' ? 5 : 0,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  DB.users.push(newUser);
  DB.saveUsers();
  DB.current = newUser;
  DB.saveCurrent();
  errEl.classList.add('hidden');
  toast(`Xush kelibsiz, ${name}! Ro'yxatdan muvaffaqiyatli o'tdingiz.`);
  bootApp();
}

function doLogout() {
  DB.current = null;
  DB.saveCurrent();
  document.getElementById('view-app').classList.add('hidden');
  document.getElementById('view-auth').classList.remove('hidden');
  toast('Tizimdan chiqildi');
}

// ============================================================
// 6. APP BOOT VA ROLE-BASED ACCESS CONTROL
// ============================================================
function bootApp() {
  const u = DB.current;
  document.getElementById('view-auth').classList.add('hidden');
  document.getElementById('view-app').classList.remove('hidden');

  document.getElementById('navUserName').textContent  = u.name;
  document.getElementById('navUserPhone').textContent = u.phone;
  document.getElementById('navUserAvatar').textContent = u.name.slice(0, 2).toUpperCase();

  const badge = document.getElementById('headerRoleBadge');
  badge.textContent = u.role === 'admin' ? 'Bosh Admin' : u.role === 'dastavchik' ? 'Dastavchik' : 'Klient';
  badge.className = `text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
    u.role === 'admin' ? 'bg-purple-500/30 text-purple-100' :
    u.role === 'dastavchik' ? 'bg-green-500/30 text-green-100' : 'bg-blue-500/30 text-blue-100'
  }`;

  const isAdmin = u.role === 'admin';
  document.querySelectorAll('.admin-cost-col').forEach(el => {
    el.style.display = isAdmin ? '' : 'none';
  });

  renderSidebarNav(u.role);

  if (u.role === 'admin')           { goTo('page-dashboard'); setTimeout(() => renderAdminNotifications(), 1000); }
  else if (u.role === 'dastavchik') goTo('page-driver-home');
  else                               goTo('page-client-home');
}

// ============================================================
// 7. SIDEBAR MENYULARI
// ============================================================
const SIDEBAR_MENUS = {
  admin: [
    { id: 'page-dashboard',  icon: '📊', label: 'Dashboard' },
    { id: 'page-users',      icon: '🔑', label: 'Foydalanuvchilar & Parollar' },
    { id: 'page-debts',      icon: '💳', label: 'Kuryerlar Qarz Hisoboti' },
    { id: 'page-production', icon: '🏭', label: 'Omborxona & Retseptlar' },
    { id: 'page-products',   icon: '📦', label: 'Mahsulotlar' },
    { id: 'page-orders',     icon: '📋', label: 'Buyurtmalar' },
    { id: 'page-couriers',   icon: '🏍️', label: 'Dastavchiklar & Kassa' },
    { id: 'page-customers',  icon: '🗺️', label: 'Mijozlar & Google Maps' },
    { id: 'page-reports',    icon: '📈', label: 'Hisobotlar' },
  ],
  dastavchik: [
    { id: 'page-driver-home',  icon: '🏠', label: 'Bosh sahifa' },
    { id: 'page-orders',       icon: '📋', label: 'Buyurtmalar' },
    { id: 'page-driver-debts', icon: '💳', label: 'Mening Qarz Hisobotim' },
    { id: 'page-products',     icon: '📦', label: 'Mahsulotlar' },
    { id: 'page-customers',    icon: '🗺️', label: 'Mijozlar Xaritasi' },
  ],
  klient: [
    { id: 'page-client-home', icon: '🛒', label: 'Mahsulotlar Katalogi' },
    { id: 'page-orders',      icon: '📋', label: 'Buyurtmalarim' },
  ]
};

function renderSidebarNav(role) {
  const nav = document.getElementById('sidebarNav');
  const items = SIDEBAR_MENUS[role] || [];
  nav.innerHTML = items.map(it => `
    <button onclick="goTo('${it.id}')" data-page="${it.id}" class="sidebar-item">
      <span class="text-base">${it.icon}</span>
      <span>${it.label}</span>
    </button>
  `).join('');
}

function goTo(pageId) {
  document.querySelectorAll('.app-page').forEach(el => el.classList.add('hidden'));
  const page = document.getElementById(pageId);
  if (page) page.classList.remove('hidden');

  document.querySelectorAll('.sidebar-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === pageId);
  });

  document.getElementById('mainSidebar').classList.add('-translate-x-full');
  document.getElementById('sidebarBackdrop').classList.add('hidden');

  if (pageId === 'page-dashboard')    renderDashboard();
  if (pageId === 'page-users')        renderUsersTable();
  if (pageId === 'page-debts')        renderDebtsPage();
  if (pageId === 'page-driver-debts') renderDriverDebtsPage();
  if (pageId === 'page-production')   renderProductionPage();
  if (pageId === 'page-driver-home')  renderDriverHome();
  if (pageId === 'page-client-home')  renderClientHome();
  if (pageId === 'page-products')     renderProductsPage();
  if (pageId === 'page-orders')       renderOrdersPage();
  if (pageId === 'page-couriers')     renderCouriersPage();
  if (pageId === 'page-customers')    renderCustomersPage();
  if (pageId === 'page-reports')      renderReportsPage();
}

function toggleSidebar() {
  const sb = document.getElementById('mainSidebar');
  const bd = document.getElementById('sidebarBackdrop');
  sb.classList.toggle('-translate-x-full');
  bd.classList.toggle('hidden');
}

// ============================================================
// 8. QARZ HISOBOTI (ADMIN VA KURYER)
// ============================================================
let activeDebtCourierId = null;

function getCourierUnsettledOrders(courierId) {
  return DB.orders.filter(o =>
    (o.courierId === courierId || o.courierName === courierId) &&
    o.status === 'delivered' &&
    o.isSettled !== true
  );
}

function getCourierTotalDebt(courierId) {
  const unDelivered = getCourierUnsettledOrders(courierId);
  const fromOrders = unDelivered.reduce((s, o) => s + (o.finalAmount || 0), 0);
  const user = DB.users.find(u => u.id === courierId);
  const fromCash = user ? ((user.cashOnHand || 0) + (user.cardOnHand || 0)) : 0;
  return Math.max(fromOrders, fromCash);
}

function renderDebtsPage() {
  const tbody = document.getElementById('debtsTableBody');
  if (!tbody) return;

  // Admin uchun o'qilmagan topshirilgan buyurtmalar xabarlari
  const unreadNotifs = (DB.adminNotifications || []).filter(n => !n.isRead && n.type === 'delivery');
  const notifsContainer = document.getElementById('debtsNotifBanner');
  if (notifsContainer) {
    if (unreadNotifs.length) {
      notifsContainer.classList.remove('hidden');
      notifsContainer.innerHTML = `
        <div class="bg-amber-50 border border-amber-300 rounded-xl p-3 mb-4 space-y-2">
          <div class="text-xs font-black text-amber-800 uppercase flex items-center gap-2">
            🔔 Yangi yetkazib berishlar (${unreadNotifs.length} ta) — tasdiqlash kutilmoqda
          </div>
          ${unreadNotifs.map(n => `
            <div class="flex flex-wrap items-center justify-between gap-2 bg-white rounded-lg px-3 py-2 border border-amber-200 text-xs">
              <div>
                <span class="font-black text-slate-800">🏍️ ${n.courierName}</span>
                <span class="text-slate-500 ml-2">"${n.customerName}" ga yetkazdi</span>
                <span class="ml-2 font-bold text-emerald-700">${fmt(n.amount)}</span>
                <span class="text-slate-400 ml-1">(${n.paymentMethod === 'cash' ? 'Naqd' : 'Plastik'})</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-slate-500">Qo'lida jami: <b class="text-red-600">${fmt(n.totalOnHand)}</b></span>
                <button onclick="markNotifRead('${n.id}')" class="px-2 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold hover:bg-emerald-700 transition">✓ O'qildi</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      notifsContainer.classList.add('hidden');
      notifsContainer.innerHTML = '';
    }
  }

  const couriers = DB.users.filter(u => u.role === 'dastavchik');
  let grandTotalDebt = 0;
  let indebtedCouriersCount = 0;

  const rowsHtml = couriers.map(c => {
    const unOrders = getCourierUnsettledOrders(c.id);
    const totalDebt = (c.cashOnHand || 0) + (c.cardOnHand || 0);
    if (totalDebt > 0) {
      grandTotalDebt += totalDebt;
      indebtedCouriersCount++;
    }

    return `
      <tr class="hover:bg-slate-50 transition cursor-pointer" onclick="openCourierDebtDetail('${c.id}')">
        <td class="py-3 pr-3">
          <div class="font-bold text-slate-900 text-xs flex items-center gap-2">
            <span class="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center text-xs">🏍️</span>
            <span>${c.name}</span>
          </div>
        </td>
        <td class="py-3 pr-3 text-slate-500 font-mono text-xs">${c.phone}</td>
        <td class="py-3 pr-3 font-black text-red-600 text-xs">${fmt(c.cashOnHand || 0)}</td>
        <td class="py-3 pr-3 font-black text-blue-600 text-xs">${fmt(c.cardOnHand || 0)}</td>
        <td class="py-3 pr-3">
          <span class="font-black text-sm ${totalDebt > 0 ? 'text-red-700 bg-red-50 px-2 py-0.5 rounded-lg' : 'text-slate-400'}">
            ${fmt(totalDebt)}
          </span>
        </td>
        <td class="py-3 pr-3 text-xs text-slate-600 font-semibold">${unOrders.length} ta zakaz</td>
        <td class="py-3 text-right" onclick="event.stopPropagation()">
          <button onclick="openCourierDebtDetail('${c.id}')" class="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 rounded-lg text-xs font-bold transition">
            🔍 Ko'rish / Qabul qilish
          </button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.innerHTML = rowsHtml || `<tr><td colspan="7" class="py-8 text-center text-slate-400">Dastavchiklar mavjud emas</td></tr>`;

  document.getElementById('debtsGrandTotal').textContent = fmt(grandTotalDebt);
  document.getElementById('debtsCouriersCount').textContent = `${indebtedCouriersCount} nafar`;

  const lastSettlement = DB.settlements.slice(-1)[0];
  document.getElementById('debtsLastSettlement').textContent = lastSettlement ? `${lastSettlement.courierName}: ${fmt(lastSettlement.amount)} (${lastSettlement.date.slice(5, 10)})` : 'Hozircha yo\'q';
}

function markNotifRead(notifId) {
  const n = (DB.adminNotifications || []).find(x => x.id === notifId);
  if (n) { n.isRead = true; LS.set('umid_admin_notifications', DB.adminNotifications); }
  renderDebtsPage();
}

function openCourierDebtDetail(courierId) {
  const c = DB.users.find(u => u.id === courierId);
  if (!c) return;
  activeDebtCourierId = courierId;

  document.getElementById('debtDetailCourierTitle').textContent = `${c.name} — Qarz Tafsiloti`;
  document.getElementById('debtDetailCourierNameBadge').textContent = c.name;
  const totalDebt = (c.cashOnHand || 0) + (c.cardOnHand || 0);
  document.getElementById('debtDetailTotalSum').textContent = fmt(totalDebt);
  document.getElementById('debtDetailSplitSum').textContent =
    `Naqd: ${fmt(c.cashOnHand || 0)} | Plastik: ${fmt(c.cardOnHand || 0)}`;

  // Summa inputni tozalash va preview ni yangilash
  const amtInput = document.getElementById('debtPayAmount');
  if (amtInput) { amtInput.value = ''; amtInput.placeholder = `Maks: ${fmt(totalDebt)}`; }
  updateDebtPayPreview();

  const unOrders = getCourierUnsettledOrders(courierId);
  const tbody = document.getElementById('debtDetailOrdersTbody');
  if (!unOrders.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-slate-400">Topshirilmagan alohida zakazlar ro'yxati bo'sh</td></tr>`;
  } else {
    tbody.innerHTML = unOrders.map(o => `
      <tr class="hover:bg-slate-50">
        <td class="p-2.5 font-mono font-bold text-indigo-600">${o.id}</td>
        <td class="p-2.5 text-slate-500 whitespace-nowrap">${o.createdAt}</td>
        <td class="p-2.5 font-semibold text-slate-800">${o.customerName}</td>
        <td class="p-2.5 uppercase font-bold text-[10px] text-slate-500">${o.paymentMethod}</td>
        <td class="p-2.5 text-right font-black text-red-600">${fmt(o.finalAmount)}</td>
      </tr>
    `).join('');
  }

  // Tarix
  const histTbody = document.getElementById('debtCourierHistoryTbody');
  if (histTbody) {
    const history = (DB.settlements || []).filter(s => s.courierId === courierId).slice().reverse();
    if (!history.length) {
      histTbody.innerHTML = `<tr><td colspan="4" class="p-3 text-center text-slate-400 text-xs">Hali hech qanday to'lov tarixi yo'q</td></tr>`;
    } else {
      histTbody.innerHTML = history.map(s => `
        <tr class="hover:bg-slate-50">
          <td class="p-2 text-slate-500 whitespace-nowrap">${s.date}</td>
          <td class="p-2 font-black text-emerald-700">${fmt(s.amount)}</td>
          <td class="p-2 text-[10px] font-bold uppercase text-slate-500">${s.method === 'cash' ? 'Naqd' : s.method === 'card' ? 'Plastik' : 'Avto'}</td>
          <td class="p-2 text-right font-bold text-red-500">${fmt(s.remaining || 0)}</td>
        </tr>
      `).join('');
    }
  }

  openModal('modalCourierDebtDetail');
}

function updateDebtPayPreview() {
  const c = DB.users.find(u => u.id === activeDebtCourierId);
  if (!c) return;
  const totalDebt = (c.cashOnHand || 0) + (c.cardOnHand || 0);
  const payAmt = parseFloat(document.getElementById('debtPayAmount')?.value) || 0;
  const remaining = Math.max(0, totalDebt - payAmt);
  const el = document.getElementById('debtRemainingPreview');
  if (el) el.textContent = fmt(remaining);
}

function settleSpecificCourierDebt() {
  if (!activeDebtCourierId) return;
  const c = DB.users.find(u => u.id === activeDebtCourierId);
  if (!c) return;

  const totalDebt = (c.cashOnHand || 0) + (c.cardOnHand || 0);
  if (totalDebt <= 0) { toast('Bu kuryerda qarz yo\'q!', 'warn'); return; }

  const rawAmt = parseFloat(document.getElementById('debtPayAmount')?.value);
  const payAmt = (!rawAmt || isNaN(rawAmt) || rawAmt <= 0) ? totalDebt : Math.min(rawAmt, totalDebt);
  const method = document.getElementById('debtPayMethod')?.value || 'auto';
  const remaining = Math.max(0, totalDebt - payAmt);

  const methodLabel = method === 'cash' ? 'Naqd' : method === 'card' ? 'Plastik' : 'Avto (Naqd+Plastik)';
  if (!confirm(`${c.name}dan ${fmt(payAmt)} (${methodLabel}) qabul qilinsinmi?\nYana qoladi: ${fmt(remaining)}`)) return;

  // Hisob-kitob: qaysi kassadan ayirish
  if (method === 'cash') {
    const deduct = Math.min(payAmt, c.cashOnHand || 0);
    c.cashOnHand = (c.cashOnHand || 0) - deduct;
  } else if (method === 'card') {
    const deduct = Math.min(payAmt, c.cardOnHand || 0);
    c.cardOnHand = (c.cardOnHand || 0) - deduct;
  } else {
    // auto: avval naqd, keyin plastik
    let left = payAmt;
    const cashDeduct = Math.min(left, c.cashOnHand || 0);
    c.cashOnHand = (c.cashOnHand || 0) - cashDeduct;
    left -= cashDeduct;
    const cardDeduct = Math.min(left, c.cardOnHand || 0);
    c.cardOnHand = (c.cardOnHand || 0) - cardDeduct;
  }

  // To'liq to'langan bo'lsa buyurtmalarni yopish
  if (remaining <= 0) {
    DB.orders.forEach(o => {
      if ((o.courierId === c.id || o.courierName === c.name) && o.status === 'delivered') {
        o.isSettled = true;
      }
    });
    DB.saveOrders();
  }

  // Tarixga saqlash
  if (!DB.settlements) DB.settlements = [];
  DB.settlements.push({
    id: 'stl-' + uid(),
    courierId: c.id,
    courierName: c.name,
    amount: payAmt,
    method,
    remaining,
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  });

  // Admin notification — qarz topshirildi
  if (!DB.adminNotifications) DB.adminNotifications = [];
  DB.adminNotifications.push({
    id: 'notif-' + uid(),
    type: 'settlement',
    courierId: c.id,
    courierName: c.name,
    amount: payAmt,
    method,
    remaining,
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    isRead: true
  });
  LS.set('umid_admin_notifications', DB.adminNotifications);

  const userIdx = DB.users.findIndex(u => u.id === c.id);
  if (userIdx !== -1) DB.users[userIdx] = c;

  DB.saveUsers();
  DB.saveSettlements();
  DB.syncToServer();

  toast(`${c.name}dan ${fmt(payAmt)} qabul qilindi! Qolgan qarz: ${fmt(remaining)} ✅`);
  if (remaining > 0) {
    openCourierDebtDetail(activeDebtCourierId); // Modalni yangilash
  } else {
    closeModal('modalCourierDebtDetail');
  }
  renderDebtsPage();
}

function renderDriverDebtsPage() {
  const u = DB.current;
  if (!u) return;

  const totalDebt = (u.cashOnHand || 0) + (u.cardOnHand || 0);
  document.getElementById('myTotalDebtAmount').textContent = fmt(totalDebt);
  document.getElementById('myCardDebtAmount').textContent  = fmt(u.cardOnHand || 0);

  const unOrders = getCourierUnsettledOrders(u.id);
  const tbody = document.getElementById('driverDebtOrdersBody');
  if (!tbody) return;

  if (!unOrders.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-6 text-center text-slate-400">Sizda topshirilmagan qarz mavjud emas. Barcha pullar topshirilgan! ✅</td></tr>`;
    return;
  }

  tbody.innerHTML = unOrders.map(o => `
    <tr class="hover:bg-slate-50">
      <td class="py-2.5 pr-3 font-mono font-bold text-indigo-600">${o.id}</td>
      <td class="py-2.5 pr-3 text-slate-500 whitespace-nowrap">${o.createdAt}</td>
      <td class="py-2.5 pr-3 font-semibold text-slate-800">${o.customerName}</td>
      <td class="py-2.5 pr-3 uppercase font-bold text-slate-500 text-[10px]">${o.paymentMethod}</td>
      <td class="py-2.5 pr-3 font-black text-red-600">${fmt(o.finalAmount)}</td>
      <td class="py-2.5"><span class="badge badge-pending">Kassaga topshirilmagan</span></td>
    </tr>
  `).join('');
}

// ============================================================
// 9. OMBORXONA: XOMASHYOLAR, RETSEPTLAR VA ISHLAB CHIQARISH
// ============================================================
let activeProductionTab = 'tab-raw-materials';

function switchProductionTab(tabId) {
  activeProductionTab = tabId;
  document.querySelectorAll('.prod-tab-btn').forEach(btn => {
    btn.classList.remove('active', 'bg-indigo-50', 'text-indigo-700', 'border-b-2', 'border-indigo-600');
    btn.classList.add('text-slate-500');
  });
  document.querySelectorAll('.prod-tab-content').forEach(c => c.classList.add('hidden'));

  const activeBtn = document.getElementById('btn-' + tabId);
  const activeContent = document.getElementById(tabId);
  if (activeBtn) {
    activeBtn.classList.add('active', 'bg-indigo-50', 'text-indigo-700', 'border-b-2', 'border-indigo-600');
    activeBtn.classList.remove('text-slate-500');
  }
  if (activeContent) activeContent.classList.remove('hidden');

  if (tabId === 'tab-raw-materials') renderRawMaterials();
  if (tabId === 'tab-recipes')       renderRecipes();
  if (tabId === 'tab-daily-calc')    renderProductionInputs();
  if (tabId === 'tab-prod-history')  renderProductionHistory();
}

function renderFinishedStockSummary() {
  const card = document.getElementById('finishedStockSummaryCard');
  if (!card) return;

  const totalKg = DB.products.reduce((s, p) => s + (parseFloat(p.stockKg) || 0), 0);
  const itemsHtml = DB.products.length ? DB.products.map(p => {
    const kg = parseFloat(p.stockKg) || 0;
    return `
      <div class="bg-white/90 border ${kg <= 5 ? 'border-amber-300' : 'border-emerald-200'} rounded-xl px-3 py-2 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-bold text-slate-800 truncate">${p.name}</div>
          <div class="text-[10px] text-slate-400">${p.packagings?.length ? p.packagings.map(pk => pk.label).join(', ') : '1 kg narxda'}</div>
        </div>
        <div class="text-sm font-black ${kg <= 5 ? 'text-amber-600' : 'text-emerald-700'} whitespace-nowrap">
          ${fmtNum(kg)} kg
        </div>
      </div>
    `;
  }).join('') : `<div class="col-span-full text-xs text-slate-500">Hozircha mahsulotlar kiritilmagan.</div>`;

  card.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div>
        <h3 class="text-sm font-black text-emerald-950 flex items-center gap-1.5">
          <span>🏭</span> Tayyor Mahsulotlar Ombori (Jami: ${fmtNum(totalKg)} kg)
        </h3>
        <p class="text-[11px] text-emerald-700">Ishlab chiqarilganda qo'shiladi • Mijoz zakaz berganda avtomatik ayiriladi</p>
      </div>
      <span class="px-2.5 py-1 bg-white text-emerald-800 border border-emerald-200 rounded-lg text-xs font-black">
        ${DB.products.length} ta tovar
      </span>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
      ${itemsHtml}
    </div>
  `;
}

function renderProductionPage() {
  renderFinishedStockSummary();
  switchProductionTab(activeProductionTab);
}

function renderRawMaterials() {
  const kpiGrid = document.getElementById('rawMaterialsKpiGrid');
  const tbody = document.getElementById('rawMaterialsTableBody');

  const totalValue = DB.rawMaterials.reduce((acc, m) => acc + (m.stock || 0) * (m.price || 0), 0);
  const totalKg = DB.rawMaterials.filter(m => m.unit === 'kg').reduce((acc, m) => acc + (m.stock || 0), 0);
  const lowStockCount = DB.rawMaterials.filter(m => m.stock <= 10).length;

  if (kpiGrid) {
    if (!DB.rawMaterials.length) {
      kpiGrid.innerHTML = `
        <div class="col-span-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500">
          Xomashyo ombori bo'sh. O'zingiz ishlatadigan xomashyolarni kiritish uchun yuqoridagi <strong>"+ Xomashyo Kirim Qilish"</strong> tugmasini bosing.
        </div>
      `;
    } else {
      kpiGrid.innerHTML = `
        <div class="card border-l-4 border-indigo-500">
          <div class="text-[10px] font-bold text-slate-400 uppercase truncate">Xomashyo Turlari</div>
          <div class="text-xl font-black text-slate-900 mt-1">${DB.rawMaterials.length} <span class="text-xs font-semibold text-slate-500">tur</span></div>
        </div>
        <div class="card border-l-4 border-emerald-500">
          <div class="text-[10px] font-bold text-slate-400 uppercase truncate">Jami Xomashyo Qiymati</div>
          <div class="text-xl font-black text-emerald-700 mt-1">${fmtSum(totalValue)}</div>
        </div>
        <div class="card border-l-4 border-blue-500">
          <div class="text-[10px] font-bold text-slate-400 uppercase truncate">Jami Xomashyo Vazni (kg)</div>
          <div class="text-xl font-black text-slate-900 mt-1">${fmtNum(totalKg)} <span class="text-xs font-semibold text-slate-500">kg</span></div>
        </div>
        <div class="card border-l-4 ${lowStockCount > 0 ? 'border-red-500 bg-red-50/20' : 'border-slate-300'}">
          <div class="text-[10px] font-bold text-slate-400 uppercase truncate">Kam Qolgan Xomashyolar</div>
          <div class="text-xl font-black ${lowStockCount > 0 ? 'text-red-600' : 'text-slate-900'} mt-1">${lowStockCount} <span class="text-xs font-semibold text-slate-500">tur</span></div>
        </div>
      `;
    }
  }

  if (tbody) {
    tbody.innerHTML = DB.rawMaterials.length ? DB.rawMaterials.map(rm => {
      const lineTotal = (rm.stock || 0) * (rm.price || 0);
      return `
      <tr class="hover:bg-slate-50">
        <td class="py-2.5 pr-3 font-bold text-slate-800 text-xs">${rm.name}</td>
        <td class="py-2.5 pr-3 text-slate-500 text-xs uppercase font-semibold">${rm.unit}</td>
        <td class="py-2.5 pr-3 font-black text-slate-900 text-xs">
          ${fmtNum(rm.stock)} ${rm.unit}
        </td>
        <td class="py-2.5 pr-3 font-bold text-slate-700 text-xs">
          ${rm.price ? fmtSum(rm.price) : '<span class="text-slate-300">-</span>'}
        </td>
        <td class="py-2.5 pr-3 font-black text-emerald-700 text-xs">
          ${lineTotal > 0 ? fmtSum(lineTotal) : '<span class="text-slate-300">-</span>'}
        </td>
        <td class="py-2.5 pr-3">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${rm.stock <= 10 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}">
            ${rm.stock <= 10 ? 'Kam qoldi' : 'Yetarli'}
          </span>
        </td>
        <td class="py-2.5 text-right flex items-center justify-end gap-1.5">
          <button onclick="quickAddStock('${rm.id}')" class="px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white rounded-lg text-xs font-bold transition">
            + Kirim
          </button>
          <button onclick="deleteRawMaterial('${rm.id}')" title="O'chirish" class="px-2 py-1 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg text-xs font-bold transition">
            🗑️
          </button>
        </td>
      </tr>
      `;
    }).join('') : `<tr><td colspan="7" class="py-8 text-center text-slate-400 text-xs">Hozircha xomashyolar kiritilmagan. Yuqoridagi <b>"+ Xomashyo Kirim Qilish"</b> tugmasi orqali xomashyolarni o'zingiz kiritasiz.</td></tr>`;
  }
}

function quickAddStock(rmId) {
  const rm = DB.rawMaterials.find(x => x.id === rmId);
  if (!rm) return;
  const qty = prompt(`"${rm.name}" uchun qancha miqdor kirim qilmoqchisiz (${rm.unit})?`);
  if (!qty) return;
  const num = parseFloat(qty);
  if (isNaN(num) || num <= 0) return;

  const currentPriceText = rm.price ? fmtSum(rm.price) : "kiritilmagan";
  const newPrice = prompt(`1 ${rm.unit} yangi narxi (hozir: ${currentPriceText})? Bo'sh qoldirsangiz o'zgarmaydi:`);
  rm.stock += num;
  if (newPrice && !isNaN(parseFloat(newPrice)) && parseFloat(newPrice) > 0) {
    rm.price = parseFloat(newPrice);
  }
  DB.saveRawMaterials();
  toast(`"${rm.name}" ga +${num} ${rm.unit} muvaffaqiyatli kirim qilindi! ✅`);
  renderRawMaterials();
}

function deleteRawMaterial(id) {
  const rm = DB.rawMaterials.find(x => x.id === id);
  if (!rm) return;
  if (!confirm(`"${rm.name}" xomashyosini ombordan butunlay o'chirishni tasdiqlaysizmi?`)) return;
  DB.rawMaterials = DB.rawMaterials.filter(x => x.id !== id);
  DB.saveRawMaterials();
  toast(`"${rm.name}" xomashyosi o'chirildi`);
  renderRawMaterials();
}

function submitRawMaterial(e) {
  e.preventDefault();
  const name  = document.getElementById('rmName').value.trim();
  const unit  = document.getElementById('rmUnit').value || 'kg';
  const stock = parseFloat(document.getElementById('rmStock').value) || 0;
  const price = parseFloat(document.getElementById('rmPrice')?.value) || 0;

  const existing = DB.rawMaterials.find(x => x.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    existing.stock += stock;
    if (price > 0) existing.price = price;
    toast(`Mavjud xomashyo "${name}" qoldig'iga +${stock} ${unit} qo'shildi!`);
  } else {
    DB.rawMaterials.push({ id: 'rm-' + uid(), name, unit, stock, price });
    toast(`Yangi xomashyo "${name}" omborga kiritildi! 📦`);
  }

  DB.saveRawMaterials();
  switchProductionTab('tab-raw-materials');
  renderRawMaterials();
  closeModal('modalAddRawMaterial');
  document.querySelector('#modalAddRawMaterial form').reset();
}
  

function renderRecipes() {
  const grid = document.getElementById('recipesGridContainer');
  if (!grid) return;

  grid.innerHTML = DB.recipes.length ? DB.recipes.map(rcp => {
    let matCost = 0;
    rcp.ingredients.forEach(ing => {
      const rm = DB.rawMaterials.find(m => m.id === ing.id);
      if (rm && rm.price) {
        matCost += ing.amount * rm.price;
      }
    });
    const extraCost = (rcp.laborCost || 0) + (rcp.packagingCost || 0) + (rcp.utilityCost || 0) + (rcp.otherCost || 0);
    const totalCost = matCost + extraCost;
    const yieldUnit = rcp.yieldUnit || 'kg';
    const costPerUnit = (rcp.yieldKg && totalCost > 0) ? (totalCost / rcp.yieldKg) : 0;

    return `
    <div class="card hover:shadow-md transition flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
            <span>🍪</span> <span>${rcp.name}</span>
          </h4>
          <button onclick="deleteRecipe('${rcp.id}')" class="text-slate-400 hover:text-red-600 p-1" title="Retseptni o'chirish">
            <i class="fa-solid fa-trash-can text-xs"></i>
          </button>
        </div>

        <div class="mb-3 p-2 bg-indigo-50/70 rounded-xl border border-indigo-100 flex items-center justify-between">
          <span class="text-xs text-indigo-900 font-bold">1 ta retseptdan chiqishi:</span>
          <span class="text-xs font-black text-indigo-700 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
            ⚖️ ${rcp.yieldKg ? fmtNum(rcp.yieldKg) + ' ' + yieldUnit : 'Kiritilmagan'}
          </span>
        </div>

        <p class="text-[11px] text-slate-400 mb-2 font-semibold">1 ta retsept uchun xomashyo sarfi:</p>
        <ul class="space-y-1.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          ${rcp.ingredients.map(ing => {
            const rm = DB.rawMaterials.find(m => m.id === ing.id);
            const lineCost = (rm && rm.price) ? (ing.amount * rm.price) : 0;
            return `
              <li class="flex justify-between items-center">
                <span>${ing.name}:</span>
                <span class="font-bold text-slate-900">
                  ${fmtNum(ing.amount)} ${ing.unit}
                  ${lineCost > 0 ? `<span class="text-[10px] text-slate-400 font-normal ml-1">(${fmtSum(lineCost)})</span>` : ''}
                </span>
              </li>
            `;
          }).join('')}
        </ul>

        ${extraCost > 0 ? `
          <div class="mt-2 p-2 bg-amber-50/60 rounded-xl border border-amber-100 text-[11px] space-y-0.5 text-amber-900">
            ${rcp.laborCost ? `<div class="flex justify-between"><span>Ishchi puli:</span><b>${fmtSum(rcp.laborCost)}</b></div>` : ''}
            ${rcp.packagingCost ? `<div class="flex justify-between"><span>Upakovka puli:</span><b>${fmtSum(rcp.packagingCost)}</b></div>` : ''}
            ${rcp.utilityCost ? `<div class="flex justify-between"><span>Gaz / elektr:</span><b>${fmtSum(rcp.utilityCost)}</b></div>` : ''}
            ${rcp.otherCost ? `<div class="flex justify-between"><span>Boshqa xarajat:</span><b>${fmtSum(rcp.otherCost)}</b></div>` : ''}
          </div>
        ` : ''}

        ${totalCost > 0 ? `
          <div class="mt-3 pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
            <span class="text-slate-500 font-semibold">1 retsept umumiy tan narxi:</span>
            <span class="font-bold text-slate-900">${fmtSum(totalCost)}</span>
          </div>
          ${costPerUnit > 0 ? `
            <div class="flex justify-between items-center text-xs mt-1">
              <span class="text-indigo-600 font-bold">1 ${yieldUnit} mahsulot tan narxi:</span>
              <span class="font-black text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">${fmtSum(costPerUnit)} / ${yieldUnit}</span>
            </div>
          ` : ''}
        ` : ''}
      </div>
    </div>
    `;
  }).join('') : `
    <div class="col-span-full p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
      <div class="text-3xl mb-2">📜</div>
      <div class="text-sm font-bold text-slate-700">Hozircha hech qanday retsept kiritilmagan</div>
      <p class="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Ishlab chiqarish retseptlarini o'zingiz kiritasiz (masalan: Praynik, Keks, Non yoki boshqa mahsulotlar).</p>
      <button onclick="openModal('modalAddRecipe')" class="btn-primary text-xs font-bold px-4 py-2 mt-4 inline-flex items-center gap-1.5">
        <span>+</span> Yangi Retsept Kiritish
      </button>
    </div>
  `;
}

function deleteRecipe(id) {
  if (!confirm("Ushbu retseptni o'chirishni xohlaysizmi?")) return;
  DB.recipes = DB.recipes.filter(x => x.id !== id);
  DB.saveRecipes();
  toast('Retsept o\'chirildi');
  renderRecipes();
}

function addRecipeIngredientRow() {
  const container = document.getElementById('recipeIngredientsRows');
  if (!container) return;

  if (!DB.rawMaterials || DB.rawMaterials.length === 0) {
    toast("Avval 'Xomashyo Kirim Qilish' orqali kamida bitta xomashyo kiritishingiz kerak!", "warn");
    return;
  }

  const rowId = 'ingRow-' + uid();

  const div = document.createElement('div');
  div.id = rowId;
  div.className = 'flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200';
  div.innerHTML = `
    <select onchange="recalcRecipeCostPreview()" class="ing-select flex-1 form-input text-xs font-semibold py-1">
      ${DB.rawMaterials.map(rm => `<option value="${rm.id}" data-unit="${rm.unit}" data-name="${rm.name}" data-price="${rm.price || 0}">${rm.name} (${rm.unit}${rm.price ? ` - ${fmtSum(rm.price)}` : ''})</option>`).join('')}
    </select>
    <div class="relative w-24">
      <input type="number" step="0.001" min="0.001" oninput="recalcRecipeCostPreview()" placeholder="Miqdori" class="ing-amount w-full form-input text-xs font-bold py-1 text-center" value="1">
    </div>
    <button type="button" onclick="document.getElementById('${rowId}').remove();recalcRecipeCostPreview();" class="text-slate-400 hover:text-red-500 text-sm p-1" title="O'chirish">✕</button>
  `;
  container.appendChild(div);
  recalcRecipeCostPreview();
}

function recalcRecipeCostPreview() {
  let matCost = 0;
  document.querySelectorAll('#recipeIngredientsRows > div').forEach(r => {
    const sel = r.querySelector('.ing-select');
    const amt = parseFloat(r.querySelector('.ing-amount')?.value) || 0;
    if (sel && amt > 0) {
      const price = parseFloat(sel.selectedOptions[0]?.dataset.price) || 0;
      matCost += amt * price;
    }
  });

  const labor = parseFloat(document.getElementById('rcpLaborCost')?.value) || 0;
  const pack  = parseFloat(document.getElementById('rcpPackagingCost')?.value) || 0;
  const util  = parseFloat(document.getElementById('rcpUtilityCost')?.value) || 0;
  const other = parseFloat(document.getElementById('rcpOtherCost')?.value) || 0;
  const extraCost = labor + pack + util + other;
  const totalCost = matCost + extraCost;

  const yieldVal  = parseFloat(document.getElementById('rcpYieldKg')?.value) || 0;
  const yieldUnit = document.getElementById('rcpYieldUnit')?.value || 'kg';
  const unitCost  = yieldVal > 0 ? (totalCost / yieldVal) : 0;

  const elMat   = document.getElementById('rcpPrevMatCost');
  const elExtra = document.getElementById('rcpPrevExtraCost');
  const elTot   = document.getElementById('rcpPrevTotalCost');
  const elLbl   = document.getElementById('rcpPrevUnitLabel');
  const elUnit  = document.getElementById('rcpPrevUnitCost');

  if (elMat)   elMat.textContent = fmtSum(matCost);
  if (elExtra) elExtra.textContent = fmtSum(extraCost);
  if (elTot)   elTot.textContent = fmtSum(totalCost);
  if (elLbl)   elLbl.textContent = `1 ${yieldUnit} tayyor mahsulot tan narxi:`;
  if (elUnit)  elUnit.textContent = `${fmtSum(unitCost)} / ${yieldUnit}`;
}

function submitRecipe(e) {
  e.preventDefault();
  const name          = document.getElementById('rcpName').value.trim();
  const productId     = document.getElementById('rcpProductId')?.value || '';
  const yieldKg       = parseFloat(document.getElementById('rcpYieldKg').value) || 0;
  const yieldUnit     = document.getElementById('rcpYieldUnit')?.value || 'kg';
  const laborCost     = parseFloat(document.getElementById('rcpLaborCost')?.value) || 0;
  const packagingCost = parseFloat(document.getElementById('rcpPackagingCost')?.value) || 0;
  const utilityCost   = parseFloat(document.getElementById('rcpUtilityCost')?.value) || 0;
  const otherCost     = parseFloat(document.getElementById('rcpOtherCost')?.value) || 0;

  const rows = document.querySelectorAll('#recipeIngredientsRows > div');
  const ingredients = [];

  rows.forEach(r => {
    const sel = r.querySelector('.ing-select');
    const amt = parseFloat(r.querySelector('.ing-amount').value) || 0;
    if (sel && amt > 0) {
      const opt = sel.selectedOptions[0];
      ingredients.push({
        id: sel.value,
        name: opt.dataset.name,
        amount: amt,
        unit: opt.dataset.unit
      });
    }
  });

  if (!yieldKg || yieldKg <= 0) {
    toast('1 ta retseptdan necha kg/dona mahsulot chiqishini kiriting!', 'warn');
    return;
  }

  if (!ingredients.length) { toast('Kamida bitta xomashyo qo\'shing!', 'warn'); return; }

  DB.recipes.push({
    id: 'rec-' + uid(),
    name,
    productId,
    yieldKg,
    yieldUnit,
    laborCost,
    packagingCost,
    utilityCost,
    otherCost,
    ingredients
  });
  DB.saveRecipes();
  closeModal('modalAddRecipe');
  document.querySelector('#modalAddRecipe form').reset();
  toast(`Yangi retsept "${name}" (${yieldKg} ${yieldUnit} chiqish bilan) saqlandi! 📜`);
  renderRecipes();
  renderProductionInputs();
}

// ------------------------------------------------------------
// Kunlik Ishlab Chiqarishni Kiritish va Ombordan Avtomatik Ayirish
// ------------------------------------------------------------
let calculatedDeductions = null;

function renderProductionInputs() {
  const container = document.getElementById('productionInputsContainer');
  if (!container) return;

  calculatedDeductions = null;
  const btn = document.getElementById('btnExecuteDeduction');
  if (btn) btn.disabled = true;

  document.getElementById('productionDeductionPreview').innerHTML = `
    <span class="text-slate-400">Mahsulotlar sonini kiritib, "Xomashyo Sarfini Hisoblash" tugmasini bosing...</span>
  `;

  if (!DB.recipes.length) {
    container.innerHTML = `
      <div class="p-6 text-center bg-amber-50/50 border border-amber-200 rounded-xl">
        <div class="text-2xl mb-1">📋</div>
        <p class="font-bold text-amber-900 text-xs">Hozircha retseptlar mavjud emas.</p>
        <p class="text-[11px] text-amber-700 mt-0.5">Avval "Retseptlar" bo'limida yangi retsept kiritsangiz, kun oxirida qancha ishlab chiqarilganini shu yerda yozasiz.</p>
        <button onclick="openModal('modalAddRecipe')" class="mt-2.5 px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-bold hover:bg-amber-700 transition">
          + Yangi Retsept Qo'shish
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = DB.recipes.map(rcp => `
    <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
      <div>
        <div class="font-bold text-slate-800 text-xs">${rcp.name}</div>
        <div class="text-[11px] text-indigo-600 font-semibold mt-0.5">
          ⚖️ 1 ta retseptdan: <b>${rcp.yieldKg ? fmtNum(rcp.yieldKg) + ' kg' : 'kiritilmagan'}</b> chiqadi
        </div>
      </div>
      <div class="flex items-center gap-2">
        <input type="number" step="0.1" min="0" placeholder="0" data-recipe-id="${rcp.id}"
               class="prod-count-input w-20 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-black text-center focus:ring-2 focus:ring-indigo-500">
        <span class="text-xs font-bold text-slate-500">ta retsept</span>
      </div>
    </div>
  `).join('');
}

function previewProductionDeduction() {
  const inputs = document.querySelectorAll('.prod-count-input');
  const itemsProduced = [];
  const requiredMaterials = {}; // { rmId: { name, amount, unit, available } }
  let totalProducedKg = 0;

  inputs.forEach(inp => {
    const count = parseFloat(inp.value) || 0;
    if (count > 0) {
      const rcpId = inp.dataset.recipeId;
      const rcp = DB.recipes.find(r => r.id === rcpId);
      if (rcp) {
        const yieldKg = (rcp.yieldKg || 0) * count;
        totalProducedKg += yieldKg;
        itemsProduced.push({
          name: rcp.name,
          count,
          yieldKg,
          recipeYieldKg: rcp.yieldKg || 0
        });
        rcp.ingredients.forEach(ing => {
          if (!requiredMaterials[ing.id]) {
            const rm = DB.rawMaterials.find(m => m.id === ing.id);
            requiredMaterials[ing.id] = {
              name: ing.name,
              amount: 0,
              unit: ing.unit,
              available: rm ? rm.stock : 0
            };
          }
          requiredMaterials[ing.id].amount += ing.amount * count;
        });
      }
    }
  });

  if (!itemsProduced.length) {
    toast('Kamida 1 ta retsept sonini kiriting (masalan: 2 ta retsept)!', 'warn');
    return;
  }

  calculatedDeductions = { itemsProduced, requiredMaterials, totalProducedKg };

  // Preview Box
  let isShortage = false;
  const listHtml = Object.values(requiredMaterials).map(item => {
    const enough = item.available >= item.amount;
    if (!enough) isShortage = true;
    return `
      <li class="flex items-center justify-between py-1.5 border-b border-slate-100">
        <div>
          <span class="font-bold text-slate-800">${item.name}:</span>
          <span class="text-[11px] text-slate-400 ml-1">(Hozir omborda: ${fmtNum(item.available)} ${item.unit})</span>
        </div>
        <div class="font-black ${enough ? 'text-indigo-700' : 'text-red-600'}">
          -${fmtNum(item.amount)} ${item.unit} ${enough ? '' : '⚠️ (Yetmaydi!)'}
        </div>
      </li>
    `;
  }).join('');

  document.getElementById('productionDeductionPreview').innerHTML = `
    <div class="space-y-2">
      <div class="p-2.5 bg-indigo-50/80 border border-indigo-100 rounded-xl">
        <div class="text-xs font-black text-indigo-950">
          Chiqarilgan: ${itemsProduced.map(i => `${i.count} ta retsept "${i.name}" (${fmtNum(i.yieldKg)} kg)`).join(', ')}
        </div>
        <div class="text-xs font-bold text-indigo-600 mt-0.5">
          Jami tayyor mahsulot og'irligi: <b>${fmtNum(totalProducedKg)} kg</b>
        </div>
      </div>
      <div class="text-xs font-bold text-slate-700">Sarflanadigan xomashyolar (ombordan ayiriladi):</div>
      <ul class="text-xs">${listHtml}</ul>
      ${isShortage ? `<div class="p-2 bg-red-50 text-red-700 text-xs rounded-lg font-bold">⚠️ Diqqat: Omborda ba'zi xomashyolar yetarli emas!</div>` : ''}
    </div>
  `;

  const btn = document.getElementById('btnExecuteDeduction');
  btn.disabled = false;
}

function executeProductionDeduction() {
  if (!calculatedDeductions) return;
  const { itemsProduced, requiredMaterials, totalProducedKg } = calculatedDeductions;

  // Xomashyo omboridan ayirish
  Object.keys(requiredMaterials).forEach(rmId => {
    const req = requiredMaterials[rmId];
    const rm = DB.rawMaterials.find(m => m.id === rmId);
    if (rm) {
      rm.stock = Math.max(0, rm.stock - req.amount);
    }
  });

  // Tayyor mahsulotlar omboriga qo'shish (kg)
  let updatedProductsCount = 0;
  itemsProduced.forEach(item => {
    const rcp = DB.recipes.find(r => r.name === item.name);
    let prod = null;
    if (rcp && rcp.productId) {
      prod = DB.products.find(p => p.id === rcp.productId);
    }
    if (!prod) {
      const nm = item.name.toLowerCase();
      prod = DB.products.find(p => p.name.toLowerCase().includes(nm) || nm.includes(p.name.toLowerCase()));
    }
    if (prod) {
      prod.stockKg = (parseFloat(prod.stockKg) || 0) + (item.yieldKg || 0);
      updatedProductsCount++;
    }
  });

  // Tarixga yozish
  const consumed = Object.values(requiredMaterials).map(i => ({ name: i.name, amount: i.amount, unit: i.unit }));
  DB.productionLogs.unshift({
    id: 'prod-' + uid(),
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    items: itemsProduced,
    totalKg: totalProducedKg || 0,
    consumed
  });

  DB.saveRawMaterials();
  DB.saveProducts();
  DB.saveProductionLogs();

  toast(updatedProductsCount > 0
    ? `Xomashyolar ayirildi va ${fmtNum(totalProducedKg)} kg tayyor mahsulot omborga qo'shildi! ✅`
    : 'Xomashyolar omborxonadan avtomatik ayirildi va qoldiq yangilandi! ✅');

  renderProductionInputs();
  renderRawMaterials();
  renderFinishedStockSummary();
  renderProductsPage();
}

function renderProductionHistory() {
  const tbody = document.getElementById('productionHistoryTableBody');
  if (!tbody) return;

  tbody.innerHTML = DB.productionLogs.length ? DB.productionLogs.map(log => `
    <tr class="hover:bg-slate-50">
      <td class="py-2.5 pr-3 font-mono font-bold text-indigo-600 whitespace-nowrap">${log.date}</td>
      <td class="py-2.5 pr-3 font-bold text-slate-800 text-xs">
        <div>${log.items.map(i => `${i.count} ta retsept "${i.name}"`).join(', ')}</div>
        ${log.totalKg ? `<div class="text-[11px] text-indigo-600 font-extrabold mt-0.5">Jami: ${fmtNum(log.totalKg)} kg mahsulot</div>` : ''}
      </td>
      <td class="py-2.5 pr-3 text-xs text-slate-600">
        ${log.consumed.map(c => `<span class="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold mr-1">-${fmtNum(c.amount)} ${c.unit} ${c.name}</span>`).join(' ')}
      </td>
    </tr>
  `).join('') : `<tr><td colspan="3" class="py-6 text-center text-slate-400">Ishlab chiqarish tarixi mavjud emas</td></tr>`;
}

// ============================================================
// 10. FOYDALANUVCHILAR VA PAROLLAR
// ============================================================
function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  const q = (document.getElementById('usersSearchInput')?.value || '').toLowerCase();
  const users = DB.users.filter(u => !q || u.name.toLowerCase().includes(q) || u.phone.includes(q));

  const totalClients = DB.users.filter(u => u.role === 'klient').length;
  const totalDrivers = DB.users.filter(u => u.role === 'dastavchik').length;

  document.getElementById('usersTotalCount').textContent   = `${DB.users.length} ta`;
  document.getElementById('usersClientCount').textContent  = `${totalClients} ta`;
  document.getElementById('usersCourierCount').textContent = `${totalDrivers} ta`;

  if (!users.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400">Foydalanuvchilar topilmadi</td></tr>`;
    return;
  }

  tbody.innerHTML = users.map(u => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-2.5 pr-3 font-bold text-slate-900 text-xs">${u.name}</td>
      <td class="py-2.5 pr-3 font-mono font-semibold text-slate-700 text-xs">${u.phone}</td>
      <td class="py-2.5 pr-3">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
          u.role === 'dastavchik' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
        }">
          ${u.role === 'dastavchik' ? '🏍️ Dastavchik' : '🛒 Klient'}
        </span>
      </td>
      <td class="py-2.5 pr-3">
        <div class="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-800">
          <span id="passSpan_${u.id}" class="tracking-wider">••••••••</span>
          <button onclick="toggleUserPassDisplay('${u.id}', '${u.password}')" class="text-slate-400 hover:text-indigo-600 p-1" title="Ko'rish">
            <i class="fa-solid fa-eye text-xs"></i>
          </button>
          <button onclick="navigator.clipboard.writeText('${u.password}');toast('Parol nusxalandi!')" class="text-slate-400 hover:text-indigo-600 p-1" title="Nusxalash">
            <i class="fa-regular fa-copy text-xs"></i>
          </button>
        </div>
      </td>
      <td class="py-2.5 pr-3 text-slate-400 text-[11px]">${u.createdAt || '—'}</td>
      <td class="py-2.5 text-right">
        <div class="flex items-center justify-end gap-2">
          <button onclick="openEditUserPassModal('${u.id}')" class="px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs">
            <i class="fa-solid fa-key text-[10px]"></i>
            <span>Parol</span>
          </button>
          <button onclick="deleteUserAccount('${u.id}')" class="px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs">
            <i class="fa-solid fa-trash-can text-[10px]"></i>
            <span>O'chirish</span>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function toggleUserPassDisplay(userId, realPass) {
  const span = document.getElementById(`passSpan_${userId}`);
  if (!span) return;
  if (span.textContent === '••••••••') {
    span.textContent = realPass;
    span.classList.add('text-indigo-700');
  } else {
    span.textContent = '••••••••';
    span.classList.remove('text-indigo-700');
  }
}

function openEditUserPassModal(userId) {
  const u = DB.users.find(x => x.id === userId);
  if (!u) return;
  document.getElementById('editUserPassId').value = u.id;
  document.getElementById('editUserPassName').textContent = `${u.name} (${u.phone})`;
  document.getElementById('editUserNewPass').value = u.password;
  openModal('modalEditUserPass');
}

function saveUserNewPassword() {
  const id = document.getElementById('editUserPassId').value;
  const newPass = document.getElementById('editUserNewPass').value.trim();
  if (!newPass) { toast('Parol bo\'sh bo\'lishi mumkin emas!', 'warn'); return; }

  const idx = DB.users.findIndex(x => x.id === id);
  if (idx !== -1) {
    DB.users[idx].password = newPass;
    DB.saveUsers();
    closeModal('modalEditUserPass');
    toast('Foydalanuvchi paroli yangilandi! ✅');
    renderUsersTable();
  }
}

function deleteUserAccount(userId) {
  const u = DB.users.find(x => x.id === userId);
  if (!u) return;
  if (!confirm(`Haqiqatan ham "${u.name}" (${u.phone}) akkauntini butunlay o'chirmoqchimisiz?`)) return;
  DB.users = DB.users.filter(x => x.id !== userId);
  DB.saveUsers();
  toast(`"${u.name}" akkaunti muvaffaqiyatli o'chirildi! 🗑️`, 'warn');
  renderUsersTable();
}

// ============================================================
// 11. ADMIN DASHBOARD
// ============================================================
let salesChartInst = null;

function renderDashboard() {
  const orders = DB.orders;
  const totalSales    = orders.reduce((s, o) => s + (o.subtotal || 0), 0);
  const totalDiscount = orders.reduce((s, o) => s + (o.totalDiscount || 0), 0);
  const netRevenue    = orders.reduce((s, o) => s + (o.finalAmount || 0), 0);
  const totalCost     = orders.reduce((s, o) => s + (o.totalCostPrice || 0), 0);
  const netProfit     = Math.max(0, netRevenue - totalCost);

  document.getElementById('kpiTotalSales').textContent = fmt(totalSales);
  document.getElementById('kpiNetRevenue').textContent = fmt(netRevenue);
  document.getElementById('kpiDiscounts').textContent  = fmt(totalDiscount);
  document.getElementById('kpiNetProfit').textContent  = fmt(netProfit);

  const tbody = document.getElementById('recentOrdersBody');
  if (tbody) {
    const recent = [...orders].reverse().slice(0, 5);
    tbody.innerHTML = recent.length ? recent.map(o => `
      <tr>
        <td class="py-2 pr-3 font-mono font-bold text-indigo-600">${o.id}</td>
        <td class="py-2 pr-3 font-semibold text-slate-800">${o.customerName}</td>
        <td class="py-2 pr-3 admin-cost-col text-amber-700 font-bold">${fmt(o.totalCostPrice || 0)}</td>
        <td class="py-2 pr-3 font-bold text-slate-900">${fmt(o.finalAmount)}</td>
        <td class="py-2 pr-3 admin-cost-col text-emerald-700 font-bold">${fmt(Math.max(0, (o.finalAmount || 0) - (o.totalCostPrice || 0)))}</td>
        <td class="py-2 pr-3 text-slate-500">${o.courierName || '—'}</td>
        <td class="py-2">${statusBadge(o.status)}</td>
      </tr>
    `).join('') : `<tr><td colspan="7" class="py-6 text-center text-slate-400">Buyurtmalar mavjud emas</td></tr>`;
  }

  const ctx = document.getElementById('salesChart');
  if (ctx) {
    if (salesChartInst) salesChartInst.destroy();
    const days = [];
    const salesData = [];
    const profitData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().slice(0, 10);
      days.push(d.toLocaleDateString('uz', { weekday: 'short' }));
      const dayOrders = orders.filter(o => o.createdAt && o.createdAt.startsWith(dStr));
      const daySales  = dayOrders.reduce((s, o) => s + (o.finalAmount || 0), 0);
      const dayCost   = dayOrders.reduce((s, o) => s + (o.totalCostPrice || 0), 0);
      salesData.push(daySales);
      profitData.push(Math.max(0, daySales - dayCost));
    }
    salesChartInst = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [
          { label: "Sof Tushum", data: salesData, backgroundColor: '#6366f1', borderRadius: 6 },
          { label: "Sof Foyda", data: profitData, backgroundColor: '#10b981', borderRadius: 6 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { boxWidth: 10, font: { size: 10 } } } },
        scales: {
          y: { ticks: { callback: v => v >= 1000000 ? (v/1000000).toFixed(1)+'M' : (v/1000)+'K' }, grid: { color: '#f1f5f9' } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}

// ============================================================
// 12. DASTAVCHIK OYNASI
// ============================================================
function renderDriverHome() {
  const u = DB.current;
  document.getElementById('driverCash').textContent = fmt(u.cashOnHand || 0);
  document.getElementById('driverCard').textContent = fmt(u.cardOnHand || 0);

  // 1. Hamma kuryerlarga ko'rinadigan ochiq buyurtmalar (kim birinchi bossa usha oladi)
  const openOrders = DB.orders.filter(o => !o.courierId && o.status === 'pending');
  const openBadge = document.getElementById('driverOpenOrdersBadge');
  const openContainer = document.getElementById('driverOpenOrdersList');
  if (openBadge) openBadge.textContent = `${openOrders.length} ta`;
  if (openContainer) {
    if (!openOrders.length) {
      openContainer.innerHTML = `<div class="text-center py-4 text-slate-400 text-xs">Hozircha yangi ochiq buyurtma yo'q</div>`;
    } else {
      openContainer.innerHTML = openOrders.map(o => `
        <div class="border border-amber-200 rounded-xl p-3.5 bg-white shadow-sm">
          <div class="flex items-start justify-between gap-2 mb-2">
            <div>
              <span class="font-mono font-bold text-xs text-indigo-600">${o.id}</span>
              <span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Yangi zakaz</span>
              <div class="font-bold text-slate-900 text-sm mt-0.5">${o.customerName}</div>
              <div class="text-xs text-slate-500">${o.customerPhone}</div>
              <div class="text-xs text-slate-500 mt-0.5">📍 ${o.region || '—'}, ${o.address || ''}</div>
              <div class="text-[11px] text-slate-400 mt-1">${(o.items || []).map(i => `${i.name} × ${i.qty}`).join(', ')}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-black text-sm text-emerald-700">${fmt(o.finalAmount)}</div>
              <div class="text-[10px] uppercase font-bold text-slate-400 mt-0.5">${o.paymentMethod || 'cash'}</div>
            </div>
          </div>
          <button onclick="claimOpenOrder('${o.id}')"
            class="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition shadow flex items-center justify-center gap-1.5">
            <i class="fa-solid fa-bolt"></i> <span>Qabul Qilish (Olish)</span>
          </button>
        </div>
      `).join('');
    }
  }

  // 2. Menga biriktirilgan buyurtmalar
  const myOrders = DB.orders.filter(o => o.courierId === u.id);
  const container = document.getElementById('driverOrdersList');

  if (!myOrders.length) {
    container.innerHTML = `<div class="text-center py-8 text-slate-400 text-sm">Hozircha biriktirilgan buyurtma yo'q</div>`;
    return;
  }

  container.innerHTML = myOrders.map(o => `
    <div class="border border-slate-200 rounded-xl p-4 hover:border-indigo-200 transition bg-white">
      <div class="flex items-start justify-between gap-2 mb-2">
        <div>
          <span class="font-mono font-bold text-xs text-indigo-600">${o.id}</span>
          <div class="font-bold text-slate-900 text-sm mt-0.5">${o.customerName}</div>
          <div class="text-xs text-slate-500">${o.customerPhone}</div>
          <div class="text-xs text-slate-400 mt-0.5">📍 ${o.region}, ${o.address}</div>
        </div>
        <div class="text-right">
          ${statusBadge(o.status)}
          <div class="font-black text-sm text-slate-900 mt-1">${fmt(o.finalAmount)}</div>
        </div>
      </div>
      <div class="flex gap-2 mt-2">
        <button onclick="openRouteModal('${o.id}')"
          class="flex-1 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1">
          <i class="fa-solid fa-map-location-dot"></i> <span>Google Xarita</span>
        </button>
        ${o.status !== 'delivered' ? `
          <button onclick="markDelivered('${o.id}')"
            class="flex-1 py-1.5 bg-green-600 text-white hover:bg-green-700 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1">
            <i class="fa-solid fa-check"></i> <span>Yetkazildi</span>
          </button>
        ` : ''}
        <button onclick="openReceiptModal('${o.id}')" class="p-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg text-xs">🧾</button>
      </div>
    </div>
  `).join('');
}

async function claimOpenOrder(orderId) {
  // Avval serverdan eng oxirgi holatni tekshiramiz — boshqa kuryer olib qo'ymaganmi
  await DB.loadFromServer();
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) { toast('Buyurtma topilmadi!', 'err'); renderDriverHome(); return; }

  if (o.courierId && o.courierId !== DB.current.id) {
    toast(`Kechirasiz, bu buyurtmani allaqachon ${o.courierName || 'boshqa kuryer'} olib bo'ldi!`, 'warn');
    renderDriverHome();
    return;
  }

  o.courierId = DB.current.id;
  o.courierName = DB.current.name;
  o.status = 'on_way';
  o.claimedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');

  DB.saveOrders();
  await DB.syncToServerNow();
  toast(`Buyurtma #${o.id} sizga biriktirildi! 🏍️`);
  renderDriverHome();
}

function markDelivered(orderId) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;
  o.status = 'delivered';
  o.isSettled = false;
  o.deliveredAt = new Date().toISOString().slice(0, 16).replace('T', ' ');

  const courier = DB.current.role === 'dastavchik' ? DB.current : DB.users.find(u => u.id === o.courierId);
  if (courier) {
    if (o.paymentMethod === 'cash') courier.cashOnHand = (courier.cashOnHand || 0) + o.finalAmount;
    else courier.cardOnHand = (courier.cardOnHand || 0) + o.finalAmount;

    if (DB.current.id === courier.id) DB.saveCurrent();
    const idx = DB.users.findIndex(u => u.id === courier.id);
    if (idx !== -1) { DB.users[idx] = courier; DB.saveUsers(); }
  }

  // Admin uchun xabar qoldirish — dastavchik topshirdi, qancha pul bor
  if (!DB.adminNotifications) DB.adminNotifications = [];
  const courierName = courier ? courier.name : (o.courierName || 'Dastavchik');
  const totalHeld = courier ? ((courier.cashOnHand || 0) + (courier.cardOnHand || 0)) : o.finalAmount;
  DB.adminNotifications.push({
    id: 'notif-' + uid(),
    type: 'delivery',
    orderId: o.id,
    courierId: courier ? courier.id : null,
    courierName,
    amount: o.finalAmount,
    paymentMethod: o.paymentMethod,
    totalOnHand: totalHeld,
    customerName: o.customerName,
    createdAt: o.deliveredAt,
    isRead: false
  });
  LS.set('umid_admin_notifications', DB.adminNotifications);

  DB.saveOrders();
  DB.syncToServer();
  toast(`Buyurtma yetkazildi deb belgilandi! ✅ Admin xabardor qilindi.`);
  renderDriverHome();
}

// ============================================================
// 13. KLIENT OYNASI VA SAVATCHA
// ============================================================
let cart = [];

function renderClientHome() {
  renderClientCatalog();
  renderClientOrders();
  updateCartBadge();
}

function getProductPackPrice(p, pack) {
  const basePrice = pack ? (parseFloat(pack.price) || (p.price * (parseFloat(pack.weightKg) || 1))) : p.price;
  if (!p.discountVal || p.discountVal <= 0) return basePrice;
  const disc = p.discountType === 'percent' ? (basePrice * p.discountVal / 100) : p.discountVal;
  return Math.max(0, basePrice - disc);
}

function renderClientCatalog() {
  const grid = document.getElementById('clientProductGrid');
  if (!grid) return;
  const q = (document.getElementById('clientSearch')?.value || '').toLowerCase();
  const prods = DB.products.filter(p => !q || p.name.toLowerCase().includes(q));

  grid.innerHTML = prods.length ? prods.map(p => {
    const packs = p.packagings || [];
    const firstPack = packs[0] || null;
    const baseDisplayPrice = firstPack ? (parseFloat(firstPack.price) || p.price * (parseFloat(firstPack.weightKg) || 1)) : p.price;
    const finalPrice = getProductPackPrice(p, firstPack);
    const hasDisc = finalPrice < baseDisplayPrice;
    const stockKg = parseFloat(p.stockKg) || 0;
    const img = (p.images && p.images[0]) ? `<img src="${p.images[0]}" class="w-full h-32 object-cover">` :
                `<div class="w-full h-32 bg-slate-100 flex items-center justify-center text-3xl">📦</div>`;
    return `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col justify-between">
        <div>
          <div class="relative">
            ${img}
            ${p.discountVal > 0 ? `<span class="absolute top-1.5 right-1.5 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow">
              -${p.discountVal}${p.discountType==='percent'?'%':' so\'m'}
            </span>` : ''}
            ${stockKg > 0 ? `<span class="absolute bottom-1.5 left-1.5 bg-emerald-600/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow">
              Omborda: ${fmtNum(stockKg)} kg
            </span>` : ''}
          </div>
          <div class="p-3">
            <h4 class="font-bold text-slate-800 text-xs line-clamp-2 mb-1">${p.name}</h4>
            ${packs.length ? `
              <select id="clientPack_${p.id}" onchange="onClientPackChange('${p.id}')" class="w-full mb-2 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 focus:outline-none">
                ${packs.map(pk => `<option value="${pk.id}">${pk.label} (${fmtNum(pk.weightKg)} kg)</option>`).join('')}
              </select>
            ` : ''}
            <div class="flex items-baseline gap-1.5 mb-2" id="clientPriceBox_${p.id}">
              <span class="text-sm font-black text-indigo-700">${fmt(finalPrice)}</span>
              ${hasDisc ? `<span class="text-[10px] text-slate-400 line-through">${fmt(baseDisplayPrice)}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="p-3 pt-0">
          <div class="flex items-center gap-1.5">
            <div class="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
              <button onclick="adjustCartQty('${p.id}', -1)" class="px-2 py-1 text-slate-600 hover:bg-slate-200 text-sm font-bold">−</button>
              <span id="clientQty_${p.id}" class="px-2 text-xs font-bold text-slate-800">1</span>
              <button onclick="adjustCartQty('${p.id}', 1)"  class="px-2 py-1 text-slate-600 hover:bg-slate-200 text-sm font-bold">+</button>
            </div>
            <button onclick="addToCart('${p.id}')" class="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition shadow-xs">
              Savatchaga
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('') : `<div class="col-span-full text-center py-10 text-slate-400">Mahsulotlar mavjud emas</div>`;
}

function onClientPackChange(prodId) {
  const p = DB.products.find(x => x.id === prodId);
  if (!p) return;
  const sel = document.getElementById(`clientPack_${prodId}`);
  const pack = (p.packagings || []).find(pk => pk.id === sel?.value) || null;
  const baseDisplayPrice = pack ? (parseFloat(pack.price) || p.price * (parseFloat(pack.weightKg) || 1)) : p.price;
  const finalPrice = getProductPackPrice(p, pack);
  const hasDisc = finalPrice < baseDisplayPrice;
  const box = document.getElementById(`clientPriceBox_${prodId}`);
  if (box) {
    box.innerHTML = `
      <span class="text-sm font-black text-indigo-700">${fmt(finalPrice)}</span>
      ${hasDisc ? `<span class="text-[10px] text-slate-400 line-through">${fmt(baseDisplayPrice)}</span>` : ''}
    `;
  }
}

function adjustCartQty(prodId, delta) {
  const el = document.getElementById(`clientQty_${prodId}`);
  if (!el) return;
  let val = parseInt(el.textContent) + delta;
  if (val < 1) val = 1;
  el.textContent = val;
}

function addToCart(prodId) {
  const p = DB.products.find(x => x.id === prodId);
  if (!p) return;
  const qtyEl = document.getElementById(`clientQty_${prodId}`);
  const qty = qtyEl ? parseInt(qtyEl.textContent) : 1;
  const packSel = document.getElementById(`clientPack_${prodId}`);
  const pack = packSel ? (p.packagings || []).find(pk => pk.id === packSel.value) : null;
  const packId = pack ? pack.id : '';
  const packLabel = pack ? pack.label : '1 kg';
  const packWeightKg = pack ? (parseFloat(pack.weightKg) || 1) : 1;
  const packBasePrice = pack ? (parseFloat(pack.price) || p.price * packWeightKg) : p.price;

  const existing = cart.find(i => i.product.id === prodId && (i.packId || '') === packId);
  if (existing) existing.qty += qty;
  else cart.push({ product: p, qty, packId, packLabel, packWeightKg, packBasePrice });

  updateCartBadge();
  toast(`"${p.name} (${packLabel})" (${qty} ta) savatchaga qo'shildi!`);
}

function updateCartBadge() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = total;
}

function openCartDrawer() {
  if (!cart.length) { toast('Savatcha bo\'sh. Mahsulot tanlang!', 'warn'); return; }
  renderCartDrawer();
  document.getElementById('cartDrawer').classList.remove('hidden');
}

function closeCartDrawer() {
  document.getElementById('cartDrawer').classList.add('hidden');
}

function renderCartDrawer() {
  const container = document.getElementById('cartItemsContainer');
  let total = 0;
  container.innerHTML = cart.map((item, idx) => {
    const packObj = item.packId ? { price: item.packBasePrice, weightKg: item.packWeightKg } : null;
    const unitPrice = getProductPackPrice(item.product, packObj);
    const lineTotal = unitPrice * item.qty;
    total += lineTotal;
    return `
      <div class="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
        <div class="w-12 h-12 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
          ${item.product.images && item.product.images[0] ?
            `<img src="${item.product.images[0]}" class="w-full h-full object-cover">` :
            `<div class="w-full h-full flex items-center justify-center text-xl">📦</div>`
          }
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-xs font-bold text-slate-800 truncate">${item.product.name}</div>
          <div class="text-[10px] text-slate-500 font-semibold">${item.packLabel || '1 kg'}</div>
          <div class="text-xs text-indigo-700 font-black">${fmt(unitPrice)} × ${item.qty} = ${fmt(lineTotal)}</div>
        </div>
        <div class="flex items-center gap-1 flex-shrink-0">
          <button onclick="cartChangeQty(${idx},-1)" class="w-6 h-6 bg-white border border-slate-200 rounded text-slate-600 font-bold text-sm hover:bg-red-50">−</button>
          <span class="text-xs font-black w-5 text-center">${item.qty}</span>
          <button onclick="cartChangeQty(${idx},1)"  class="w-6 h-6 bg-white border border-slate-200 rounded text-slate-600 font-bold text-sm hover:bg-green-50">+</button>
        </div>
      </div>
    `;
  }).join('');
  document.getElementById('cartTotalPrice').textContent = fmt(total);
}

function cartChangeQty(idx, delta) {
  if (delta < 0 && cart[idx].qty <= 1) cart.splice(idx, 1);
  else cart[idx].qty += delta;
  updateCartBadge();
  if (!cart.length) { closeCartDrawer(); return; }
  renderCartDrawer();
}

function checkoutFromCart() {
  closeCartDrawer();
  openOrderModal();
  setTimeout(() => {
    clearOrderItems();
    cart.forEach(item => addItemRowWithData(item.product.id, item.qty, item.packId || ''));
    recalc();
  }, 300);
}

function renderClientOrders() {
  const u = DB.current;
  const tbody = document.getElementById('clientOrderHistory');
  if (!tbody) return;
  const myOrders = DB.orders.filter(o => o.clientId === u.id || o.customerPhone === u.phone);
  tbody.innerHTML = myOrders.length ? myOrders.map(o => `
    <tr>
      <td class="py-2 pr-3 font-mono font-bold text-indigo-600">${o.id}</td>
      <td class="py-2 pr-3 text-slate-500">${o.createdAt}</td>
      <td class="py-2 pr-3 font-bold text-slate-900">${fmt(o.finalAmount)}</td>
      <td class="py-2">${statusBadge(o.status)}</td>
    </tr>
  `).join('') : `<tr><td colspan="4" class="py-6 text-center text-slate-400">Buyurtmalar mavjud emas</td></tr>`;
}

// ============================================================
// 14. MAHSULOTLAR
// ============================================================
function getProductDiscount(p) {
  if (!p.discountVal || p.discountVal <= 0) return 0;
  if (p.discountType === 'percent') return p.price * p.discountVal / 100;
  return p.discountVal;
}

function renderProductsPage() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const q = (document.getElementById('productSearch')?.value || '').toLowerCase();
  const prods = DB.products.filter(p => !q || p.name.toLowerCase().includes(q));
  const isAdmin = DB.current?.role === 'admin';

  const adminBtn = document.getElementById('adminProductBtn');
  if (adminBtn) adminBtn.style.display = isAdmin ? 'block' : 'none';

  grid.innerHTML = prods.length ? prods.map(p => {
    const disc = getProductDiscount(p);
    const finalPrice = Math.max(0, p.price - disc);
    const imgs = p.images || [];
    const stockKg = parseFloat(p.stockKg) || 0;
    const packs = p.packagings || [];
    return `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition group flex flex-col justify-between">
        <div>
          <div class="relative h-32 bg-slate-100 overflow-hidden">
            ${imgs[0] ? `<img src="${imgs[0]}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">` :
                        `<div class="w-full h-full flex items-center justify-center text-4xl text-slate-300">📦</div>`}
            ${disc > 0 ? `<span class="absolute top-2 right-2 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow">
              -${p.discountVal}${p.discountType==='percent'?'%':' so\'m'}
            </span>` : ''}
            <span class="absolute bottom-2 left-2 ${stockKg <= 5 ? 'bg-amber-600/90' : 'bg-emerald-600/90'} text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
              Omborda: ${fmtNum(stockKg)} kg
            </span>
          </div>
          <div class="p-3">
            <h4 class="font-bold text-slate-800 text-xs line-clamp-2 mb-1">${p.name}</h4>

            ${isAdmin ? `
              <div class="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-semibold inline-block mb-1">
                Tan narx: ${fmt(p.buyPrice || 0)}
              </div>
            ` : ''}

            <div class="flex items-baseline gap-1 mt-1">
              <span class="text-sm font-black text-indigo-700">${fmt(finalPrice)}</span>
              <span class="text-[10px] text-slate-400">/ kg</span>
              ${disc > 0 ? `<span class="text-[10px] text-slate-400 line-through">${fmt(p.price)}</span>` : ''}
            </div>

            ${packs.length ? `
              <div class="mt-2 flex flex-wrap gap-1">
                ${packs.map(pk => `<span class="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-1.5 py-0.5 rounded font-bold">${pk.label}: ${fmt(pk.price)}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        </div>

        ${isAdmin ? `
          <div class="p-3 pt-0 flex gap-1 mt-2">
            <button onclick="editProduct('${p.id}')" class="flex-1 py-1 bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 rounded-lg text-[11px] font-bold transition">✏️ Tahrir</button>
            <button onclick="deleteProduct('${p.id}')" class="py-1 px-2 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg text-[11px] font-bold transition">🗑️</button>
          </div>
        ` : ''}
      </div>
    `;
  }).join('') : `<div class="col-span-full text-center py-12 text-slate-400">Mahsulotlar mavjud emas</div>`;
}

function addProductPackagingRow(label = '', weightKg = '', price = '', id = '') {
  const container = document.getElementById('productPackagingRows');
  if (!container) return;
  const rowId = 'packRow-' + uid();
  const packId = id || ('pk-' + uid());

  const div = document.createElement('div');
  div.id = rowId;
  div.dataset.packId = packId;
  div.className = 'grid grid-cols-12 gap-1.5 items-center bg-white p-2 rounded-xl border border-slate-200';
  div.innerHTML = `
    <input type="text" placeholder="Nomi (500g paket)" value="${label}" class="pack-label col-span-4 form-input py-1 text-xs font-semibold">
    <input type="number" step="0.01" min="0.01" placeholder="Og'irlik (kg: 0.5)" value="${weightKg}" oninput="onPackagingWeightChange('${rowId}')" class="pack-weight col-span-4 form-input py-1 text-xs font-bold text-center">
    <input type="number" min="0" placeholder="Narxi (so'm)" value="${price}" class="pack-price col-span-3 form-input py-1 text-xs font-bold text-emerald-700">
    <button type="button" onclick="document.getElementById('${rowId}').remove()" class="col-span-1 text-slate-400 hover:text-red-500 text-sm font-bold text-center">✕</button>
  `;
  container.appendChild(div);
}

function onPackagingWeightChange(rowId) {
  const row = document.getElementById(rowId);
  if (!row) return;
  const weight = parseFloat(row.querySelector('.pack-weight')?.value) || 0;
  const priceEl = row.querySelector('.pack-price');
  const basePrice = parseFloat(document.getElementById('pPrice')?.value) || 0;
  if (weight > 0 && basePrice > 0 && priceEl && !priceEl.dataset.manual) {
    priceEl.value = Math.round(basePrice * weight);
  }
}

function openProductModal(productId = null) {
  document.getElementById('editProdId').value = '';
  document.getElementById('pName').value = '';
  document.getElementById('pBuyPrice').value = '';
  document.getElementById('pPrice').value = '';
  if (document.getElementById('pStockKg')) document.getElementById('pStockKg').value = '0';
  document.getElementById('pDiscountVal').value = '0';
  document.getElementById('pDiscountType').value = 'percent';
  document.getElementById('productModalTitle').textContent = 'Yangi Tovar Qo\'shish';
  const packRows = document.getElementById('productPackagingRows');
  if (packRows) packRows.innerHTML = '';

  ['1','2','3'].forEach(n => {
    const prev = document.getElementById('imgPreview'+n);
    const plac = document.getElementById('imgPlaceholder'+n);
    const inp  = document.getElementById('imgInput'+n);
    if (prev) { prev.src=''; prev.classList.add('hidden'); }
    if (plac) plac.classList.remove('hidden');
    if (inp)  inp.value = '';
  });

  if (productId) {
    const p = DB.products.find(x => x.id === productId);
    if (p) {
      document.getElementById('editProdId').value = p.id;
      document.getElementById('pName').value = p.name;
      document.getElementById('pBuyPrice').value = p.buyPrice || 0;
      document.getElementById('pPrice').value = p.price;
      if (document.getElementById('pStockKg')) document.getElementById('pStockKg').value = p.stockKg || 0;
      document.getElementById('pDiscountVal').value = p.discountVal || 0;
      document.getElementById('pDiscountType').value = p.discountType || 'percent';
      document.getElementById('productModalTitle').textContent = 'Tovarni Tahrirlash';
      (p.packagings || []).forEach(pk => addProductPackagingRow(pk.label, pk.weightKg, pk.price, pk.id));

      (p.images || []).forEach((imgSrc, i) => {
        const prev = document.getElementById('imgPreview' + (i+1));
        const plac = document.getElementById('imgPlaceholder' + (i+1));
        if (prev && imgSrc) { prev.src = imgSrc; prev.classList.remove('hidden'); }
        if (plac && imgSrc)  plac.classList.add('hidden');
      });
    }
  }
  openModal('productModal');
}

function editProduct(id) { openProductModal(id); }

function deleteProduct(id) {
  if (!confirm("Ushbu tovarni o'chirishni tasdiqlaysizmi?")) return;
  DB.products = DB.products.filter(p => p.id !== id);
  DB.saveProducts();
  toast("Tovar o'chirildi");
  renderProductsPage();
}

function previewImg(input, previewId, placeholderId) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  if (file.size > 2 * 1024 * 1024) {
    toast('Rasm hajmi 2MB dan oshmasin!', 'warn');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    const prev = document.getElementById(previewId);
    const plac = document.getElementById(placeholderId);
    if (prev) { prev.src = e.target.result; prev.classList.remove('hidden'); }
    if (plac) plac.classList.add('hidden');
  };
  reader.readAsDataURL(file);
}

async function getImgBase64(inputId) {
  const inp = document.getElementById(inputId);
  if (!inp || !inp.files || !inp.files[0]) return null;
  return new Promise(res => {
    const r = new FileReader();
    r.onload = e => res(e.target.result);
    r.readAsDataURL(inp.files[0]);
  });
}

async function submitProduct(e) {
  e.preventDefault();
  const name     = document.getElementById('pName').value.trim();
  const buyPrice = parseFloat(document.getElementById('pBuyPrice').value) || 0;
  const price    = parseFloat(document.getElementById('pPrice').value) || 0;
  const stockKg  = parseFloat(document.getElementById('pStockKg')?.value) || 0;
  const discVal  = parseFloat(document.getElementById('pDiscountVal').value) || 0;
  const discType = document.getElementById('pDiscountType').value;
  const editId   = document.getElementById('editProdId').value;

  const packagings = [];
  document.querySelectorAll('#productPackagingRows > div').forEach(row => {
    const label    = row.querySelector('.pack-label')?.value.trim();
    const weightKg = parseFloat(row.querySelector('.pack-weight')?.value) || 0;
    const pkPrice  = parseFloat(row.querySelector('.pack-price')?.value) || Math.round(price * weightKg);
    if (label && weightKg > 0) {
      packagings.push({
        id: row.dataset.packId || ('pk-' + uid()),
        label,
        weightKg,
        price: pkPrice
      });
    }
  });

  const img1 = await getImgBase64('imgInput1');
  const img2 = await getImgBase64('imgInput2');
  const img3 = await getImgBase64('imgInput3');

  let images = [];
  if (editId) {
    const existing = DB.products.find(p => p.id === editId);
    images = existing ? [...(existing.images || [])] : [];
  }

  if (img1) images[0] = img1;
  if (img2) images[1] = img2;
  if (img3) images[2] = img3;
  images = images.filter(Boolean);

  if (editId) {
    const idx = DB.products.findIndex(p => p.id === editId);
    if (idx !== -1) {
      DB.products[idx] = { ...DB.products[idx], name, buyPrice, price, stockKg, packagings, discountVal: discVal, discountType: discType, images };
      toast('Tovar yangilandi! ✅');
    }
  } else {
    DB.products.push({ id: 'p-' + uid(), name, buyPrice, price, stockKg, packagings, discountVal: discVal, discountType: discType, images, createdAt: new Date().toISOString().slice(0, 10) });
    toast('Yangi tovar qo\'shildi! 📦');
  }

  DB.saveProducts();
  closeModal('productModal');
  renderProductsPage();
  renderFinishedStockSummary();
}

// ============================================================
// 15. BUYURTMALAR
// ============================================================
let oMap = null, oMarker = null;
let currentRouteOrder = null;

function renderOrdersPage() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;
  const u = DB.current;
  const isAdmin = u.role === 'admin';
  const q = (document.getElementById('orderSearch')?.value || '').toLowerCase();
  const statusF = document.getElementById('orderStatusFilter')?.value || '';

  let orders = DB.orders;
  if (u.role === 'dastavchik') orders = orders.filter(o => o.courierId === u.id);
  if (u.role === 'klient')     orders = orders.filter(o => o.clientId === u.id || o.customerPhone === u.phone);
  if (q) orders = orders.filter(o => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q));
  if (statusF) orders = orders.filter(o => o.status === statusF);

  document.querySelectorAll('.admin-cost-col').forEach(el => {
    el.style.display = isAdmin ? '' : 'none';
  });

  tbody.innerHTML = orders.length ? orders.map(o => {
    const netProfit = Math.max(0, (o.finalAmount || 0) - (o.totalCostPrice || 0));
    return `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2 pr-3 font-mono font-bold text-indigo-600">${o.id}</td>
        <td class="py-2 pr-3 text-slate-500 whitespace-nowrap">${o.createdAt}</td>
        <td class="py-2 pr-3">
          <div class="font-bold text-slate-800 text-xs">${o.customerName}</div>
          <div class="text-[11px] text-slate-400">${o.customerPhone}</div>
        </td>
        <td class="py-2 pr-3 admin-cost-col text-amber-700 font-bold text-xs" style="${isAdmin ? '' : 'display:none;'}">
          ${fmt(o.totalCostPrice || 0)}
        </td>
        <td class="py-2 pr-3 font-semibold text-slate-800 text-xs">${fmt(o.subtotal)}</td>
        <td class="py-2 pr-3 text-xs font-semibold text-amber-600">-${fmt(o.totalDiscount || 0)}</td>
        <td class="py-2 pr-3 font-black text-slate-900 text-xs">${fmt(o.finalAmount)}</td>
        <td class="py-2 pr-3 admin-cost-col font-black text-emerald-700 text-xs" style="${isAdmin ? '' : 'display:none;'}">
          ${fmt(netProfit)}
        </td>
        <td class="py-2 pr-3 text-xs text-slate-500">${o.courierName || '—'}</td>
        <td class="py-2 pr-3">${statusBadge(o.status)}</td>
        <td class="py-2 text-right">
          <div class="flex items-center justify-end gap-1">
            <button onclick="openReceiptModal('${o.id}')" class="p-1 text-slate-500 hover:text-indigo-600 text-xs" title="Chek">🧾</button>
            ${isAdmin ? `
              <select onchange="changeStatus('${o.id}',this.value)" class="text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-1 py-0.5">
                <option value="pending"   ${o.status==='pending'  ?'selected':''}>Kutilmoqda</option>
                <option value="on_way"    ${o.status==='on_way'   ?'selected':''}>Yo'lda</option>
                <option value="delivered" ${o.status==='delivered'?'selected':''}>Yetkazildi</option>
                <option value="cancelled" ${o.status==='cancelled'?'selected':''}>Bekor</option>
              </select>
            ` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('') : `<tr><td colspan="11" class="py-8 text-center text-slate-400">Buyurtmalar mavjud emas</td></tr>`;
}

function changeStatus(orderId, newStatus) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;
  o.status = newStatus;
  DB.saveOrders();
  toast('Holat o\'zgartirildi!');
  renderOrdersPage();
}

function openOrderModal() {
  openModal('orderModal');

  const isAdmin = DB.current?.role === 'admin';
  document.querySelectorAll('.admin-cost-col').forEach(el => {
    el.style.display = isAdmin ? '' : 'none';
  });

  const dl = document.getElementById('custList');
  if (dl) dl.innerHTML = DB.customers.map(c => `<option value="${c.name}">`).join('');

  // Hudud datalist — avval kiritilgan barcha hududlarni yig'ib to'ldirish
  const regionDl = document.getElementById('regionDatalist');
  if (regionDl) {
    const usedRegions = [...new Set([
      ...DB.orders.map(o => o.region),
      ...DB.customers.map(c => c.region)
    ].filter(Boolean))];
    regionDl.innerHTML = usedRegions.map(r => `<option value="${r}">`).join('');
  }

  const couriers = DB.users.filter(u => u.role === 'dastavchik');
  const sel = document.getElementById('oCourierId');
  if (sel) {
    if (DB.current.role === 'dastavchik') {
      sel.innerHTML = `<option value="${DB.current.id}">${DB.current.name}</option>`;
      sel.disabled = true;
      document.getElementById('courierLimitHint').textContent = `Sizning limitingiz: ${DB.current.courierDiscountLimit}%`;
    } else {
      sel.disabled = false;
      sel.innerHTML = `<option value="">— Dastavchikni tanlang —</option>` + couriers.map(c =>
        `<option value="${c.id}">${c.name} (limit: ${c.courierDiscountLimit}%)</option>`
      ).join('');
    }
  }

  clearOrderItems();
  if (DB.products.length) addItemRow(DB.products[0].id);
  else addItemRow();
  recalc();

  setTimeout(() => initOrderMap(), 250);
}

function initOrderMap(lat = 41.3111, lng = 69.2797) {
  const el = document.getElementById('orderMapPicker');
  if (!el) return;
  if (oMap) { oMap.remove(); oMap = null; }

  oMap = L.map('orderMapPicker').setView([lat, lng], 13);
  L.tileLayer(GOOGLE_TILES, GOOGLE_TILE_OPTIONS).addTo(oMap);

  oMarker = L.marker([lat, lng], { draggable: true }).addTo(oMap);
  oMarker.on('dragend', e => updateCoordLabel(e.target.getLatLng()));
  oMap.on('click', e => { oMarker.setLatLng(e.latlng); updateCoordLabel(e.latlng); });
  oMap.invalidateSize();
}

function updateCoordLabel(latlng) {
  const el = document.getElementById('oCoordLabel');
  if (el) el.textContent = `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`;
}

function getMyGPS() {
  if (!navigator.geolocation) { toast('GPS qo\'llab-quvvatlanmaydi', 'warn'); return; }
  toast('GPS aniqlanmoqda...');
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude: lat, longitude: lng } = pos.coords;
    if (oMap && oMarker) { oMap.setView([lat, lng], 15); oMarker.setLatLng([lat, lng]); updateCoordLabel({ lat, lng }); }
    toast('GPS lokatsiya olindi! 📍');
  }, err => toast('GPS xatolik: ' + err.message, 'err'));
}

function onCustomerTypeAhead(val) {
  const c = DB.customers.find(x => x.name.toLowerCase() === val.toLowerCase());
  if (!c) return;
  document.getElementById('oCustomerPhone').value = c.phone;
  document.getElementById('oRegion').value = c.region;
  document.getElementById('oAddress').value = c.address;
  if (c.lat && c.lng && oMap && oMarker) {
    oMap.setView([c.lat, c.lng], 14);
    oMarker.setLatLng([c.lat, c.lng]);
    updateCoordLabel({ lat: c.lat, lng: c.lng });
  }
}

function clearOrderItems() {
  const tbody = document.getElementById('orderItemsBody');
  if (tbody) tbody.innerHTML = '';
}

function addItemRow(preselectId = null, preselectQty = 1, preselectPackId = '') {
  const tbody = document.getElementById('orderItemsBody');
  if (!tbody) return;
  const rowId = 'row-' + uid();

  const div = document.createElement('div');
  div.id = rowId;
  div.className = 'flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50 rounded-xl p-2.5';
  div.innerHTML = `
    <select onchange="onItemChange('${rowId}', false)" class="item-prod-select flex-1 min-w-[140px] form-input py-1.5 text-xs font-semibold">
      ${DB.products.map(p => `<option value="${p.id}" ${p.id===preselectId?'selected':''}>${p.name} (${fmt(p.price)}/kg)</option>`).join('')}
    </select>
    <select onchange="onItemChange('${rowId}', true)" class="item-pack-select w-32 form-input py-1.5 text-xs font-semibold hidden"></select>
    <input type="number" value="${preselectQty}" min="1" oninput="onItemChange('${rowId}', true)"
      class="item-qty-input w-16 form-input py-1.5 text-xs font-bold text-center" placeholder="Soni">
    <div class="text-xs font-black text-slate-900 w-24 text-right row-total">0 so'm</div>
    <button onclick="document.getElementById('${rowId}').remove();recalc();" class="text-slate-400 hover:text-red-500 text-sm flex-shrink-0">✕</button>
  `;
  tbody.appendChild(div);
  onItemChange(rowId, false, preselectPackId);
}

function addItemRowWithData(prodId, qty, packId = '') {
  addItemRow(prodId, qty, packId);
}

function onItemChange(rowId, isPackOrQtyChange = false, forcePackId = '') {
  const row = document.getElementById(rowId);
  if (!row) return;
  const sel = row.querySelector('.item-prod-select');
  const packSel = row.querySelector('.item-pack-select');
  const qtyInput = row.querySelector('.item-qty-input');
  const totalEl = row.querySelector('.row-total');
  if (!sel || !qtyInput || !totalEl) return;

  const p = DB.products.find(x => x.id === sel.value);
  const qty = parseInt(qtyInput.value) || 1;
  if (p) {
    const packs = p.packagings || [];
    if (packSel && !isPackOrQtyChange) {
      if (packs.length) {
        packSel.classList.remove('hidden');
        packSel.innerHTML = packs.map(pk => `<option value="${pk.id}" ${pk.id === forcePackId ? 'selected' : ''}>${pk.label} (${fmt(pk.price)})</option>`).join('');
      } else {
        packSel.classList.add('hidden');
        packSel.innerHTML = '';
      }
    }
    const selectedPack = (packSel && !packSel.classList.contains('hidden')) ? packs.find(pk => pk.id === packSel.value) : null;
    const unitPrice = getProductPackPrice(p, selectedPack);
    totalEl.textContent = fmt(unitPrice * qty);
  }
  recalc();
}

function getOrderItemsData() {
  const rows = document.querySelectorAll('#orderItemsBody > div');
  const items = [];
  let subtotal = 0;
  let totalProductDiscount = 0;
  let totalCostPrice = 0;

  rows.forEach(row => {
    const sel = row.querySelector('.item-prod-select');
    const packSel = row.querySelector('.item-pack-select');
    const qtyInput = row.querySelector('.item-qty-input');
    if (!sel || !qtyInput) return;
    const p = DB.products.find(x => x.id === sel.value);
    const qty = parseInt(qtyInput.value) || 1;
    if (!p) return;

    const packs = p.packagings || [];
    const selectedPack = (packSel && !packSel.classList.contains('hidden')) ? packs.find(pk => pk.id === packSel.value) : null;
    const packWeightKg = selectedPack ? (parseFloat(selectedPack.weightKg) || 1) : 1;
    const packLabel = selectedPack ? selectedPack.label : '1 kg';
    const baseUnitPrice = selectedPack ? (parseFloat(selectedPack.price) || p.price * packWeightKg) : p.price;

    const itemDiscPerUnit = p.discountVal > 0
      ? (p.discountType === 'percent' ? baseUnitPrice * p.discountVal / 100 : p.discountVal)
      : 0;

    const baseTotal = baseUnitPrice * qty;
    const costTotal = ((p.buyPrice || 0) * packWeightKg) * qty;
    const itemDiscAmt = itemDiscPerUnit * qty;

    subtotal += baseTotal;
    totalCostPrice += costTotal;
    totalProductDiscount += itemDiscAmt;

    items.push({
      productId: p.id,
      name: selectedPack ? `${p.name} (${packLabel})` : p.name,
      packLabel,
      packWeightKg,
      qty,
      buyPrice: (p.buyPrice || 0) * packWeightKg,
      unitPrice: baseUnitPrice,
      discountAmount: itemDiscAmt,
      lineTotal: baseTotal - itemDiscAmt
    });
  });
  return { items, subtotal, totalProductDiscount, totalCostPrice };
}

function recalc() {
  const { subtotal, totalProductDiscount, totalCostPrice } = getOrderItemsData();
  const afterProdDisc = subtotal - totalProductDiscount;

  const orderDiscVal  = parseFloat(document.getElementById('oOrderDiscVal')?.value) || 0;
  const orderDiscType = document.getElementById('oOrderDiscType')?.value || 'percent';
  const orderDiscAmt  = orderDiscType === 'percent' ? (afterProdDisc * orderDiscVal / 100) : orderDiscVal;

  const afterOrderDisc = Math.max(0, afterProdDisc - orderDiscAmt);

  const courierDiscVal  = parseFloat(document.getElementById('oCourierDiscVal')?.value) || 0;
  const courierDiscType = document.getElementById('oCourierDiscType')?.value || 'percent';
  const courierDiscAmt  = courierDiscType === 'percent' ? (afterOrderDisc * courierDiscVal / 100) : courierDiscVal;

  const totalDiscount = totalProductDiscount + orderDiscAmt + courierDiscAmt;
  const grandTotal = Math.max(0, subtotal - totalDiscount);
  const netProfit = Math.max(0, grandTotal - totalCostPrice);

  document.getElementById('calcProdDiscount').textContent = fmt(totalProductDiscount);
  document.getElementById('calcSubtotal').textContent     = fmt(subtotal);
  document.getElementById('calcTotalDiscount').textContent = '-' + fmt(totalDiscount);
  document.getElementById('calcGrandTotal').textContent   = fmt(grandTotal);

  const profitEl = document.getElementById('calcNetProfit');
  if (profitEl) profitEl.textContent = fmt(netProfit);
}

function submitOrder() {
  const name    = document.getElementById('oCustomerName').value.trim();
  const phone   = document.getElementById('oCustomerPhone').value.trim();
  const region  = document.getElementById('oRegion').value;
  const address = document.getElementById('oAddress').value.trim();
  const courierId = document.getElementById('oCourierId').value;
  const paymentMethod = document.getElementById('oPayment').value;

  if (!name || !phone) { toast('Mijoz ismi va telefoni shart!', 'warn'); return; }

  const { items, subtotal, totalProductDiscount, totalCostPrice } = getOrderItemsData();
  if (!items.length) { toast('Kamida 1 ta tovar tanlang!', 'warn'); return; }

  const afterProdDisc = subtotal - totalProductDiscount;

  const orderDiscVal  = parseFloat(document.getElementById('oOrderDiscVal').value) || 0;
  const orderDiscType = document.getElementById('oOrderDiscType').value;
  const orderDiscAmt  = orderDiscType === 'percent' ? (afterProdDisc * orderDiscVal / 100) : orderDiscVal;

  const afterOrderDisc = Math.max(0, afterProdDisc - orderDiscAmt);

  const courierDiscVal  = parseFloat(document.getElementById('oCourierDiscVal').value) || 0;
  const courierDiscType = document.getElementById('oCourierDiscType').value;

  const courierUser = DB.users.find(u => u.id === courierId) || (DB.current.role === 'dastavchik' ? DB.current : null);
  if (courierUser && courierDiscType === 'percent' && courierDiscVal > courierUser.courierDiscountLimit) {
    toast(`Dastavchik skidka limiti: ${courierUser.courierDiscountLimit}%`, 'err'); return;
  }

  const courierDiscAmt = courierDiscType === 'percent' ? (afterOrderDisc * courierDiscVal / 100) : courierDiscVal;
  const totalDiscount = totalProductDiscount + orderDiscAmt + courierDiscAmt;
  const finalAmount   = Math.max(0, subtotal - totalDiscount);

  let lat = 41.3111, lng = 69.2797;
  if (oMarker) { const p = oMarker.getLatLng(); lat = p.lat; lng = p.lng; }

  const existCust = DB.customers.find(c => c.phone === phone);
  if (!existCust) {
    DB.customers.push({ id: 'c-'+uid(), name, phone, region, address, lat, lng });
    DB.saveCustomers();
  }

  const courierObj = DB.users.find(u => u.id === courierId) || (DB.current.role === 'dastavchik' ? DB.current : null);

  const newOrder = {
    id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    clientId: DB.current.role === 'klient' ? DB.current.id : null,
    customerId: existCust ? existCust.id : 'new',
    customerName: name,
    customerPhone: phone,
    region, address, lat, lng,
    courierId: courierId || '',
    courierName: courierObj ? courierObj.name : '',
    paymentMethod,
    status: 'on_way',
    isSettled: false,
    items,
    totalCostPrice,
    subtotal,
    totalProductDiscount,
    orderDiscountAmount: orderDiscAmt,
    courierDiscountAmount: courierDiscAmt,
    totalDiscount,
    finalAmount
  };

  DB.orders.unshift(newOrder);
  DB.saveOrders();

  // Ombordan tayyor mahsulot qoldig'ini avtomatik ayirish (kg bo'yicha)
  items.forEach(it => {
    const prod = DB.products.find(p => p.id === it.productId);
    if (prod) {
      const deductKg = (parseFloat(it.packWeightKg) || 1) * (parseFloat(it.qty) || 1);
      prod.stockKg = Math.max(0, (parseFloat(prod.stockKg) || 0) - deductKg);
    }
  });
  DB.saveProducts();

  cart = [];
  updateCartBadge();
  closeModal('orderModal');
  toast(`Buyurtma #${newOrder.id} saqlandi va ombordan ayirildi! ✅`);
  renderProductsPage();
  renderClientCatalog();
  renderFinishedStockSummary();
  openReceiptModal(newOrder.id);

  const u = DB.current;
  if (u.role === 'admin')      renderDashboard();
  if (u.role === 'dastavchik') renderDriverHome();
  if (u.role === 'klient')     renderClientHome();
}

// ============================================================
// 16. GOOGLE MAPS MARSHRUT
// ============================================================
let routeMapInst = null;
let routeTargetLat = 41.3111, routeTargetLng = 69.2797;

function openRouteModal(orderId) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;
  currentRouteOrder = o;
  routeTargetLat = o.lat || 41.3111;
  routeTargetLng = o.lng || 69.2797;
  openModal('routeModal');

  setTimeout(() => {
    const el = document.getElementById('routeMap');
    if (!el) return;
    if (routeMapInst) { routeMapInst.remove(); routeMapInst = null; }

    routeMapInst = L.map('routeMap').setView([routeTargetLat, routeTargetLng], 13);
    L.tileLayer(GOOGLE_TILES, GOOGLE_TILE_OPTIONS).addTo(routeMapInst);

    const redIcon = L.divIcon({
      html: `<div style="background:#ef4444;width:30px;height:30px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;color:white;font-size:16px;">📍</div>`,
      className: '', iconAnchor: [15, 15]
    });
    L.marker([routeTargetLat, routeTargetLng], { icon: redIcon }).addTo(routeMapInst)
      .bindPopup(`<b>${o.customerName}</b><br>${o.address}`).openPopup();

    const activeDriverId = DB.current.role === 'dastavchik' ? DB.current.id : o.courierId;
    const otherOrders = DB.orders.filter(x =>
      x.id !== orderId &&
      x.courierId === activeDriverId &&
      x.status !== 'delivered' && x.status !== 'cancelled' &&
      x.lat && x.lng
    );

    const nearby = otherOrders.map(x => ({
      ...x,
      dist: km(routeTargetLat, routeTargetLng, x.lat, x.lng)
    })).filter(x => x.dist <= 5).sort((a,b) => a.dist - b.dist);

    const blueIcon = L.divIcon({
      html: `<div style="background:#3b82f6;width:24px;height:24px;border-radius:50%;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-size:12px;">📦</div>`,
      className: '', iconAnchor: [12, 12]
    });

    nearby.forEach(x => {
      L.marker([x.lat, x.lng], { icon: blueIcon }).addTo(routeMapInst)
        .bindPopup(`<b>${x.customerName}</b><br>${x.address}<br><b class="text-indigo-600">${x.dist.toFixed(1)} km masofada</b>`);
    });

    routeMapInst.invalidateSize();

    const listEl = document.getElementById('nearbyOrdersList');
    listEl.innerHTML = nearby.length ? nearby.map(x => `
      <div class="flex items-center justify-between p-2.5 bg-blue-50 rounded-xl text-xs">
        <div>
          <span class="font-mono font-bold text-blue-700">${x.id}</span>
          <div class="font-bold text-slate-800">${x.customerName}</div>
          <div class="text-slate-500">${x.address}</div>
        </div>
        <div class="text-right flex-shrink-0">
          <div class="font-black text-slate-900">${fmt(x.finalAmount)}</div>
          <div class="text-blue-600 font-bold">${x.dist.toFixed(1)} km yaqin</div>
        </div>
      </div>
    `).join('') : `<div class="text-center py-4 text-slate-400 text-xs">5 km radius ichida boshqa yetkazilmagan buyurtma yo'q</div>`;
  }, 250);
}

function openGoogleMaps() {
  if (!currentRouteOrder) return;
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${routeTargetLat},${routeTargetLng}`, '_blank');
}

// ============================================================
// 17. DASTAVCHIKLAR VA KASSA (ADMIN)
// ============================================================
function renderCouriersPage() {
  const tbody = document.getElementById('couriersTableBody');
  if (!tbody) return;

  const couriers = DB.users.filter(u => u.role === 'dastavchik');

  tbody.innerHTML = couriers.length ? couriers.map(c => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-2.5 pr-3">
        <div class="font-bold text-slate-800 text-xs">${c.name}</div>
      </td>
      <td class="py-2.5 pr-3 text-slate-500 text-xs">${c.phone}</td>
      <td class="py-2.5 pr-3">
        <span class="text-xs font-black text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">
          ${c.courierDiscountLimit}% gacha
        </span>
      </td>
      <td class="py-2.5 pr-3 font-black text-green-600 text-xs">${fmt(c.cashOnHand || 0)}</td>
      <td class="py-2.5 pr-3 font-black text-blue-600 text-xs">${fmt(c.cardOnHand || 0)}</td>
      <td class="py-2.5">
        <div class="flex gap-1.5">
          <button onclick="collectCash('${c.id}')"
            class="px-2.5 py-1 bg-green-50 hover:bg-green-600 hover:text-white text-green-700 rounded-lg text-xs font-bold transition">
            💰 Kassani qabul qilish
          </button>
          <button onclick="openCourierDiscModal('${c.id}')"
            class="px-2.5 py-1 bg-slate-100 hover:bg-purple-100 text-slate-600 hover:text-purple-700 rounded-lg text-xs font-bold transition">
            ✏️ Limit
          </button>
        </div>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="6" class="py-8 text-center text-slate-400">Dastavchiklar hali ro'yxatdan o'tmagan</td></tr>`;
}

function collectCash(courierId) {
  const c = DB.users.find(u => u.id === courierId);
  if (!c) return;
  const total = (c.cashOnHand || 0) + (c.cardOnHand || 0);
  if (total <= 0) { toast('Kassada topshiriladigan pul yo\'q', 'warn'); return; }
  if (confirm(`${c.name}dan ${fmt(c.cashOnHand)} naqd va ${fmt(c.cardOnHand)} plastik qabul qilib olinsinmi?`)) {
    DB.orders.forEach(o => {
      if ((o.courierId === c.id || o.courierName === c.name) && o.status === 'delivered') {
        o.isSettled = true;
      }
    });

    DB.settlements.push({
      id: 'stl-' + uid(),
      courierId: c.id,
      courierName: c.name,
      amount: total,
      date: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });

    c.cashOnHand = 0;
    c.cardOnHand = 0;
    DB.saveUsers();
    DB.saveOrders();
    DB.saveSettlements();

    toast('Kassa muvaffaqiyatli qabul qilindi! ✅');
    renderCouriersPage();
  }
}

function openCourierDiscModal(courierId) {
  const c = DB.users.find(u => u.id === courierId);
  if (!c) return;
  document.getElementById('editCourierDiscId').value = courierId;
  document.getElementById('editCourierDiscName').textContent = c.name;
  document.getElementById('newCourierDiscLimit').value = c.courierDiscountLimit || 5;
  openModal('courierDiscModal');
}

function saveCourierDiscount() {
  const id    = document.getElementById('editCourierDiscId').value;
  const limit = parseInt(document.getElementById('newCourierDiscLimit').value) || 5;
  const idx   = DB.users.findIndex(u => u.id === id);
  if (idx !== -1) {
    DB.users[idx].courierDiscountLimit = limit;
    DB.saveUsers();
    toast('Dastavchik skidka limiti yangilandi!');
    closeModal('courierDiscModal');
    renderCouriersPage();
  }
}

// ============================================================
// 18. MIJOZLAR VA GOOGLE MAPS XARITASI
// ============================================================
let customersMapInst = null;

function renderCustomersPage() {
  renderCustomersList();
  setTimeout(initCustomersMap, 200);
}

function initCustomersMap() {
  const el = document.getElementById('customersMap');
  if (!el) return;
  if (customersMapInst) { customersMapInst.remove(); customersMapInst = null; }

  customersMapInst = L.map('customersMap').setView([41.3111, 69.2797], 12);
  L.tileLayer(GOOGLE_TILES, GOOGLE_TILE_OPTIONS).addTo(customersMapInst);

  DB.customers.forEach(c => {
    if (!c.lat || !c.lng) return;
    const m = L.marker([c.lat, c.lng]).addTo(customersMapInst);
    m.bindPopup(`
      <div class="text-xs p-1">
        <b class="text-slate-900">${c.name}</b><br>
        <span class="text-slate-600">${c.phone}</span><br>
        <span class="text-slate-400">${c.region}, ${c.address}</span><br>
        <div class="mt-2">
          <a href="https://www.google.com/maps?q=${c.lat},${c.lng}" target="_blank"
             class="inline-block px-2 py-1 bg-indigo-600 text-white rounded text-[10px] font-bold">
            Google Maps'da ochish ↗
          </a>
        </div>
      </div>
    `);
  });
  customersMapInst.invalidateSize();
}

function renderCustomersList() {
  const list = document.getElementById('customersList');
  if (!list) return;
  const q = (document.getElementById('custSearch')?.value || '').toLowerCase();
  const custs = DB.customers.filter(c => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q));

  list.innerHTML = custs.length ? custs.map(c => `
    <div onclick="focusCust(${c.lat || 41.3111}, ${c.lng || 69.2797})"
      class="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-xl cursor-pointer transition text-xs">
      <div class="font-bold text-slate-800">${c.name}</div>
      <div class="text-slate-500 text-[11px]">${c.phone}</div>
      <div class="text-slate-400 text-[10px] mt-0.5">${c.region}</div>
    </div>
  `).join('') : `<div class="text-center py-6 text-slate-400 text-xs">Mijozlar mavjud emas</div>`;
}

function focusCust(lat, lng) {
  if (customersMapInst) customersMapInst.setView([lat, lng], 15);
}

function openCustomerModal() {
  document.querySelector('#customerModal form').reset();
  document.getElementById('cLat').value = '41.3111';
  document.getElementById('cLng').value = '69.2797';
  openModal('customerModal');
  setTimeout(initCustModalMap, 200);
}

let custModalMapInst = null, custModalMarker = null;

function initCustModalMap() {
  const el = document.getElementById('custModalMap');
  if (!el) return;
  if (custModalMapInst) { custModalMapInst.remove(); custModalMapInst = null; }

  custModalMapInst = L.map('custModalMap').setView([41.3111, 69.2797], 12);
  L.tileLayer(GOOGLE_TILES, GOOGLE_TILE_OPTIONS).addTo(custModalMapInst);

  custModalMarker = L.marker([41.3111, 69.2797], { draggable: true }).addTo(custModalMapInst);
  custModalMarker.on('dragend', e => {
    const p = e.target.getLatLng();
    document.getElementById('cLat').value = p.lat;
    document.getElementById('cLng').value = p.lng;
  });
  custModalMapInst.on('click', e => {
    custModalMarker.setLatLng(e.latlng);
    document.getElementById('cLat').value = e.latlng.lat;
    document.getElementById('cLng').value = e.latlng.lng;
  });
  custModalMapInst.invalidateSize();
}

function submitCustomer(e) {
  e.preventDefault();
  const name    = document.getElementById('cName').value.trim();
  const phone   = document.getElementById('cPhone').value.trim();
  const region  = document.getElementById('cRegion').value;
  const address = document.getElementById('cAddress').value.trim();
  const lat     = parseFloat(document.getElementById('cLat').value) || 41.3111;
  const lng     = parseFloat(document.getElementById('cLng').value) || 69.2797;

  DB.customers.push({ id: 'c-'+uid(), name, phone, region, address, lat, lng });
  DB.saveCustomers();
  closeModal('customerModal');
  toast(`Mijoz "${name}" saqlandi! 📍`);
  renderCustomersPage();
}

// ============================================================
// 19. HISOBOTLAR VA ANALITIKA
// ============================================================
function renderReportsPage() {
  const start = document.getElementById('rptStart')?.value || '';
  const end   = document.getElementById('rptEnd')?.value   || '';

  let orders = DB.orders;
  if (start) orders = orders.filter(o => o.createdAt >= start);
  if (end)   orders = orders.filter(o => o.createdAt <= end + ' 23:59');

  const totalSales   = orders.reduce((s, o) => s + (o.subtotal || 0), 0);
  const totalDisc    = orders.reduce((s, o) => s + (o.totalDiscount || 0), 0);
  const netRevenue   = orders.reduce((s, o) => s + (o.finalAmount || 0), 0);
  const totalCost    = orders.reduce((s, o) => s + (o.totalCostPrice || 0), 0);
  const netProfit    = Math.max(0, netRevenue - totalCost);

  const prodDiscSum    = orders.reduce((s, o) => s + (o.totalProductDiscount || 0), 0);
  const orderDiscSum   = orders.reduce((s, o) => s + (o.orderDiscountAmount || 0), 0);
  const courierDiscSum = orders.reduce((s, o) => s + (o.courierDiscountAmount || 0), 0);

  document.getElementById('rptTotalSales').textContent = fmt(totalSales);
  document.getElementById('rptTotalDisc').textContent  = fmt(totalDisc);
  document.getElementById('rptNetRevenue').textContent = fmt(netRevenue);
  document.getElementById('rptNetProfit').textContent  = fmt(netProfit);

  const elProdDisc = document.getElementById('rptProdDiscSum');
  const elOrdDisc  = document.getElementById('rptOrderDiscSum');
  const elCourDisc = document.getElementById('rptCourierDiscSum');
  if (elProdDisc) elProdDisc.textContent = fmt(prodDiscSum);
  if (elOrdDisc)  elOrdDisc.textContent  = fmt(orderDiscSum);
  if (elCourDisc) elCourDisc.textContent = fmt(courierDiscSum);

  // 1. Hududlar bo'yicha hisobot
  const regionMap = {};
  orders.forEach(o => {
    let reg = (o.region || '').trim();
    if (!reg && o.customerName) {
      const cust = DB.customers.find(c => c.name.toLowerCase() === o.customerName.toLowerCase());
      if (cust && cust.region) reg = cust.region.trim();
    }
    if (!reg) reg = 'Kiritilmagan';
    if (!regionMap[reg]) regionMap[reg] = { count: 0, sales: 0, disc: 0, net: 0 };
    regionMap[reg].count += 1;
    regionMap[reg].sales += (o.subtotal || o.finalAmount || 0);
    regionMap[reg].disc  += (o.totalDiscount || 0);
    regionMap[reg].net   += (o.finalAmount || 0);
  });
  const regionEntries = Object.entries(regionMap).sort((a, b) => b[1].net - a[1].net);
  const regCountEl = document.getElementById('rptRegionCount');
  if (regCountEl) regCountEl.textContent = `${regionEntries.length} ta hudud`;
  const regTbody = document.getElementById('reportRegionTableBody');
  if (regTbody) {
    regTbody.innerHTML = regionEntries.length ? regionEntries.map(([reg, st]) => `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2 pr-2 font-bold text-slate-800">${reg}</td>
        <td class="py-2 pr-2 text-center font-bold text-indigo-600">${st.count} ta</td>
        <td class="py-2 pr-2 text-slate-600">${fmt(st.sales)}</td>
        <td class="py-2 pr-2 text-red-600 font-semibold">${st.disc > 0 ? '-' + fmt(st.disc) : '0'}</td>
        <td class="py-2 font-black text-emerald-700">${fmt(st.net)}</td>
      </tr>
    `).join('') : `<tr><td colspan="5" class="py-6 text-center text-slate-400">Hududlar bo'yicha ma'lumot yo'q</td></tr>`;
  }

  // 2. Tovarlar bo'yicha hisobot
  const prodMap = {};
  orders.forEach(o => {
    (o.items || []).forEach(it => {
      const pName = it.name || 'Noma\'lum tovar';
      if (!prodMap[pName]) prodMap[pName] = { qty: 0, sales: 0, disc: 0, net: 0 };
      const q = parseFloat(it.qty) || 0;
      const lineTotal = parseFloat(it.lineTotal) || 0;
      const baseLine = (parseFloat(it.basePrice || it.price) || 0) * q || lineTotal;
      const lineDisc = Math.max(0, baseLine - lineTotal);
      prodMap[pName].qty   += q;
      prodMap[pName].sales += Math.max(baseLine, lineTotal);
      prodMap[pName].disc  += lineDisc;
      prodMap[pName].net   += lineTotal;
    });
  });
  const prodEntries = Object.entries(prodMap).sort((a, b) => b[1].net - a[1].net);
  const prodCountEl = document.getElementById('rptProdCount');
  if (prodCountEl) prodCountEl.textContent = `${prodEntries.length} ta tovar`;
  const prodTbody = document.getElementById('reportProductTableBody');
  if (prodTbody) {
    prodTbody.innerHTML = prodEntries.length ? prodEntries.map(([name, st]) => `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2 pr-2 font-bold text-slate-800">${name}</td>
        <td class="py-2 pr-2 text-center font-bold text-indigo-600">${fmtNum(st.qty)} ta</td>
        <td class="py-2 pr-2 text-slate-600">${fmt(st.sales)}</td>
        <td class="py-2 pr-2 text-red-600 font-semibold">${st.disc > 0 ? '-' + fmt(st.disc) : '0'}</td>
        <td class="py-2 font-black text-emerald-700">${fmt(st.net)}</td>
      </tr>
    `).join('') : `<tr><td colspan="5" class="py-6 text-center text-slate-400">Tovarlar bo'yicha ma'lumot yo'q</td></tr>`;
  }

  // 3. Barcha buyurtmalar tafsiloti
  const tbody = document.getElementById('reportTableBody');
  if (tbody) {
    tbody.innerHTML = orders.length ? orders.map(o => {
      const profit = Math.max(0, (o.finalAmount || 0) - (o.totalCostPrice || 0));
      return `
        <tr class="hover:bg-slate-50 transition">
          <td class="py-2 pr-3 font-mono font-bold text-indigo-600">${o.id}</td>
          <td class="py-2 pr-3 font-semibold text-slate-800 text-xs">${o.customerName}</td>
          <td class="py-2 pr-3 text-slate-600 text-xs">${o.region || '—'}</td>
          <td class="py-2 pr-3 text-slate-500 text-xs">${o.courierName || '—'}</td>
          <td class="py-2 pr-3 admin-cost-col text-amber-700 font-bold text-xs">${fmt(o.totalCostPrice || 0)}</td>
          <td class="py-2 pr-3 text-amber-700 font-bold text-xs">${fmt(o.totalProductDiscount || 0)}</td>
          <td class="py-2 pr-3 text-amber-700 font-bold text-xs">${fmt(o.orderDiscountAmount || 0)}</td>
          <td class="py-2 pr-3 text-amber-700 font-bold text-xs">${fmt(o.courierDiscountAmount || 0)}</td>
          <td class="py-2 pr-3 text-red-600 font-bold text-xs">-${fmt(o.totalDiscount || 0)}</td>
          <td class="py-2 pr-3 font-black text-slate-900 text-xs">${fmt(o.finalAmount)}</td>
          <td class="py-2 admin-cost-col font-black text-emerald-700 text-xs">${fmt(profit)}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="11" class="py-8 text-center text-slate-400">Ma'lumot topilmadi</td></tr>`;
  }
}

function exportExcel() {
  const table = document.getElementById('reportTable');
  if (!table) { toast('Jadval topilmadi!', 'err'); return; }
  try {
    const wb = XLSX.utils.table_to_book(table, { sheet: "Hisobot" });
    XLSX.writeFile(wb, 'Umid_System_Hisobot.xlsx');
    toast('Excel fayli yuklab olindi! 📥');
  } catch (err) {
    toast('Excel eksportda xato: ' + err.message, 'err');
  }
}

// ============================================================
// 20. BUYURTMA CHEKI (RECEIPT)
// ============================================================
function openReceiptModal(orderId) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;

  document.getElementById('receiptContent').innerHTML = `
    <div class="text-center border-b border-dashed border-slate-200 pb-4 mb-4">
      <div class="text-2xl mb-1">🚚</div>
      <h2 class="font-black text-slate-900 tracking-tight text-base">UMID-SYSTEM ERP</h2>
      <p class="text-[11px] text-slate-400">Yetkazib berish xizmati</p>
      <div class="mt-2 font-mono font-bold text-indigo-600 text-sm">#${o.id}</div>
      <div class="text-[10px] text-slate-400">${o.createdAt}</div>
    </div>

    <div class="space-y-1 text-xs mb-4 text-slate-600">
      <div class="flex justify-between"><span>Mijoz:</span><span class="font-bold text-slate-900">${o.customerName}</span></div>
      <div class="flex justify-between"><span>Telefon:</span><span>${o.customerPhone}</span></div>
      <div class="flex justify-between"><span>Manzil:</span><span class="text-right max-w-[180px]">${o.region}, ${o.address}</span></div>
      <div class="flex justify-between"><span>Dastavchik:</span><span>${o.courierName || '—'}</span></div>
      <div class="flex justify-between"><span>To'lov usuli:</span><span class="font-bold uppercase">${o.paymentMethod}</span></div>
    </div>

    <div class="border-t border-b border-slate-100 py-3 my-3 space-y-1.5">
      ${o.items.map(i => `
        <div class="flex justify-between text-xs">
          <span class="text-slate-700">${i.name} × ${i.qty}</span>
          <span class="font-bold">${fmt(i.lineTotal)}</span>
        </div>
      `).join('')}
    </div>

    <div class="space-y-1 text-xs">
      <div class="flex justify-between text-slate-500"><span>Baza narx:</span><span>${fmt(o.subtotal)}</span></div>
      ${o.totalDiscount > 0 ? `<div class="flex justify-between text-red-600"><span>Jami chegirma:</span><span>-${fmt(o.totalDiscount)}</span></div>` : ''}
      <div class="flex justify-between font-black text-sm text-slate-900 border-t border-slate-100 pt-2 mt-1">
        <span>JAMI TO'LOV:</span>
        <span class="text-emerald-600 text-base">${fmt(o.finalAmount)}</span>
      </div>
    </div>

    <div class="text-center text-[10px] text-slate-400 mt-4 pt-3 border-t border-slate-100">
      Xaridingiz uchun rahmat! 🙏
    </div>
  `;
  openModal('receiptModal');
}

// ============================================================
// 21. TIZIMNI ISHGA TUSHIRISH
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  DB.load(); // localStorage dan tez yuklash

  // Avval localStorage dan boot qilamiz (tez)
  if (DB.current) {
    if (DB.current.id === ADMIN_CRED.id || DB.current.role === 'admin') {
      DB.current = { ...ADMIN_CRED };
    }
    bootApp();
  } else {
    document.getElementById('view-auth').classList.remove('hidden');
    document.getElementById('view-app').classList.add('hidden');
  }

  // Fon da server dan yangi ma'lumot yuklash (agar server ishlayotgan bo'lsa)
  DB.loadFromServer().then(ok => {
    if (ok && DB.current) {
      // Server dan yangi data keldi — sahifani yangilash
      if (DB.current.id === ADMIN_CRED.id || DB.current.role === 'admin') {
        DB.current = { ...ADMIN_CRED };
      }
      bootApp();
      renderAdminNotifications();
    }
  });
});

// Admin uchun dastavchik xabarlari (yetkazildi bildirishnomalar)
function renderAdminNotifications() {
  if (DB.current?.role !== 'admin') return;
  const notifs = (DB.adminNotifications || []).filter(n => !n.isRead && n.type === 'delivery');
  if (!notifs.length) return;

  // Har bir yangi yetkazish uchun toast chiqarish
  notifs.forEach(n => {
    toast(`📦 ${n.courierName} "${n.customerName}" ga yetkazdi! Puli: ${fmt(n.amount)} (${n.paymentMethod === 'cash' ? 'Naqd' : 'Plastik'}). Qo'lida jami: ${fmt(n.totalOnHand)}`, 'ok');
    n.isRead = true;
  });
  LS.set('umid_admin_notifications', DB.adminNotifications);
}

// Sahifa yopilishidan oldin bazani serverga yuborish
window.addEventListener('beforeunload', () => {
  try {
    if (navigator.sendBeacon) {
      const payload = JSON.stringify({
        users: DB.users,
        products: DB.products,
        customers: DB.customers,
        orders: DB.orders,
        rawMaterials: DB.rawMaterials,
        recipes: DB.recipes,
        productionLogs: DB.productionLogs,
        settlements: DB.settlements,
        adminNotifications: DB.adminNotifications
      });
      navigator.sendBeacon(DB._getApiUrl(), new Blob([payload], { type: 'application/json' }));
    }
  } catch (_) {}
});

// Ikki xil oyna (oddiy va incognito) bir-biri bilan sinxron turishi uchun
function refreshActivePageView() {
  if (!DB.current) return;
  const active = document.querySelector('.app-page:not(.hidden)');
  if (!active) return;
  const id = active.id;
  if (id === 'page-dashboard')    renderDashboard();
  if (id === 'page-users')        renderUsersTable();
  if (id === 'page-debts')        renderDebtsPage();
  if (id === 'page-driver-debts') renderDriverDebtsPage();
  if (id === 'page-production')   renderProductionPage();
  if (id === 'page-driver-home')  renderDriverHome();
  if (id === 'page-client-home')  renderClientHome();
  if (id === 'page-products')     renderProductsPage();
  if (id === 'page-orders')       renderOrdersPage();
  if (id === 'page-couriers')     renderCouriersPage();
  if (id === 'page-customers')    renderCustomersPage();
  if (id === 'page-reports')      renderReportsPage();
}

window.addEventListener('focus', () => {
  DB.loadFromServer().then(changed => { if (changed) refreshActivePageView(); });
});
setInterval(() => {
  if (document.visibilityState === 'visible') {
    DB.loadFromServer().then(changed => { if (changed) refreshActivePageView(); });
  }
}, 5000);

// ============================================================
// 22. EKRAN REJIMI (DESKTOP / TELEFON) VA PWA YUKLAB OLISH
// ============================================================
function setDisplayMode(mode) {
  LS.set('umid_display_mode', mode);
  const vp = document.getElementById('viewportMeta');
  const viewApp = document.getElementById('view-app');
  const viewAuth = document.getElementById('view-auth');
  const btnD = document.getElementById('btnModeDesktop');
  const btnM = document.getElementById('btnModeMobile');

  if (mode === 'desktop') {
    if (vp) vp.setAttribute('content', 'width=1280');
    document.body.classList.remove('max-w-[430px]', 'mx-auto', 'shadow-2xl', 'border-x', 'border-slate-300');
    if (viewApp) viewApp.classList.remove('max-w-[430px]', 'mx-auto', 'shadow-2xl');
    if (viewAuth) viewAuth.classList.remove('max-w-[430px]', 'mx-auto');
    if (btnD) btnD.className = 'px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 bg-indigo-600 text-white shadow';
    if (btnM) btnM.className = 'px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 bg-slate-800 text-slate-300 hover:bg-slate-700';
  } else {
    if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1.0');
    document.body.classList.add('max-w-[430px]', 'mx-auto', 'shadow-2xl', 'border-x', 'border-slate-300');
    if (btnM) btnM.className = 'px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 bg-indigo-600 text-white shadow';
    if (btnD) btnD.className = 'px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 bg-slate-800 text-slate-300 hover:bg-slate-700';
  }
}

let deferredPwaPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPwaPrompt = e;
});

async function installPwaApp() {
  if (deferredPwaPrompt) {
    deferredPwaPrompt.prompt();
    const res = await deferredPwaPrompt.userChoice;
    if (res.outcome === 'accepted') {
      toast('umid-delivey asosiy ekranga o\'rnatildi! 📲');
    }
    deferredPwaPrompt = null;
    return;
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS) {
    alert('iPhone/iPad da asosiy ekranga qo\'shish uchun:\n1. Pastdagi "Share" (Ulashish) tugmasini bosing\n2. "Add to Home Screen" (Asosiy ekranga qo\'shish) ni tanlang — nomi "umid-delivey" bo\'lib tushadi!');
  } else {
    alert('Asosiy ekranga yuklash uchun brauzer menyusini (⋮) ochib "Add to Home screen" yoki "Install app (umid-delivey)" ni bosing!');
  }
}

// Sahifa ochilganda saqlangan ekran rejimini qo'llash va Service Worker ulash
document.addEventListener('DOMContentLoaded', () => {
  const savedMode = LS.get('umid_display_mode', null);
  if (savedMode === 'desktop' || savedMode === 'mobile') {
    setDisplayMode(savedMode);
  } else {
    // Avtomatik aniqlash (faqat tugma ko'rinishi uchun, majburlamasdan)
    const isMob = window.innerWidth < 768;
    const btnD = document.getElementById('btnModeDesktop');
    const btnM = document.getElementById('btnModeMobile');
    if (isMob && btnM) btnM.className = 'px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 bg-indigo-600 text-white shadow';
    if (!isMob && btnD) btnD.className = 'px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 bg-indigo-600 text-white shadow';
  }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});

// To'liq bazani JSON fayl qilib yuklab olish (Backup)
function exportFullBackup() {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    users: DB.users,
    products: DB.products,
    customers: DB.customers,
    orders: DB.orders,
    rawMaterials: DB.rawMaterials,
    recipes: DB.recipes,
    productionLogs: DB.productionLogs,
    settlements: DB.settlements,
    adminNotifications: DB.adminNotifications
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `umid-system-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast('Baza zaxira nusxasi yuklab olindi! 💾');
}

// Zaxira JSON fayldan bazani tiklash (Restore)
function importFullBackup(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!data || typeof data !== 'object') throw new Error('Noto\'g\'ri fayl');
      if (Array.isArray(data.users))              { DB.users = data.users; LS.set('umid_users', data.users); }
      if (Array.isArray(data.products))           { DB.products = data.products; LS.set('umid_products', data.products); }
      if (Array.isArray(data.customers))          { DB.customers = data.customers; LS.set('umid_customers', data.customers); }
      if (Array.isArray(data.orders))             { DB.orders = data.orders; LS.set('umid_orders', data.orders); }
      if (Array.isArray(data.rawMaterials))       { DB.rawMaterials = data.rawMaterials; LS.set('umid_raw_materials', data.rawMaterials); }
      if (Array.isArray(data.recipes))            { DB.recipes = data.recipes; LS.set('umid_recipes', data.recipes); }
      if (Array.isArray(data.productionLogs))     { DB.productionLogs = data.productionLogs; LS.set('umid_production_logs', data.productionLogs); }
      if (Array.isArray(data.settlements))        { DB.settlements = data.settlements; LS.set('umid_settlements', data.settlements); }
      if (Array.isArray(data.adminNotifications)) { DB.adminNotifications = data.adminNotifications; LS.set('umid_admin_notifications', data.adminNotifications); }
      DB.syncToServerNow();
      toast('Baza muvaffaqiyatli tiklandi! ✅');
      bootApp();
    } catch (err) {
      toast('Faylni o\'qishda xato: ' + err.message, 'err');
    }
    e.target.value = '';
  };
  reader.readAsText(file);
}
