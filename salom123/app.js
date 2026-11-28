/**
 * UMID-SYSTEM — SUPABASE + CRM / YETKAZIB BERISH MANTIQI
 */

const SUPABASE_URL = "https://xbrtsgocrbogimjcosxa.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3Nrz3XjVe2S55Rpbug55JA_XXNwNGul";

const sb = (window.supabase && SUPABASE_URL && SUPABASE_ANON_KEY)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const ADMIN_CRED = {
  id: 'root-admin',
  name: 'Bosh Admin',
  phone: 'admin',
  password: 'admin123',
  role: 'admin',
  cashOnHand: 0,
  cardOnHand: 0,
  courierDiscountLimit: 100
};

const REGIONS = [
  "Yunusobod tumani",
  "Chilonzor tumani",
  "Yakkasaroy tumani",
  "Mirzo Ulug'bek tumani",
  "Sergeli tumani",
  "Yashnobod tumani",
  "Olmazor tumani",
  "Shayxontohur tumani",
  "Mirobod tumani",
  "Bektemir tumani",
  "Uchtepa tumani",
  "Boshqa hudud"
];

const CARTO_TILES = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const CARTO_ATTR  = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

const LS = {
  get: (k, def = null) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; }
  },
  set: (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.error(e); }
  }
};

function mapUserFromDb(r) {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    password: r.password,
    role: r.role,
    cashOnHand: Number(r.cash_on_hand || 0),
    cardOnHand: Number(r.card_on_hand || 0),
    courierDiscountLimit: Number(r.courier_discount_limit || 0),
    createdAt: r.created_at || ''
  };
}
function mapUserToDb(u) {
  return {
    id: u.id,
    name: u.name,
    phone: u.phone,
    password: u.password,
    role: u.role,
    cash_on_hand: Number(u.cashOnHand || 0),
    card_on_hand: Number(u.cardOnHand || 0),
    courier_discount_limit: Number(u.courierDiscountLimit || 0),
    created_at: u.createdAt || new Date().toISOString().slice(0, 10)
  };
}

function mapProductFromDb(r) {
  return {
    id: r.id,
    name: r.name,
    price: Number(r.price || 0),
    discountVal: Number(r.discount_val || 0),
    discountType: r.discount_type || 'percent',
    images: Array.isArray(r.images) ? r.images : [],
    createdAt: r.created_at || ''
  };
}
function mapProductToDb(p) {
  return {
    id: p.id,
    name: p.name,
    price: Number(p.price || 0),
    discount_val: Number(p.discountVal || 0),
    discount_type: p.discountType || 'percent',
    images: Array.isArray(p.images) ? p.images : [],
    created_at: p.createdAt || new Date().toISOString().slice(0, 10)
  };
}

function mapCustomerFromDb(r) {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    region: r.region || '',
    address: r.address || '',
    lat: r.lat ?? 41.3111,
    lng: r.lng ?? 69.2797
  };
}
function mapCustomerToDb(c) {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    region: c.region || '',
    address: c.address || '',
    lat: Number(c.lat ?? 41.3111),
    lng: Number(c.lng ?? 69.2797)
  };
}

function mapOrderFromDb(r) {
  return {
    id: r.id,
    createdAt: r.created_at || '',
    createdById: r.created_by_id || '',
    clientId: r.client_id || null,
    customerId: r.customer_id || '',
    customerName: r.customer_name || '',
    customerPhone: r.customer_phone || '',
    region: r.region || '',
    address: r.address || '',
    lat: r.lat ?? 41.3111,
    lng: r.lng ?? 69.2797,
    courierId: r.courier_id || '',
    courierName: r.courier_name || '',
    paymentMethod: r.payment_method || 'cash',
    status: r.status || 'pending',
    items: Array.isArray(r.items) ? r.items : [],
    subtotal: Number(r.subtotal || 0),
    totalProductDiscount: Number(r.total_product_discount || 0),
    orderDiscountAmount: Number(r.order_discount_amount || 0),
    courierDiscountAmount: Number(r.courier_discount_amount || 0),
    totalDiscount: Number(r.total_discount || 0),
    finalAmount: Number(r.final_amount || 0)
  };
}
function mapOrderToDb(o) {
  return {
    id: o.id,
    created_at: o.createdAt || '',
    created_by_id: o.createdById || '',
    client_id: o.clientId || null,
    customer_id: o.customerId || '',
    customer_name: o.customerName || '',
    customer_phone: o.customerPhone || '',
    region: o.region || '',
    address: o.address || '',
    lat: Number(o.lat ?? 41.3111),
    lng: Number(o.lng ?? 69.2797),
    courier_id: o.courierId || '',
    courier_name: o.courierName || '',
    payment_method: o.paymentMethod || 'cash',
    status: o.status || 'pending',
    items: Array.isArray(o.items) ? o.items : [],
    subtotal: Number(o.subtotal || 0),
    total_product_discount: Number(o.totalProductDiscount || 0),
    order_discount_amount: Number(o.orderDiscountAmount || 0),
    courier_discount_amount: Number(o.courierDiscountAmount || 0),
    total_discount: Number(o.totalDiscount || 0),
    final_amount: Number(o.finalAmount || 0)
  };
}

const DB = {
  users: [],
  products: [],
  customers: [],
  orders: [],
  current: null,

  loadLocal() {
    this.users     = LS.get('umid_users', []);
    this.products  = LS.get('umid_products', []);
    this.customers = LS.get('umid_customers', []);
    this.orders    = LS.get('umid_orders', []);
    this.current   = LS.get('umid_current', null);
  },

  async loadFromCloud() {
    this.loadLocal();
    if (!sb) return;
    try {
      const [uRes, pRes, cRes, oRes] = await Promise.all([
        sb.from('app_users').select('*'),
        sb.from('products').select('*'),
        sb.from('customers').select('*'),
        sb.from('orders').select('*').order('created_at', { ascending: false })
      ]);
      if (!uRes.error && uRes.data) {
        this.users = uRes.data.map(mapUserFromDb);
        LS.set('umid_users', this.users);
      }
      if (!pRes.error && pRes.data) {
        this.products = pRes.data.map(mapProductFromDb);
        LS.set('umid_products', this.products);
      }
      if (!cRes.error && cRes.data) {
        this.customers = cRes.data.map(mapCustomerFromDb);
        LS.set('umid_customers', this.customers);
      }
      if (!oRes.error && oRes.data) {
        this.orders = oRes.data.map(mapOrderFromDb);
        LS.set('umid_orders', this.orders);
      }
    } catch (e) {
      console.error('Supabase yuklashda xato:', e);
    }
  },

  async upsertUser(user) {
    const idx = this.users.findIndex(u => u.id === user.id);
    if (idx !== -1) this.users[idx] = user;
    else this.users.push(user);
    LS.set('umid_users', this.users);
    if (sb) {
      const { error } = await sb.from('app_users').upsert(mapUserToDb(user), { onConflict: 'id' });
      if (error) console.error('User saqlash xatosi:', error.message);
    }
  },

  async upsertProduct(prod) {
    const idx = this.products.findIndex(p => p.id === prod.id);
    if (idx !== -1) this.products[idx] = prod;
    else this.products.push(prod);
    LS.set('umid_products', this.products);
    if (sb) {
      const { error } = await sb.from('products').upsert(mapProductToDb(prod), { onConflict: 'id' });
      if (error) console.error('Product saqlash xatosi:', error.message);
    }
  },

  async removeProduct(prodId) {
    this.products = this.products.filter(p => p.id !== prodId);
    LS.set('umid_products', this.products);
    if (sb) {
      const { error } = await sb.from('products').delete().eq('id', prodId);
      if (error) console.error("Product o'chirish xatosi:", error.message);
    }
  },

  async upsertCustomer(cust) {
    const idx = this.customers.findIndex(c => c.id === cust.id);
    if (idx !== -1) this.customers[idx] = cust;
    else this.customers.push(cust);
    LS.set('umid_customers', this.customers);
    if (sb) {
      const { error } = await sb.from('customers').upsert(mapCustomerToDb(cust), { onConflict: 'id' });
      if (error) console.error('Customer saqlash xatosi:', error.message);
    }
  },

  async upsertOrder(order, prepend = false) {
    const idx = this.orders.findIndex(o => o.id === order.id);
    if (idx !== -1) this.orders[idx] = order;
    else if (prepend) this.orders.unshift(order);
    else this.orders.push(order);
    LS.set('umid_orders', this.orders);
    if (sb) {
      const { error } = await sb.from('orders').upsert(mapOrderToDb(order), { onConflict: 'id' });
      if (error) console.error('Order saqlash xatosi:', error.message);
    }
  },

  saveCurrent() {
    LS.set('umid_current', this.current);
  }
};

async function syncFromCloud(showMsg = false) {
  await DB.loadFromCloud();
  if (DB.current && DB.current.role !== 'admin') {
    const fresh = DB.users.find(u => u.id === DB.current.id);
    if (fresh) {
      DB.current = fresh;
      DB.saveCurrent();
    }
  }
  const active = document.querySelector('.app-page:not(.hidden)');
  if (active) goTo(active.id);
  if (showMsg) toast("Baza bilan yangilandi! 🔄");
}

function fmt(n) {
  if (!n || isNaN(n)) return "0 so'm";
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function statusBadge(status) {
  const map = {
    pending:   ['badge badge-pending',   '⏳ Kutilmoqda'],
    on_way:    ['badge badge-on_way',    "🏍️ Yo'lda"],
    delivered: ['badge badge-delivered', '✅ Yetkazildi'],
    cancelled: ['badge badge-cancelled', '❌ Bekor'],
  };
  const [cls, label] = map[status] || ['badge', status];
  return `<span class="${cls}">${label}</span>`;
}

function toast(msg, type = 'ok') {
  const c = document.getElementById('toastContainer');
  const d = document.createElement('div');
  const bg = type === 'err' ? 'bg-red-700' : type === 'warn' ? 'bg-amber-600' : 'bg-slate-900';
  d.className = `${bg} text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold opacity-0 transition-opacity duration-300 pointer-events-auto`;
  d.textContent = msg;
  c.appendChild(d);
  requestAnimationFrame(() => d.classList.add('opacity-100'));
  setTimeout(() => { d.classList.remove('opacity-100'); setTimeout(() => d.remove(), 300); }, 3500);
}

function openModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function km(lat1, lng1, lat2, lng2) {
  const R = 6371, dL = (lat2 - lat1) * Math.PI / 180, dN = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dL / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dN / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function populateRegionSelects() {
  const opts = REGIONS.map(r => `<option value="${r}">${r}</option>`).join('');
  ['oRegion', 'cRegion'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = opts;
  });
  const filterOpts = `<option value="">Barcha hududlar</option>` + opts;
  ['orderRegionFilter', 'rptRegion'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = filterOpts;
  });
}

let selectedRole = '';

function switchAuthTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('form-login').classList.toggle('hidden', !isLogin);
  document.getElementById('form-register').classList.toggle('hidden', isLogin);
  document.getElementById('tab-login-btn').className =
    `auth-tab flex-1 py-3 text-sm font-bold ${isLogin ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 border-b-2 border-transparent'}`;
  document.getElementById('tab-register-btn').className =
    `auth-tab flex-1 py-3 text-sm font-bold ${!isLogin ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400 border-b-2 border-transparent'}`;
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

async function doLogin() {
  const phone = document.getElementById('loginPhone').value.trim();
  const pass  = document.getElementById('loginPass').value.trim();
  const errEl = document.getElementById('loginError');
  const btn   = document.getElementById('loginBtn');

  btn.disabled = true;
  btn.textContent = 'Tekshirilmoqda...';
  await DB.loadFromCloud();
  btn.disabled = false;
  btn.textContent = 'Kirish →';

  if (phone === ADMIN_CRED.phone && pass === ADMIN_CRED.password) {
    DB.current = { ...ADMIN_CRED };
    DB.saveCurrent();
    errEl.classList.add('hidden');
    bootApp();
    return;
  }

  const user = DB.users.find(u => u.phone === phone && u.password === pass);
  if (user) {
    DB.current = user;
    DB.saveCurrent();
    errEl.classList.add('hidden');
    bootApp();
  } else {
    errEl.classList.remove('hidden');
  }
}

async function doRegister() {
  const name  = document.getElementById('regName').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const pass  = document.getElementById('regPass').value.trim();
  const role  = document.getElementById('regRole').value;
  const errEl = document.getElementById('regError');
  const btn   = document.getElementById('registerBtn');

  if (!name || !phone || !pass || !role) {
    errEl.textContent = "Barcha maydonlarni to'ldiring va rolni tanlang!";
    errEl.classList.remove('hidden');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Saqlanmoqda...';
  await DB.loadFromCloud();

  if (phone === ADMIN_CRED.phone || DB.users.find(u => u.phone === phone)) {
    btn.disabled = false;
    btn.textContent = "Ro'yxatdan o'tish →";
    errEl.textContent = "Bu telefon raqam allaqachon ro'yxatdan o'tgan!";
    errEl.classList.remove('hidden');
    return;
  }

  const newUser = {
    id: 'u-' + uid(),
    name, phone, password: pass, role,
    cashOnHand: 0,
    cardOnHand: 0,
    courierDiscountLimit: role === 'dastavchik' ? 10 : 0,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  await DB.upsertUser(newUser);
  DB.current = newUser;
  DB.saveCurrent();
  btn.disabled = false;
  btn.textContent = "Ro'yxatdan o'tish →";
  errEl.classList.add('hidden');
  toast(`Xush kelibsiz, ${name}!`);
  bootApp();
}

function doLogout() {
  DB.current = null;
  DB.saveCurrent();
  document.getElementById('view-app').classList.add('hidden');
  document.getElementById('view-auth').classList.remove('hidden');
  toast('Tizimdan chiqildi');
}

const SIDEBAR_MENUS = {
  admin: [
    { id: 'page-dashboard',  icon: '📊', label: 'Dashboard' },
    { id: 'page-products',   icon: '📦', label: 'Mahsulotlar & Skidka' },
    { id: 'page-orders',     icon: '📋', label: 'Buyurtmalar' },
    { id: 'page-couriers',   icon: '🏍️', label: 'Dastavchiklar' },
    { id: 'page-customers',  icon: '🗺️', label: 'Mijozlar & Xarita' },
    { id: 'page-reports',    icon: '📈', label: 'Hisobotlar' },
  ],
  dastavchik: [
    { id: 'page-driver-home', icon: '🏍️', label: 'Yetkazish & Savdo' },
  ],
  klient: [
    { id: 'page-client-home', icon: '🛒', label: 'Zakaz berish' },
  ]
};

function canAccessPage(role, pageId) {
  return (SIDEBAR_MENUS[role] || []).some(x => x.id === pageId);
}

function bootApp() {
  const u = DB.current;
  document.getElementById('view-auth').classList.add('hidden');
  document.getElementById('view-app').classList.remove('hidden');

  document.getElementById('navUserName').textContent = u.name;
  document.getElementById('navUserPhone').textContent = u.phone;
  document.getElementById('navUserAvatar').textContent = u.name.slice(0, 2).toUpperCase();

  const badge = document.getElementById('headerRoleBadge');
  badge.textContent = u.role === 'admin' ? 'Admin' : u.role === 'dastavchik' ? 'Dastavchik' : 'Klient';
  badge.className = `text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
    u.role === 'admin' ? 'bg-purple-500/30 text-purple-100' :
    u.role === 'dastavchik' ? 'bg-emerald-500/30 text-emerald-100' : 'bg-sky-500/30 text-sky-100'
  }`;

  populateRegionSelects();
  renderSidebarNav(u.role);

  if (u.role === 'admin') goTo('page-dashboard');
  else if (u.role === 'dastavchik') goTo('page-driver-home');
  else goTo('page-client-home');
}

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
  const role = DB.current?.role;
  if (!canAccessPage(role, pageId)) {
    toast("Bu bo'limga kirish ruxsati yo'q!", 'err');
    return;
  }

  document.querySelectorAll('.app-page').forEach(el => el.classList.add('hidden'));
  const page = document.getElementById(pageId);
  if (page) page.classList.remove('hidden');

  document.querySelectorAll('.sidebar-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === pageId);
  });

  document.getElementById('mainSidebar').classList.add('-translate-x-full');
  document.getElementById('sidebarBackdrop').classList.add('hidden');

  if (pageId === 'page-dashboard')   renderDashboard();
  if (pageId === 'page-driver-home') renderDriverHome();
  if (pageId === 'page-client-home') renderClientHome();
  if (pageId === 'page-products')    renderProductsPage();
  if (pageId === 'page-orders')      renderOrdersPage();
  if (pageId === 'page-couriers')    renderCouriersPage();
  if (pageId === 'page-customers')   renderCustomersPage();
  if (pageId === 'page-reports')     renderReportsPage();
}

function toggleSidebar() {
  document.getElementById('mainSidebar').classList.toggle('-translate-x-full');
  document.getElementById('sidebarBackdrop').classList.toggle('hidden');
}

let salesChartInst = null;
let regionChartInst = null;

function renderDashboard() {
  if (DB.current?.role !== 'admin') return;
  const orders = DB.orders;
  const totalSales    = orders.reduce((s, o) => s + (o.subtotal || 0), 0);
  const totalDiscount = orders.reduce((s, o) => s + (o.totalDiscount || 0), 0);
  const netRevenue    = orders.reduce((s, o) => s + (o.finalAmount || 0), 0);

  document.getElementById('kpiTotalSales').textContent = fmt(totalSales);
  document.getElementById('kpiNetRevenue').textContent = fmt(netRevenue);
  document.getElementById('kpiDiscounts').textContent  = fmt(totalDiscount);
  document.getElementById('kpiOrderCount').textContent = orders.length + ' ta';

  const tbody = document.getElementById('recentOrdersBody');
  const recent = [...orders].slice(0, 6);
  tbody.innerHTML = recent.length ? recent.map(o => `
    <tr>
      <td class="py-2 pr-3 font-mono font-bold text-indigo-600">${o.id}</td>
      <td class="py-2 pr-3 font-semibold text-slate-800">${o.customerName}</td>
      <td class="py-2 pr-3 text-slate-600">${o.region || '—'}</td>
      <td class="py-2 pr-3 font-bold text-slate-900">${fmt(o.finalAmount)}</td>
      <td class="py-2 pr-3 text-slate-500">${o.courierName || '—'}</td>
      <td class="py-2">${statusBadge(o.status)}</td>
    </tr>
  `).join('') : `<tr><td colspan="6" class="py-6 text-center text-slate-400">Buyurtmalar mavjud emas</td></tr>`;

  const ctx = document.getElementById('salesChart');
  if (ctx) {
    if (salesChartInst) salesChartInst.destroy();
    const days = [], salesData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().slice(0, 10);
      days.push(d.toLocaleDateString('uz', { weekday: 'short' }));
      salesData.push(
        orders.filter(o => o.createdAt && o.createdAt.startsWith(dStr))
              .reduce((s, o) => s + (o.finalAmount || 0), 0)
      );
    }
    salesChartInst = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [{ label: "Sof Tushum (so'm)", data: salesData, backgroundColor: '#4f46e5', borderRadius: 8 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { callback: v => v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : (v / 1000) + 'K' }, grid: { color: '#f1f5f9' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  const rCtx = document.getElementById('regionChart');
  if (rCtx) {
    if (regionChartInst) regionChartInst.destroy();
    const map = {};
    orders.forEach(o => {
      const r = o.region || 'Boshqa hudud';
      map[r] = (map[r] || 0) + (o.finalAmount || 0);
    });
    const labels = Object.keys(map);
    const vals = Object.values(map);
    regionChartInst = new Chart(rCtx, {
      type: 'doughnut',
      data: {
        labels: labels.length ? labels : ["Ma'lumot yo'q"],
        datasets: [{
          data: vals.length ? vals : [1],
          backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6', '#ef4444', '#64748b']
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 11 } } } } }
    });
  }
}

function renderDriverHome() {
  const u = DB.current;
  if (!u || u.role !== 'dastavchik') return;

  document.getElementById('driverCash').textContent = fmt(u.cashOnHand || 0);
  document.getElementById('driverCard').textContent = fmt(u.cardOnHand || 0);

  const myOrders = DB.orders.filter(o => o.courierId === u.id || o.createdById === u.id);
  const container = document.getElementById('driverOrdersList');

  if (!myOrders.length) {
    container.innerHTML = `<div class="text-center py-8 text-slate-400 text-sm">Hozircha buyurtma yoki savdo yo'q. "Tovar Sotish" tugmasi bilan yangi savdo kiriting.</div>`;
    return;
  }

  container.innerHTML = myOrders.map(o => `
    <div class="border border-slate-200 rounded-2xl p-4 hover:border-indigo-300 transition bg-white">
      <div class="flex items-start justify-between gap-2 mb-2">
        <div>
          <span class="font-mono font-bold text-xs text-indigo-600">#${o.id}</span>
          <span class="text-[11px] text-slate-400 ml-2">${o.createdAt}</span>
          <div class="font-bold text-slate-900 text-sm mt-0.5">${o.customerName}</div>
          <div class="text-xs text-slate-600 mt-0.5">
            📞 <a href="tel:${o.customerPhone}" class="text-indigo-600 font-semibold hover:underline">${o.customerPhone}</a>
          </div>
          <div class="text-xs text-slate-500 mt-0.5">📍 <b>${o.region || 'Hudud'}:</b> ${o.address || "Manzil ko'rsatilmagan"}</div>
        </div>
        <div class="text-right">
          ${statusBadge(o.status)}
          <div class="font-black text-sm text-slate-900 mt-1.5">${fmt(o.finalAmount)}</div>
          ${o.totalDiscount > 0 ? `<div class="text-[10px] text-amber-600 font-semibold">Skidka: -${fmt(o.totalDiscount)}</div>` : ''}
        </div>
      </div>
      <div class="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100">
        <button onclick="openRouteModal('${o.id}')"
          class="flex-1 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-bold transition">
          🗺️ Qayerga borish (Marshrut)
        </button>
        ${o.status !== 'delivered' ? `
          <button onclick="markDelivered('${o.id}')"
            class="flex-1 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl text-xs font-bold transition">
            ✅ Yetkazildi
          </button>
        ` : ''}
        <button onclick="openReceiptModal('${o.id}')"
          class="px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-bold">🧾 Chek</button>
      </div>
    </div>
  `).join('');
}

async function markDelivered(orderId) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;
  o.status = 'delivered';

  const courier = DB.current.role === 'dastavchik' ? DB.current : DB.users.find(u => u.id === o.courierId);
  if (courier) {
    if (o.paymentMethod === 'card') courier.cardOnHand = (courier.cardOnHand || 0) + (o.finalAmount || 0);
    else courier.cashOnHand = (courier.cashOnHand || 0) + (o.finalAmount || 0);

    if (DB.current.id === courier.id) {
      DB.current = { ...courier };
      DB.saveCurrent();
    }
    await DB.upsertUser({ ...courier });
  }

  await DB.upsertOrder(o);
  toast('Buyurtma yetkazildi deb belgilandi! ✅');
  renderDriverHome();
}

let cart = [];

function renderClientHome() {
  renderClientCatalog();
  renderClientOrders();
  updateCartBadge();
}

function renderClientCatalog() {
  const grid = document.getElementById('clientProductGrid');
  if (!grid) return;
  const q = (document.getElementById('clientSearch')?.value || '').toLowerCase();
  const prods = DB.products.filter(p => !q || p.name.toLowerCase().includes(q));

  grid.innerHTML = prods.length ? prods.map(p => {
    const disc = getProductDiscount(p);
    const finalPrice = Math.max(0, p.price - disc);
    const img = (p.images && p.images[0])
      ? `<img src="${p.images[0]}" class="w-full h-32 object-cover">`
      : `<div class="w-full h-32 bg-slate-100 flex items-center justify-center text-3xl">📦</div>`;

    return `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition flex flex-col justify-between">
        <div>
          <div class="relative">
            ${img}
            ${disc > 0 ? `<span class="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
              -${p.discountVal}${p.discountType === 'percent' ? '%' : " so'm"}
            </span>` : ''}
          </div>
          <div class="p-3 pb-1">
            <h4 class="font-bold text-slate-800 text-xs line-clamp-2 mb-1">${p.name}</h4>
            <div class="flex items-baseline gap-1.5 mb-2">
              <span class="text-sm font-black text-indigo-700">${fmt(finalPrice)}</span>
              ${disc > 0 ? `<span class="text-[10px] text-slate-400 line-through">${fmt(p.price)}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="p-3 pt-1">
          <div class="flex items-center gap-1.5">
            <div class="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
              <button onclick="adjustCartQty('${p.id}', -1)" class="px-2 py-1 text-slate-700 hover:bg-slate-200 text-sm font-bold">−</button>
              <span id="clientQty_${p.id}" class="px-2 text-xs font-bold text-slate-900">1</span>
              <button onclick="adjustCartQty('${p.id}', 1)"  class="px-2 py-1 text-slate-700 hover:bg-slate-200 text-sm font-bold">+</button>
            </div>
            <button onclick="addToCart('${p.id}')" class="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition">
              Zakazga qo'shish
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('') : `<div class="col-span-full text-center py-10 text-slate-400">Hozircha tovarlar mavjud emas</div>`;
}

function adjustCartQty(prodId, delta) {
  const el = document.getElementById(`clientQty_${prodId}`);
  if (!el) return;
  let val = parseInt(el.textContent, 10) + delta;
  if (val < 1) val = 1;
  el.textContent = val;
}

function addToCart(prodId) {
  const p = DB.products.find(x => x.id === prodId);
  if (!p) return;
  const qtyEl = document.getElementById(`clientQty_${prodId}`);
  const qty = qtyEl ? Math.max(1, parseInt(qtyEl.textContent, 10) || 1) : 1;

  const existing = cart.find(i => i.product.id === prodId);
  if (existing) existing.qty += qty;
  else cart.push({ product: p, qty });

  updateCartBadge();
  toast(`"${p.name}" savatchaga qo'shildi!`);
}

function updateCartBadge() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = total;
}

function openCartDrawer() {
  if (!cart.length) { toast("Savatcha bo'sh! Avval tovar tanlang.", 'warn'); return; }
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
    const disc = getProductDiscount(item.product);
    const unitPrice = Math.max(0, item.product.price - disc);
    const lineTotal = unitPrice * item.qty;
    total += lineTotal;
    return `
      <div class="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/70">
        <div class="w-12 h-12 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
          ${item.product.images && item.product.images[0]
            ? `<img src="${item.product.images[0]}" class="w-full h-full object-cover">`
            : `<div class="w-full h-full flex items-center justify-center text-xl">📦</div>`}
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-xs font-bold text-slate-800 truncate">${item.product.name}</div>
          <div class="text-xs text-indigo-700 font-black">${fmt(unitPrice)} × ${item.qty} = ${fmt(lineTotal)}</div>
        </div>
        <div class="flex items-center gap-1 flex-shrink-0">
          <button onclick="cartChangeQty(${idx},-1)" class="w-6 h-6 bg-white border border-slate-200 rounded text-slate-700 font-bold text-sm">−</button>
          <span class="text-xs font-black w-5 text-center">${item.qty}</span>
          <button onclick="cartChangeQty(${idx},1)"  class="w-6 h-6 bg-white border border-slate-200 rounded text-slate-700 font-bold text-sm">+</button>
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
  const snapshot = [...cart];
  closeCartDrawer();
  openOrderModal('klient');
  setTimeout(() => {
    clearOrderItems();
    snapshot.forEach(item => addItemRowWithData(item.product.id, item.qty));
    recalc();
  }, 200);
}

function renderClientOrders() {
  const u = DB.current;
  const tbody = document.getElementById('clientOrderHistory');
  if (!tbody) return;
  const myOrders = DB.orders.filter(o => o.clientId === u.id || o.customerPhone === u.phone);
  tbody.innerHTML = myOrders.length ? myOrders.map(o => `
    <tr>
      <td class="py-2 pr-3 font-mono font-bold text-indigo-600">#${o.id}</td>
      <td class="py-2 pr-3 text-slate-500">${o.createdAt}</td>
      <td class="py-2 pr-3 text-slate-700">${o.region || ''}, ${o.address || ''}</td>
      <td class="py-2 pr-3 font-bold text-slate-900">${fmt(o.finalAmount)}</td>
      <td class="py-2">${statusBadge(o.status)}</td>
    </tr>
  `).join('') : `<tr><td colspan="5" class="py-6 text-center text-slate-400">Siz hali zakaz bermagansiz</td></tr>`;
}

function getProductDiscount(p) {
  if (!p.discountVal || p.discountVal <= 0) return 0;
  if (p.discountType === 'percent') return p.price * p.discountVal / 100;
  return p.discountVal;
}

function renderProductsPage() {
  if (DB.current?.role !== 'admin') return;
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const q = (document.getElementById('productSearch')?.value || '').toLowerCase();
  const prods = DB.products.filter(p => !q || p.name.toLowerCase().includes(q));

  grid.innerHTML = prods.length ? prods.map(p => {
    const disc = getProductDiscount(p);
    const finalPrice = Math.max(0, p.price - disc);
    const imgs = p.images || [];
    return `
      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition group">
        <div class="relative h-32 bg-slate-100 overflow-hidden">
          ${imgs[0]
            ? `<img src="${imgs[0]}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">`
            : `<div class="w-full h-full flex items-center justify-center text-4xl text-slate-300">📦</div>`}
          ${disc > 0 ? `<span class="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
            -${p.discountVal}${p.discountType === 'percent' ? '%' : " so'm"}
          </span>` : ''}
        </div>
        <div class="p-3">
          <h4 class="font-bold text-slate-800 text-xs line-clamp-2 mb-1">${p.name}</h4>
          <div class="flex items-baseline gap-1.5 mb-2">
            <span class="text-sm font-black text-indigo-700">${fmt(finalPrice)}</span>
            ${disc > 0 ? `<span class="text-[10px] text-slate-400 line-through">${fmt(p.price)}</span>` : ''}
          </div>
          <div class="flex gap-1 mt-1">
            <button onclick="editProduct('${p.id}')" class="flex-1 py-1 bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-lg text-[11px] font-bold transition">✏️ Tahrir</button>
            <button onclick="deleteProduct('${p.id}')" class="py-1 px-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-lg text-[11px] font-bold transition">🗑️</button>
          </div>
        </div>
      </div>
    `;
  }).join('') : `<div class="col-span-full text-center py-12 text-slate-400">Mahsulotlar mavjud emas</div>`;
}

function openProductModal(productId = null) {
  document.getElementById('editProdId').value = '';
  document.getElementById('pName').value = '';
  document.getElementById('pPrice').value = '';
  document.getElementById('pDiscountVal').value = '0';
  document.getElementById('pDiscountType').value = 'percent';
  document.getElementById('productModalTitle').textContent = "Yangi Tovar Qo'shish";

  ['1', '2', '3'].forEach(n => {
    const prev = document.getElementById('imgPreview' + n);
    const plac = document.getElementById('imgPlaceholder' + n);
    const inp  = document.getElementById('imgInput' + n);
    if (prev) { prev.src = ''; prev.classList.add('hidden'); }
    if (plac) plac.classList.remove('hidden');
    if (inp) inp.value = '';
  });

  if (productId) {
    const p = DB.products.find(x => x.id === productId);
    if (p) {
      document.getElementById('editProdId').value = p.id;
      document.getElementById('pName').value = p.name;
      document.getElementById('pPrice').value = p.price;
      document.getElementById('pDiscountVal').value = p.discountVal || 0;
      document.getElementById('pDiscountType').value = p.discountType || 'percent';
      document.getElementById('productModalTitle').textContent = 'Tovarni Tahrirlash';

      (p.images || []).forEach((imgSrc, i) => {
        const prev = document.getElementById('imgPreview' + (i + 1));
        const plac = document.getElementById('imgPlaceholder' + (i + 1));
        if (prev && imgSrc) { prev.src = imgSrc; prev.classList.remove('hidden'); }
        if (plac && imgSrc) plac.classList.add('hidden');
      });
    }
  }
  openModal('productModal');
}

function editProduct(id) { openProductModal(id); }

async function deleteProduct(id) {
  if (!confirm("Ushbu tovarni o'chirishni tasdiqlaysizmi?")) return;
  await DB.removeProduct(id);
  toast("Tovar o'chirildi");
  renderProductsPage();
}

function previewImg(input, previewId, placeholderId) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  if (file.size > 2 * 1024 * 1024) {
    toast("Rasm hajmi 2MB dan oshmasin!", 'warn');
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
  const price    = parseFloat(document.getElementById('pPrice').value) || 0;
  const discVal  = parseFloat(document.getElementById('pDiscountVal').value) || 0;
  const discType = document.getElementById('pDiscountType').value;
  const editId   = document.getElementById('editProdId').value;

  const img1 = await getImgBase64('imgInput1');
  const img2 = await getImgBase64('imgInput2');
  const img3 = await getImgBase64('imgInput3');

  let images = [];
  let existing = null;
  if (editId) {
    existing = DB.products.find(p => p.id === editId);
    images = existing ? [...(existing.images || [])] : [];
  }
  if (img1) images[0] = img1;
  if (img2) images[1] = img2;
  if (img3) images[2] = img3;
  images = images.filter(Boolean);

  const prodObj = editId && existing
    ? { ...existing, name, price, discountVal: discVal, discountType: discType, images }
    : {
        id: 'p-' + uid(), name, price,
        discountVal: discVal, discountType: discType,
        images, createdAt: new Date().toISOString().slice(0, 10)
      };

  await DB.upsertProduct(prodObj);
  closeModal('productModal');
  toast(editId ? 'Tovar yangilandi! ✅' : "Yangi tovar qo'shildi! 📦");
  renderProductsPage();
}

function renderOrdersPage() {
  if (DB.current?.role !== 'admin') return;
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;

  const q = (document.getElementById('orderSearch')?.value || '').toLowerCase();
  const statusF = document.getElementById('orderStatusFilter')?.value || '';
  const regionF = document.getElementById('orderRegionFilter')?.value || '';

  let orders = DB.orders;
  if (q) orders = orders.filter(o =>
    o.id.toLowerCase().includes(q) ||
    (o.customerName || '').toLowerCase().includes(q) ||
    (o.customerPhone || '').toLowerCase().includes(q)
  );
  if (statusF) orders = orders.filter(o => o.status === statusF);
  if (regionF) orders = orders.filter(o => (o.region || '') === regionF);

  tbody.innerHTML = orders.length ? orders.map(o => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-2 pr-3 font-mono font-bold text-indigo-600">#${o.id}</td>
      <td class="py-2 pr-3 text-slate-500 whitespace-nowrap">${o.createdAt}</td>
      <td class="py-2 pr-3">
        <div class="font-bold text-slate-800 text-xs">${o.customerName}</div>
        <div class="text-[11px] text-slate-400">${o.customerPhone}</div>
      </td>
      <td class="py-2 pr-3 text-xs">
        <div class="font-semibold text-slate-700">${o.region || '—'}</div>
        <div class="text-[11px] text-slate-400">${o.address || ''}</div>
      </td>
      <td class="py-2 pr-3 text-xs font-semibold text-amber-700">${fmt(o.totalProductDiscount || 0)}</td>
      <td class="py-2 pr-3 text-xs font-semibold text-orange-700">${fmt(o.orderDiscountAmount || 0)}</td>
      <td class="py-2 pr-3 text-xs font-semibold text-purple-700">${fmt(o.courierDiscountAmount || 0)}</td>
      <td class="py-2 pr-3 font-black text-slate-900 text-xs">${fmt(o.finalAmount)}</td>
      <td class="py-2 pr-3 text-xs text-slate-600">${o.courierName || '—'}</td>
      <td class="py-2 pr-3">${statusBadge(o.status)}</td>
      <td class="py-2 text-right">
        <div class="flex items-center justify-end gap-1">
          <button onclick="openRouteModal('${o.id}')" class="p-1 text-slate-500 hover:text-blue-600 text-xs" title="Xarita">🗺️</button>
          <button onclick="openReceiptModal('${o.id}')" class="p-1 text-slate-500 hover:text-indigo-600 text-xs" title="Chek">🧾</button>
          <select onchange="changeStatus('${o.id}',this.value)" class="text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-0.5">
            <option value="pending"   ${o.status === 'pending'   ? 'selected' : ''}>Kutilmoqda</option>
            <option value="on_way"    ${o.status === 'on_way'    ? 'selected' : ''}>Yo'lda</option>
            <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Yetkazildi</option>
            <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>Bekor</option>
          </select>
        </div>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="11" class="py-8 text-center text-slate-400">Buyurtmalar mavjud emas</td></tr>`;
}

async function changeStatus(orderId, newStatus) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;
  o.status = newStatus;
  await DB.upsertOrder(o);
  toast("Holat o'zgartirildi!");
  renderOrdersPage();
}

let oMap = null, oMarker = null;
let currentModalMode = 'admin';

function openOrderModal(mode = null) {
  const role = mode || DB.current.role;
  currentModalMode = role;

  document.getElementById('oCustomerName').value = '';
  document.getElementById('oCustomerPhone').value = '';
  document.getElementById('oAddress').value = '';
  document.getElementById('oOrderDiscVal').value = '0';
  document.getElementById('oCourierDiscVal').value = '0';

  const titleEl = document.getElementById('orderModalTitle');
  const lblName = document.getElementById('lblCustName');
  const discSec = document.getElementById('discountSection');
  const courierWrap = document.getElementById('courierSelectWrap');

  if (role === 'klient') {
    titleEl.innerHTML = `<span>🛒</span>Yangi Zakaz Berish`;
    lblName.textContent = 'Sizning ismingiz';
    document.getElementById('oCustomerName').value = DB.current.name || '';
    document.getElementById('oCustomerPhone').value = DB.current.phone || '';
    discSec.classList.add('hidden');
    courierWrap.classList.add('hidden');
  } else if (role === 'dastavchik') {
    titleEl.innerHTML = `<span>🏍️</span>Tovar Sotish (Mijoz va Manzilni Kiriting)`;
    lblName.textContent = "Sotib olayotgan odam ismi / Do'kon";
    discSec.classList.remove('hidden');
    courierWrap.classList.remove('hidden');
  } else {
    titleEl.innerHTML = `<span>📋</span>Yangi Buyurtma`;
    lblName.textContent = "Mijoz ismi / Do'kon";
    discSec.classList.remove('hidden');
    courierWrap.classList.remove('hidden');
  }

  const orderDiscInput = document.getElementById('oOrderDiscVal');
  const orderDiscType  = document.getElementById('oOrderDiscType');
  if (orderDiscInput && orderDiscType) {
    const isAdmin = role === 'admin';
    orderDiscInput.disabled = !isAdmin;
    orderDiscType.disabled  = !isAdmin;
  }

  const dl = document.getElementById('custList');
  if (dl) dl.innerHTML = DB.customers.map(c => `<option value="${c.name}">`).join('');

  const couriers = DB.users.filter(u => u.role === 'dastavchik');
  const sel = document.getElementById('oCourierId');
  if (sel) {
    if (role === 'dastavchik') {
      sel.innerHTML = `<option value="${DB.current.id}">${DB.current.name}</option>`;
      sel.disabled = true;
      document.getElementById('courierLimitHint').textContent = `Sizning skidka limitingiz: ${DB.current.courierDiscountLimit || 0}%`;
    } else {
      sel.disabled = false;
      sel.innerHTML = `<option value="">— Dastavchikni tanlang —</option>` + couriers.map(c =>
        `<option value="${c.id}">${c.name} (limit: ${c.courierDiscountLimit || 0}%)</option>`
      ).join('');
      document.getElementById('courierLimitHint').textContent = '';
    }
  }

  clearOrderItems();
  if (DB.products.length) addItemRow(DB.products[0].id);
  else addItemRow();

  recalc();
  openModal('orderModal');
  setTimeout(() => initOrderMap(), 250);
}

function initOrderMap(lat = 41.3111, lng = 69.2797) {
  const el = document.getElementById('orderMapPicker');
  if (!el) return;
  if (oMap) { oMap.remove(); oMap = null; }

  oMap = L.map('orderMapPicker').setView([lat, lng], 12);
  L.tileLayer(CARTO_TILES, { attribution: CARTO_ATTR, maxZoom: 19 }).addTo(oMap);

  oMarker = L.marker([lat, lng], { draggable: true }).addTo(oMap);
  oMarker.on('dragend', e => updateCoordLabel(e.target.getLatLng()));
  oMap.on('click', e => { oMarker.setLatLng(e.latlng); updateCoordLabel(e.latlng); });
  updateCoordLabel({ lat, lng });
  oMap.invalidateSize();
}

function updateCoordLabel(latlng) {
  const el = document.getElementById('oCoordLabel');
  if (el) el.textContent = `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`;
}

function getMyGPS() {
  if (!navigator.geolocation) { toast("GPS qo'llab-quvvatlanmaydi", 'warn'); return; }
  toast('GPS aniqlanmoqda...');
  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude: lat, longitude: lng } = pos.coords;
    if (oMap && oMarker) {
      oMap.setView([lat, lng], 15);
      oMarker.setLatLng([lat, lng]);
      updateCoordLabel({ lat, lng });
    }
    toast('GPS lokatsiya olindi! 📍');
  }, err => toast('GPS xatolik: ' + err.message, 'err'));
}

function onCustomerTypeAhead(val) {
  const c = DB.customers.find(x => x.name.toLowerCase() === val.toLowerCase());
  if (!c) return;
  document.getElementById('oCustomerPhone').value = c.phone || '';
  if (c.region) document.getElementById('oRegion').value = c.region;
  document.getElementById('oAddress').value = c.address || '';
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

function addItemRow(preselectId = null, preselectQty = 1) {
  const tbody = document.getElementById('orderItemsBody');
  if (!tbody) return;
  if (!DB.products.length) {
    toast("Avval mahsulot qo'shing!", 'warn');
    return;
  }
  const rowId = 'row-' + uid();
  const div = document.createElement('div');
  div.id = rowId;
  div.className = 'flex items-center gap-2 bg-slate-50 rounded-xl p-2.5 border border-slate-200/70';
  div.innerHTML = `
    <select onchange="onItemChange('${rowId}')" class="flex-1 form-input py-1.5 text-xs font-semibold">
      ${DB.products.map(p => `<option value="${p.id}" ${p.id === preselectId ? 'selected' : ''}>${p.name} (${fmt(p.price)})</option>`).join('')}
    </select>
    <input type="number" value="${preselectQty}" min="1" oninput="onItemChange('${rowId}')"
      class="w-16 form-input py-1.5 text-xs font-bold text-center">
    <div class="text-xs font-black text-slate-900 w-24 text-right row-total">0 so'm</div>
    <button type="button" onclick="document.getElementById('${rowId}').remove();recalc();" class="text-slate-400 hover:text-red-500 text-sm flex-shrink-0">✕</button>
  `;
  tbody.appendChild(div);
  onItemChange(rowId);
}

function addItemRowWithData(prodId, qty) {
  addItemRow(prodId, qty);
}

function onItemChange(rowId) {
  const row = document.getElementById(rowId);
  if (!row) return;
  const sel = row.querySelector('select');
  const qtyInput = row.querySelector('input[type="number"]');
  const totalEl = row.querySelector('.row-total');
  if (!sel || !qtyInput || !totalEl) return;

  const p = DB.products.find(x => x.id === sel.value);
  const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
  if (p) {
    const disc = getProductDiscount(p);
    const unitPrice = Math.max(0, p.price - disc);
    totalEl.textContent = fmt(unitPrice * qty);
  }
  recalc();
}

function getOrderItemsData() {
  const rows = document.querySelectorAll('#orderItemsBody > div');
  const items = [];
  let subtotal = 0;
  let totalProductDiscount = 0;

  rows.forEach(row => {
    const sel = row.querySelector('select');
    const qtyInput = row.querySelector('input[type="number"]');
    if (!sel || !qtyInput) return;
    const p = DB.products.find(x => x.id === sel.value);
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    if (!p) return;

    const disc = getProductDiscount(p);
    const baseTotal = p.price * qty;
    const itemDiscAmt = Math.min(baseTotal, disc * qty);
    subtotal += baseTotal;
    totalProductDiscount += itemDiscAmt;
    items.push({
      productId: p.id, name: p.name, qty,
      unitPrice: p.price,
      discountAmount: itemDiscAmt,
      lineTotal: Math.max(0, baseTotal - itemDiscAmt)
    });
  });

  return { items, subtotal, totalProductDiscount };
}

function recalc() {
  const { subtotal, totalProductDiscount } = getOrderItemsData();
  const afterProdDisc = Math.max(0, subtotal - totalProductDiscount);

  const orderDiscVal  = currentModalMode === 'klient' ? 0 : (parseFloat(document.getElementById('oOrderDiscVal')?.value) || 0);
  const orderDiscType = document.getElementById('oOrderDiscType')?.value || 'percent';
  const rawOrderDisc  = orderDiscType === 'percent' ? (afterProdDisc * orderDiscVal / 100) : orderDiscVal;
  const orderDiscAmt  = Math.min(afterProdDisc, Math.max(0, rawOrderDisc));

  const afterOrderDisc = Math.max(0, afterProdDisc - orderDiscAmt);

  const courierDiscVal  = currentModalMode === 'klient' ? 0 : (parseFloat(document.getElementById('oCourierDiscVal')?.value) || 0);
  const courierDiscType = document.getElementById('oCourierDiscType')?.value || 'percent';
  const rawCourierDisc  = courierDiscType === 'percent' ? (afterOrderDisc * courierDiscVal / 100) : courierDiscVal;
  const courierDiscAmt  = Math.min(afterOrderDisc, Math.max(0, rawCourierDisc));

  const totalDiscount = totalProductDiscount + orderDiscAmt + courierDiscAmt;
  const grandTotal = Math.max(0, subtotal - totalDiscount);

  document.getElementById('calcProdDiscount').textContent = fmt(totalProductDiscount);
  document.getElementById('calcSubtotal').textContent = fmt(subtotal);
  document.getElementById('calcTotalDiscount').textContent = '-' + fmt(totalDiscount);
  document.getElementById('calcGrandTotal').textContent = fmt(grandTotal);
}

async function submitOrder() {
  const name    = document.getElementById('oCustomerName').value.trim();
  const phone   = document.getElementById('oCustomerPhone').value.trim();
  const region  = document.getElementById('oRegion').value;
  const address = document.getElementById('oAddress').value.trim();
  const courierId = document.getElementById('oCourierId').value;
  const paymentMethod = document.getElementById('oPayment').value;

  if (!name || !phone) {
    toast("Ismi va telefon raqamni kiriting!", 'warn');
    return;
  }
  if (currentModalMode === 'dastavchik' && !address) {
    toast("Dastavchik manzilni ham kiritishi shart!", 'warn');
    return;
  }

  const { items, subtotal, totalProductDiscount } = getOrderItemsData();
  if (!items.length) {
    toast("Kamida 1 ta tovar tanlang!", 'warn');
    return;
  }

  const afterProdDisc = Math.max(0, subtotal - totalProductDiscount);

  const orderDiscVal  = currentModalMode === 'klient' ? 0 : (parseFloat(document.getElementById('oOrderDiscVal').value) || 0);
  const orderDiscType = document.getElementById('oOrderDiscType').value;
  const rawOrderDisc  = orderDiscType === 'percent' ? (afterProdDisc * orderDiscVal / 100) : orderDiscVal;
  const orderDiscAmt  = Math.min(afterProdDisc, Math.max(0, rawOrderDisc));

  const afterOrderDisc = Math.max(0, afterProdDisc - orderDiscAmt);

  const courierDiscVal  = currentModalMode === 'klient' ? 0 : (parseFloat(document.getElementById('oCourierDiscVal').value) || 0);
  const courierDiscType = document.getElementById('oCourierDiscType').value;
  const rawCourierDisc  = courierDiscType === 'percent' ? (afterOrderDisc * courierDiscVal / 100) : courierDiscVal;
  const courierDiscAmt  = Math.min(afterOrderDisc, Math.max(0, rawCourierDisc));

  const courierUser = DB.users.find(u => u.id === courierId) || (DB.current.role === 'dastavchik' ? DB.current : null);
  if (courierUser && currentModalMode !== 'klient') {
    const limitPct = courierUser.courierDiscountLimit || 0;
    const effectivePct = afterOrderDisc > 0 ? (courierDiscAmt / afterOrderDisc) * 100 : 0;
    if (effectivePct > limitPct + 0.001) {
      toast(`Dastavchik maksimal skidka limiti: ${limitPct}%`, 'err');
      return;
    }
  }

  const totalDiscount = totalProductDiscount + orderDiscAmt + courierDiscAmt;
  const finalAmount   = Math.max(0, subtotal - totalDiscount);

  let lat = 41.3111, lng = 69.2797;
  if (oMarker) { const p = oMarker.getLatLng(); lat = p.lat; lng = p.lng; }

  let existCust = DB.customers.find(c => c.phone === phone);
  if (!existCust) {
    existCust = { id: 'c-' + uid(), name, phone, region, address, lat, lng };
  } else {
    existCust = { ...existCust, name, region, address: address || existCust.address, lat, lng };
  }
  await DB.upsertCustomer(existCust);

  const newOrder = {
    id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    createdById: DB.current.id,
    clientId: DB.current.role === 'klient' ? DB.current.id : null,
    customerId: existCust.id,
    customerName: name,
    customerPhone: phone,
    region, address, lat, lng,
    courierId: courierUser ? courierUser.id : (courierId || ''),
    courierName: courierUser ? courierUser.name : '',
    paymentMethod,
    status: currentModalMode === 'klient' ? 'pending' : 'on_way',
    items,
    subtotal,
    totalProductDiscount,
    orderDiscountAmount: orderDiscAmt,
    courierDiscountAmount: courierDiscAmt,
    totalDiscount,
    finalAmount
  };

  await DB.upsertOrder(newOrder, true);
  cart = [];
  updateCartBadge();
  closeModal('orderModal');
  toast(`#${newOrder.id} bazaga saqlandi! ✅`);
  openReceiptModal(newOrder.id);

  const role = DB.current.role;
  if (role === 'admin') renderDashboard();
  if (role === 'dastavchik') renderDriverHome();
  if (role === 'klient') renderClientHome();
}

let routeMapInst = null;
let routeTargetLat = 41.3111, routeTargetLng = 69.2797;

function openRouteModal(orderId) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;
  routeTargetLat = o.lat || 41.3111;
  routeTargetLng = o.lng || 69.2797;

  document.getElementById('routeTargetInfo').innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <div class="font-black text-slate-900 text-sm">${o.customerName} (#${o.id})</div>
        <div class="text-slate-600">📞 <a href="tel:${o.customerPhone}" class="text-indigo-600 font-bold">${o.customerPhone}</a></div>
        <div class="text-slate-700 mt-0.5">📍 <b>${o.region || ''}:</b> ${o.address || ''}</div>
      </div>
      <div class="text-right">
        <div class="text-xs text-slate-400">To'lov</div>
        <div class="font-black text-emerald-600 text-sm">${fmt(o.finalAmount)}</div>
      </div>
    </div>
  `;

  openModal('routeModal');

  setTimeout(() => {
    const el = document.getElementById('routeMap');
    if (!el) return;
    if (routeMapInst) { routeMapInst.remove(); routeMapInst = null; }

    routeMapInst = L.map('routeMap').setView([routeTargetLat, routeTargetLng], 14);
    L.tileLayer(CARTO_TILES, { attribution: CARTO_ATTR, maxZoom: 19 }).addTo(routeMapInst);

    const redIcon = L.divIcon({
      html: `<div style="background:#ef4444;width:28px;height:28px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:white;font-size:13px;">📍</div>`,
      className: '', iconAnchor: [14, 14]
    });
    L.marker([routeTargetLat, routeTargetLng], { icon: redIcon }).addTo(routeMapInst)
      .bindPopup(`<b>${o.customerName}</b><br>${o.region || ''}, ${o.address || ''}`).openPopup();

    const nearby = DB.orders
      .filter(x => x.id !== orderId && x.status !== 'delivered' && x.status !== 'cancelled' && x.lat && x.lng)
      .map(x => ({ ...x, dist: km(routeTargetLat, routeTargetLng, x.lat, x.lng) }))
      .filter(x => x.dist <= 5)
      .sort((a, b) => a.dist - b.dist);

    const blueIcon = L.divIcon({
      html: `<div style="background:#3b82f6;width:20px;height:20px;border-radius:50%;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.25);"></div>`,
      className: '', iconAnchor: [10, 10]
    });

    nearby.forEach(x => {
      L.marker([x.lat, x.lng], { icon: blueIcon }).addTo(routeMapInst)
        .bindPopup(`<b>${x.customerName}</b><br>${x.address || ''}<br><small>${x.dist.toFixed(1)} km</small>`);
    });

    routeMapInst.invalidateSize();

    const listEl = document.getElementById('nearbyOrdersList');
    listEl.innerHTML = nearby.length ? nearby.map(x => `
      <div class="flex items-center justify-between p-2.5 bg-blue-50 rounded-xl text-xs">
        <div>
          <span class="font-mono font-bold text-blue-700">#${x.id}</span>
          <div class="font-bold text-slate-800">${x.customerName}</div>
          <div class="text-slate-500">${x.region || ''}, ${x.address || ''}</div>
        </div>
        <div class="text-right flex-shrink-0">
          <div class="font-black text-slate-900">${fmt(x.finalAmount)}</div>
          <div class="text-blue-600 font-bold">${x.dist.toFixed(1)} km</div>
        </div>
      </div>
    `).join('') : `<div class="text-center py-4 text-slate-400 text-xs">5 km radius ichida boshqa buyurtma yo'q</div>`;
  }, 250);
}

function openGoogleMaps() {
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${routeTargetLat},${routeTargetLng}`, '_blank');
}

function renderCouriersPage() {
  if (DB.current?.role !== 'admin') return;
  const tbody = document.getElementById('couriersTableBody');
  if (!tbody) return;

  const couriers = DB.users.filter(u => u.role === 'dastavchik');
  tbody.innerHTML = couriers.length ? couriers.map(c => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-2.5 pr-3 font-bold text-slate-800 text-sm">${c.name}</td>
      <td class="py-2.5 pr-3 text-slate-500 text-xs">${c.phone}</td>
      <td class="py-2.5 pr-3">
        <span class="text-xs font-black text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">${c.courierDiscountLimit || 0}% gacha</span>
      </td>
      <td class="py-2.5 pr-3 font-black text-emerald-600 text-sm">${fmt(c.cashOnHand || 0)}</td>
      <td class="py-2.5 pr-3 font-black text-blue-600 text-sm">${fmt(c.cardOnHand || 0)}</td>
      <td class="py-2.5">
        <div class="flex gap-1.5">
          <button onclick="collectCash('${c.id}')" class="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 rounded-lg text-xs font-bold transition">
            💰 Kassa olish
          </button>
          <button onclick="openCourierDiscModal('${c.id}')" class="px-2.5 py-1 bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-700 rounded-lg text-xs font-bold transition">
            ✏️ Limit
          </button>
        </div>
      </td>
    </tr>
  `).join('') : `<tr><td colspan="6" class="py-8 text-center text-slate-400">Dastavchiklar ro'yxatdan o'tmagan</td></tr>`;
}

async function collectCash(courierId) {
  const c = DB.users.find(u => u.id === courierId);
  if (!c) return;
  const total = (c.cashOnHand || 0) + (c.cardOnHand || 0);
  if (total <= 0) { toast("Kassada mablag' yo'q", 'warn'); return; }
  if (confirm(`${c.name}dan ${fmt(c.cashOnHand || 0)} naqd + ${fmt(c.cardOnHand || 0)} plastik qabul qilinsinmi?`)) {
    await DB.upsertUser({ ...c, cashOnHand: 0, cardOnHand: 0 });
    toast('Kassa qabul qilindi! ✅');
    renderCouriersPage();
  }
}

function openCourierDiscModal(courierId) {
  const c = DB.users.find(u => u.id === courierId);
  if (!c) return;
  document.getElementById('editCourierDiscId').value = courierId;
  document.getElementById('editCourierDiscName').textContent = c.name;
  document.getElementById('newCourierDiscLimit').value = c.courierDiscountLimit ?? 10;
  openModal('courierDiscModal');
}

async function saveCourierDiscount() {
  const id = document.getElementById('editCourierDiscId').value;
  const limit = Math.max(0, Math.min(100, parseFloat(document.getElementById('newCourierDiscLimit').value) || 0));
  const c = DB.users.find(u => u.id === id);
  if (c) {
    await DB.upsertUser({ ...c, courierDiscountLimit: limit });
    toast('Skidka limiti yangilandi!');
    closeModal('courierDiscModal');
    renderCouriersPage();
  }
}

let customersMapInst = null;
let custModalMapInst = null, custModalMarker = null;

function renderCustomersPage() {
  if (DB.current?.role !== 'admin') return;
  renderCustomersList();
  setTimeout(initCustomersMap, 200);
}

function initCustomersMap() {
  const el = document.getElementById('customersMap');
  if (!el) return;
  if (customersMapInst) { customersMapInst.remove(); customersMapInst = null; }

  customersMapInst = L.map('customersMap').setView([41.3111, 69.2797], 12);
  L.tileLayer(CARTO_TILES, { attribution: CARTO_ATTR, maxZoom: 19 }).addTo(customersMapInst);

  DB.customers.forEach(c => {
    if (!c.lat || !c.lng) return;
    L.marker([c.lat, c.lng]).addTo(customersMapInst).bindPopup(`
      <div class="text-xs p-1">
        <b>${c.name}</b><br>${c.phone}<br>
        <span class="text-slate-500">${c.region || ''}, ${c.address || ''}</span>
      </div>
    `);
  });
  customersMapInst.invalidateSize();
}

function renderCustomersList() {
  const list = document.getElementById('customersList');
  if (!list) return;
  const q = (document.getElementById('custSearch')?.value || '').toLowerCase();
  const custs = DB.customers.filter(c =>
    !q || (c.name || '').toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q)
  );

  list.innerHTML = custs.length ? custs.map(c => `
    <div onclick="focusCust(${c.lat || 41.3111},${c.lng || 69.2797})"
      class="p-3 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-xl cursor-pointer transition text-xs">
      <div class="font-bold text-slate-800">${c.name}</div>
      <div class="text-slate-600 text-[11px]">${c.phone}</div>
      <div class="text-slate-400 text-[10px] mt-0.5">${c.region || ''} — ${c.address || ''}</div>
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

function initCustModalMap() {
  const el = document.getElementById('custModalMap');
  if (!el) return;
  if (custModalMapInst) { custModalMapInst.remove(); custModalMapInst = null; }

  custModalMapInst = L.map('custModalMap').setView([41.3111, 69.2797], 12);
  L.tileLayer(CARTO_TILES, { attribution: CARTO_ATTR, maxZoom: 19 }).addTo(custModalMapInst);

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

async function submitCustomer(e) {
  e.preventDefault();
  const name    = document.getElementById('cName').value.trim();
  const phone   = document.getElementById('cPhone').value.trim();
  const region  = document.getElementById('cRegion').value;
  const address = document.getElementById('cAddress').value.trim();
  const lat     = parseFloat(document.getElementById('cLat').value) || 41.3111;
  const lng     = parseFloat(document.getElementById('cLng').value) || 69.2797;

  await DB.upsertCustomer({ id: 'c-' + uid(), name, phone, region, address, lat, lng });
  closeModal('customerModal');
  toast(`Mijoz "${name}" bazaga saqlandi! 📍`);
  renderCustomersPage();
}

function renderReportsPage() {
  if (DB.current?.role !== 'admin') return;
  const start = document.getElementById('rptStart')?.value || '';
  const end   = document.getElementById('rptEnd')?.value || '';
  const regF  = document.getElementById('rptRegion')?.value || '';

  let orders = DB.orders;
  if (start) orders = orders.filter(o => (o.createdAt || '').slice(0, 10) >= start);
  if (end)   orders = orders.filter(o => (o.createdAt || '').slice(0, 10) <= end);
  if (regF)  orders = orders.filter(o => (o.region || 'Boshqa hudud') === regF);

  const totalSales   = orders.reduce((s, o) => s + (o.subtotal || 0), 0);
  const prodDisc     = orders.reduce((s, o) => s + (o.totalProductDiscount || 0), 0);
  const orderDisc    = orders.reduce((s, o) => s + (o.orderDiscountAmount || 0), 0);
  const courierDisc  = orders.reduce((s, o) => s + (o.courierDiscountAmount || 0), 0);
  const netRevenue   = orders.reduce((s, o) => s + (o.finalAmount || 0), 0);

  document.getElementById('rptTotalSales').textContent   = fmt(totalSales);
  document.getElementById('rptProdDisc').textContent     = fmt(prodDisc);
  document.getElementById('rptOrderDisc').textContent    = fmt(orderDisc);
  document.getElementById('rptCourierDisc').textContent  = fmt(courierDisc);
  document.getElementById('rptNetRevenue').textContent   = fmt(netRevenue);

  const regMap = {};
  orders.forEach(o => {
    const r = o.region || 'Boshqa hudud';
    if (!regMap[r]) regMap[r] = { region: r, count: 0, subtotal: 0, discount: 0, net: 0 };
    regMap[r].count += 1;
    regMap[r].subtotal += (o.subtotal || 0);
    regMap[r].discount += (o.totalDiscount || 0);
    regMap[r].net += (o.finalAmount || 0);
  });

  const regRows = Object.values(regMap).sort((a, b) => b.net - a.net);
  const regBody = document.getElementById('regionReportBody');
  if (regBody) {
    regBody.innerHTML = regRows.length ? regRows.map(r => `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2 pr-3 font-bold text-slate-800">${r.region}</td>
        <td class="py-2 pr-3 text-indigo-600 font-bold">${r.count} ta</td>
        <td class="py-2 pr-3 text-slate-700">${fmt(r.subtotal)}</td>
        <td class="py-2 pr-3 text-amber-700 font-semibold">-${fmt(r.discount)}</td>
        <td class="py-2 font-black text-emerald-600">${fmt(r.net)}</td>
      </tr>
    `).join('') : `<tr><td colspan="5" class="py-6 text-center text-slate-400">Hududlar bo'yicha ma'lumot yo'q</td></tr>`;
  }

  const tbody = document.getElementById('reportTableBody');
  if (tbody) {
    tbody.innerHTML = orders.length ? orders.map(o => `
      <tr class="hover:bg-slate-50 transition">
        <td class="py-2 pr-3 font-mono font-bold text-indigo-600">#${o.id}</td>
        <td class="py-2 pr-3 font-semibold text-slate-800 text-xs">${o.customerName}</td>
        <td class="py-2 pr-3 text-slate-600 text-xs">${o.region || '—'}</td>
        <td class="py-2 pr-3 text-slate-500 text-xs">${o.courierName || '—'}</td>
        <td class="py-2 pr-3 text-amber-700 font-bold text-xs">${fmt(o.totalProductDiscount || 0)}</td>
        <td class="py-2 pr-3 text-orange-700 font-bold text-xs">${fmt(o.orderDiscountAmount || 0)}</td>
        <td class="py-2 pr-3 text-purple-700 font-bold text-xs">${fmt(o.courierDiscountAmount || 0)}</td>
        <td class="py-2 pr-3 text-red-600 font-bold text-xs">-${fmt(o.totalDiscount || 0)}</td>
        <td class="py-2 font-black text-emerald-700 text-xs">${fmt(o.finalAmount)}</td>
      </tr>
    `).join('') : `<tr><td colspan="9" class="py-8 text-center text-slate-400">Ma'lumot topilmadi</td></tr>`;
  }
}

function exportExcel() {
  const rTable = document.getElementById('regionReportTable');
  const dTable = document.getElementById('reportTable');
  if (!dTable) { toast('Jadval topilmadi!', 'err'); return; }
  try {
    const wb = XLSX.utils.book_new();
    if (rTable) {
      const ws1 = XLSX.utils.table_to_sheet(rTable);
      XLSX.utils.book_append_sheet(wb, ws1, "Hududlar_Hisoboti");
    }
    const ws2 = XLSX.utils.table_to_sheet(dTable);
    XLSX.utils.book_append_sheet(wb, ws2, "Skidkalar_Hisoboti");
    XLSX.writeFile(wb, 'Umid_System_Hisobot.xlsx');
    toast('Excel fayli yuklab olindi! 📥');
  } catch (err) {
    toast('Excel eksportda xato: ' + err.message, 'err');
  }
}

function openReceiptModal(orderId) {
  const o = DB.orders.find(x => x.id === orderId);
  if (!o) return;

  document.getElementById('receiptContent').innerHTML = `
    <div class="text-center border-b border-dashed border-slate-200 pb-4 mb-4">
      <div class="text-2xl mb-1">🚚</div>
      <h2 class="font-black text-slate-900 tracking-tight">UMID-SYSTEM</h2>
      <p class="text-[11px] text-slate-400">Savdo va yetkazib berish cheki</p>
      <div class="mt-2 font-mono font-bold text-indigo-600 text-sm">#${o.id}</div>
      <div class="text-[10px] text-slate-400">${o.createdAt}</div>
    </div>

    <div class="space-y-1 text-xs mb-4 text-slate-600">
      <div class="flex justify-between"><span>Mijoz:</span><span class="font-bold text-slate-900">${o.customerName}</span></div>
      <div class="flex justify-between"><span>Telefon:</span><span>${o.customerPhone}</span></div>
      <div class="flex justify-between"><span>Hudud:</span><span>${o.region || '—'}</span></div>
      <div class="flex justify-between"><span>Manzil:</span><span class="text-right max-w-[180px]">${o.address || '—'}</span></div>
      <div class="flex justify-between"><span>Dastavchik:</span><span>${o.courierName || '—'}</span></div>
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
      ${(o.totalProductDiscount || 0) > 0 ? `<div class="flex justify-between text-amber-700"><span>Tovar skidkasi:</span><span>-${fmt(o.totalProductDiscount)}</span></div>` : ''}
      ${(o.orderDiscountAmount || 0) > 0 ? `<div class="flex justify-between text-orange-700"><span>Zakaz skidkasi:</span><span>-${fmt(o.orderDiscountAmount)}</span></div>` : ''}
      ${(o.courierDiscountAmount || 0) > 0 ? `<div class="flex justify-between text-purple-700"><span>Dastavchik skidkasi:</span><span>-${fmt(o.courierDiscountAmount)}</span></div>` : ''}
      <div class="flex justify-between font-black text-sm text-slate-900 border-t border-slate-100 pt-2 mt-1">
        <span>TO'LOV:</span>
        <span class="text-emerald-600 text-base">${fmt(o.finalAmount)}</span>
      </div>
    </div>

    <div class="text-center text-[10px] text-slate-400 mt-4 pt-3 border-t border-slate-100">
      Xaridingiz uchun rahmat! 🙏
    </div>
  `;
  openModal('receiptModal');
}

document.addEventListener('DOMContentLoaded', async () => {
  await DB.loadFromCloud();

  if (DB.current) {
    if (DB.current.id === ADMIN_CRED.id || DB.current.role === 'admin') {
      DB.current = { ...ADMIN_CRED };
    } else {
      const fresh = DB.users.find(u => u.id === DB.current.id);
      if (fresh) DB.current = fresh;
    }
    bootApp();
  } else {
    document.getElementById('view-auth').classList.remove('hidden');
    document.getElementById('view-app').classList.add('hidden');
  }
});