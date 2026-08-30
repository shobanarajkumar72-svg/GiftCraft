/* ============================= DATA ============================= */
const CATEGORIES = [
  { id: 'birthday', emoji: '🎂', name: "Birthday Gifts", desc: "Cakes of joy, wrapped as keepsakes" },
  { id: 'anniversary', emoji: '💑', name: "Anniversary Gifts", desc: "Celebrate every year, personalized" },
  { id: 'valentine', emoji: '💕', name: "Valentine's Gifts", desc: "Say it with something made for two" },
  { id: 'mothers', emoji: '👩', name: "Mother's Day", desc: "Thank the one who gave everything" },
  { id: 'fathers', emoji: '👨', name: "Father's Day", desc: "Gifts as steady as he is" },
  { id: 'graduation', emoji: '🎓', name: "Graduation Gifts", desc: "Mark the milestone in style" },
  { id: 'friendship', emoji: '🧑‍🤝‍🧑', name: "Friendship Gifts", desc: "For the ones who just get it" },
  { id: 'festival', emoji: '🎄', name: "Festival Gifts", desc: "Season's warmth, hand-delivered" },
  { id: 'wedding', emoji: '💍', name: "Wedding Gifts", desc: "Start their story with yours" },
  { id: 'corporate', emoji: '🎁', name: "Corporate Gifts", desc: "Thoughtful gifting, at scale" },
];

const PRODUCTS = [
  { id: 'p1', name: 'Personalized Photo Mug', cat: 'Mugs', price: 699, was: 999, rating: 4.8, reviews: 412, img: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80', 'https://images.unsplash.com/photo-1571167530149-c72f2c449d3b?w=600&q=80'], customizable: true, colors: ['#ffffff', '#241A2E', '#A8233B', '#C9A15A'], sizes: ['325ml', '450ml'], recipients: ['mom', 'partner', 'friend'], occasion: ['birthday', 'anniversary'], desc: "A ceramic mug that carries your favourite memory into every morning coffee." },
  { id: 'p2', name: 'Custom Wooden Photo Frame', cat: 'Frames', price: 899, was: 1299, rating: 4.9, reviews: 288, img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80'], customizable: true, colors: ['#7a5230', '#241A2E', '#ffffff'], sizes: ['6x8"', '8x10"'], recipients: ['mom', 'dad', 'partner'], occasion: ['anniversary', 'wedding'], desc: "Solid oak framing for the photo you never want to forget." },
  { id: 'p3', name: 'Personalized T-Shirt', cat: 'Apparel', price: 549, was: 799, rating: 4.6, reviews: 190, img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80'], customizable: true, colors: ['#241A2E', '#ffffff', '#A8233B', '#4F6F52'], sizes: ['S', 'M', 'L', 'XL'], recipients: ['friend', 'brother', 'sister'], occasion: ['birthday', 'friendship'], desc: "Soft cotton tee, printed with a name, date, or dumb inside joke." },
  { id: 'p4', name: 'Engraved Keychain', cat: 'Accessories', price: 299, was: 399, rating: 4.7, reviews: 521, img: 'https://images.unsplash.com/photo-1622560481156-01d35b3e11a5?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1622560481156-01d35b3e11a5?w=600&q=80'], customizable: true, colors: ['#C9A15A', '#8a8a8a'], sizes: [], recipients: ['friend', 'partner', 'colleague'], occasion: ['graduation', 'friendship'], desc: "Brushed metal, hand-engraved with initials or coordinates." },
  { id: 'p5', name: 'Photo Cushion Cover', cat: 'Home', price: 649, was: 899, rating: 4.5, reviews: 143, img: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&q=80'], customizable: true, colors: ['#ffffff', '#F1E4D2', '#A8233B'], sizes: ['16x16"'], recipients: ['mom', 'partner'], occasion: ['anniversary', 'mothers'], desc: "Velvet-touch cushion printed edge-to-edge with your photo." },
  { id: 'p6', name: 'Personalized Leather Diary', cat: 'Stationery', price: 799, was: 1099, rating: 4.8, reviews: 97, img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80'], customizable: true, colors: ['#7a5230', '#241A2E'], sizes: [], recipients: ['friend', 'colleague'], occasion: ['graduation', 'corporate'], desc: "Full-grain leather journal, embossed with a name on the cover." },
  { id: 'p7', name: 'Custom Phone Case', cat: 'Accessories', price: 449, was: 599, rating: 4.4, reviews: 266, img: 'https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80'], customizable: true, colors: ['#241A2E', '#ffffff', '#4F6F52', '#A8233B'], sizes: ['iPhone', 'Android'], recipients: ['sister', 'brother', 'friend'], occasion: ['birthday'], desc: "Shockproof case wrapped in the photo you can't stop looking at." },
  { id: 'p8', name: 'Photo Night Lamp', cat: 'Home', price: 999, was: 1399, rating: 4.9, reviews: 334, img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80'], customizable: true, colors: ['#ffffff'], sizes: [], recipients: ['mom', 'partner', 'wife'], occasion: ['anniversary', 'valentine'], desc: "A warm acrylic lamp that glows around your favourite photo." },
  { id: 'p9', name: 'Engraved Bracelet', cat: 'Jewellery', price: 1199, was: 1599, rating: 4.7, reviews: 176, img: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&q=80'], customizable: true, colors: ['#C9A15A', '#8a8a8a', '#241A2E'], sizes: ['S', 'M', 'L'], recipients: ['wife', 'husband', 'partner'], occasion: ['anniversary', 'valentine'], desc: "Sterling-finish bracelet with a message hidden on the inside." },
  { id: 'p10', name: 'Personalized Steel Bottle', cat: 'Drinkware', price: 599, was: 849, rating: 4.6, reviews: 210, img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80'], customizable: true, colors: ['#241A2E', '#A8233B', '#4F6F52', '#C9A15A'], sizes: ['750ml'], recipients: ['colleague', 'friend', 'brother'], occasion: ['corporate', 'birthday'], desc: "Insulated steel bottle, laser-etched with a name that sticks." },
  { id: 'p11', name: 'Corporate Gift Hamper', cat: 'Hampers', price: 1899, was: 2499, rating: 4.5, reviews: 64, img: 'https://images.unsplash.com/photo-1607344645866-009c320c5ab0?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1607344645866-009c320c5ab0?w=600&q=80'], customizable: false, colors: [], sizes: [], recipients: ['colleague'], occasion: ['corporate', 'festival'], desc: "A curated box of premium essentials, branded on request." },
  { id: 'p12', name: 'Festive Photo Ornament Set', cat: 'Festival', price: 499, was: 699, rating: 4.7, reviews: 158, img: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600&q=80', thumbs: ['https://images.unsplash.com/photo-1512909006721-3d6018887383?w=600&q=80'], customizable: true, colors: ['#A8233B', '#C9A15A'], sizes: [], recipients: ['friend', 'family'], occasion: ['festival'], desc: "Hang your favourite memories on the tree this year." },
];

const FONT_OPTIONS = ["Fraunces", "Space Mono", "Inter", "Georgia", "cursive"];
const DESIGN_TEMPLATES = [
  { id: 'd1', label: 'Classic Frame' }, { id: 'd2', label: 'Heart Border' }, { id: 'd3', label: 'Confetti' },
  { id: 'd4', label: 'Minimal' }, { id: 'd5', label: 'Floral' }, { id: 'd6', label: 'Polaroid' },
];

/* ============================= STATE ============================= */
const state = {
  route: '#/home',
  params: {},
  cart: [],
  wishlist: new Set(),
  orders: [],
  savedDesigns: [],
  currentProduct: null,
  customizer: { photo: null, name: '', message: 'Happy Birthday! ❤️', color: '#ffffff', font: 'Fraunces', textColor: '#241A2E', position: 'bottom', design: 'd1', size: null },
  shop: { search: '', sort: 'popular', catFilter: null, priceMax: 5000, customOnly: false },
  finder: { who: null, occasion: null, budget: null, results: null },
  checkoutStep: 1,
  address: {},
  deliveryOpt: 'standard',
  paymentOpt: 'upi',
  lastOrder: null,
  mobileMenuOpen: false,
};

function fmt(n) { return '₹' + n.toLocaleString('en-IN'); }
function stars(r) { const full = Math.round(r); return '★★★★★☆☆☆☆☆'.slice(5 - full, 10 - full); }
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>🎁</span><span>${msg}</span>`;
  document.getElementById('toastWrap').appendChild(el);
  setTimeout(() => el.remove(), 2800);
}
function findProduct(id) { return PRODUCTS.find(p => p.id === id); }

/* ============================= ROUTER ============================= */
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => {
  if (!location.hash) location.hash = '#/home';
  route();
});
function go(hash) { location.hash = hash; }
function route() {
  state.route = location.hash || '#/home';
  state.mobileMenuOpen = false;
  window.scrollTo(0, 0);
  render();
}

/* ============================= CART / WISHLIST LOGIC ============================= */
function addToCart(product, customization = null, qty = 1) {
  state.cart.push({ uid: Date.now() + Math.random(), product, customization, qty });
  toast(`${product.name} added to cart`);
  render();
}
function removeFromCart(uid) { state.cart = state.cart.filter(l => l.uid !== uid); render(); }
function changeQty(uid, delta) {
  const line = state.cart.find(l => l.uid === uid);
  if (!line) return;
  line.qty = Math.max(1, line.qty + delta);
  render();
}
function toggleWishlist(id) {
  if (state.wishlist.has(id)) { state.wishlist.delete(id); toast('Removed from wishlist'); }
  else { state.wishlist.add(id); toast('Added to wishlist ❤'); }
  render();
}
function cartCount() { return state.cart.reduce((s, l) => s + l.qty, 0); }
function cartTotals() {
  const subtotal = state.cart.reduce((s, l) => s + (l.customization ? l.customization.finalPrice : l.product.price) * l.qty, 0);
  const discount = Math.round(subtotal * 0.05);
  const delivery = subtotal > 999 || subtotal === 0 ? 0 : 79;
  const tax = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + delivery + tax;
  return { subtotal, discount, delivery, tax, total };
}

/* ============================= FRONTEND AUTH ============================= */
function getUsers() {
  return JSON.parse(localStorage.getItem('giftcraft_users') || '[]');
}
function saveUsers(users) {
  localStorage.setItem('giftcraft_users', JSON.stringify(users));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem('giftcraft_current_user') || 'null');
}
function isLoggedIn() { return !!getCurrentUser(); }
function signupUser() {

  const name = document.getElementById('signupName')?.value.trim();

  const phone = document.getElementById('signupPhone')?.value.trim();

  const email = document.getElementById('signupEmail')?.value.trim().toLowerCase();

  const password = document.getElementById('signupPassword')?.value || '';

  const confirmPassword =
    document.getElementById('signupConfirmPassword')?.value || '';


  // Check all fields
  if (!name || !phone || !email || !password || !confirmPassword) {
    toast('Please fill all fields');
    return;
  }


  // Mobile number validation
  if (!/^[6-9]\d{9}$/.test(phone)) {
    toast('Please enter a valid 10-digit mobile number');
    return;
  }


  // Email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    toast('Please enter a valid email');
    return;
  }


  // Password validation
  if (password.length < 6) {
    toast('Password must be at least 6 characters');
    return;
  }


  // Confirm password
  if (password !== confirmPassword) {
    toast('Passwords do not match');
    return;
  }


  // Get existing users
  const users = getUsers();


  // Check duplicate email
  if (users.some(u => u.email === email)) {
    toast('Email already registered');
    return;
  }


  // Create new user
  const newUser = {
    id: Date.now(),
    name: name,
    phone: phone,
    email: email,
    password: password,
    memberSince: new Date().getFullYear()
  };


  // Save user
  users.push(newUser);
  saveUsers(users);


  // Set current logged-in user
  localStorage.setItem(
    'giftcraft_current_user',
    JSON.stringify({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      memberSince: newUser.memberSince
    })
  );


  toast('Account created successfully 🎉');


  setTimeout(() => {
    go('#/account');
  }, 500);
}
function loginUser() {
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!email) {
    toast('Please enter your email');
    emailInput.focus();
    return;
  }

  if (!password) {
    toast('Please enter your password');
    passwordInput.focus();
    return;
  }

  const users = getUsers();

  const user = users.find(
    u => String(u.email).trim().toLowerCase() === email &&
      String(u.password) === password
  );

  if (!user) {
    toast('Invalid email or password');
    return;
  }

  localStorage.setItem(
    'giftcraft_current_user',
    JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ||''
    })
  );

  toast(`Welcome back, ${user.name}! 👋`);

  setTimeout(() => {
    go('#/account');
  }, 700);
}
function logoutUser() {
  localStorage.removeItem('giftcraft_current_user');
  toast('Logged out successfully');
  setTimeout(() => go('#/home'), 400);
}
function showLogin() { go('#/login'); }
function showSignup() { go('#/signup'); }

/* ============================= SHARED COMPONENTS ============================= */
function Header() {
  const links = [
    ['#/home', 'Home'], ['#/shop', 'Shop'], ['#/categories', 'Categories'],
    ['#/shop?custom=1', 'Personalized Gifts'], ['#/trending', 'Trending'], ['#/offers', 'Offers'],
  ];
  const isActive = (h) => state.route.split('?')[0] === h.split('?')[0];
  return `
  <header>
    <div class="wrap nav-row">
      <a href="#/home" class="logo">
        <span class="mark">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 8v13M3 8h18v4H3V8zm0 4h18v9H3v-9zM12 8c-2 0-3.5-1.5-3.5-3.2C8.5 3.3 9.6 2 11 2c1.4 0 2.6 1.6 1 3.5C13.6 3.6 14.8 2 16.2 2c1.4 0 2.5 1.3 2.5 2.8C18.7 6.5 17 8 15 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        GiftCraft
      </a>
      <nav class="nav-links">
        ${links.map(([h, l]) => `<a href="${h}" class="${isActive(h) ? 'active' : ''}">${l}</a>`).join('')}
      </nav>
      <div class="nav-actions">
        <a class="icon-btn" href="#/shop" title="Search">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M21 21l-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </a>
        <a class="icon-btn" href="#/wishlist" title="Wishlist">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.4-9.5-8.8C.7 7.6 2.6 4 6.2 4c2 0 3.4 1 4.8 2.8C12.4 5 13.8 4 15.8 4c3.6 0 5.5 3.6 3.7 7.2C19 15.6 12 20 12 20z" stroke="currentColor" stroke-width="1.7"/></svg>
          ${state.wishlist.size ? `<span class="badge-count">${state.wishlist.size}</span>` : ''}
        </a>
        <a class="icon-btn" href="#/cart" title="Cart">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none"><path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="21" r="1.4" fill="currentColor"/><circle cx="17" cy="21" r="1.4" fill="currentColor"/></svg>
          ${cartCount() ? `<span class="badge-count">${cartCount()}</span>` : ''}
        </a>
        ${isLoggedIn() ? `<a class="btn btn-outline btn-sm" href="#/account" style="margin-left:6px;">${getCurrentUser().name.split(' ')[0]}</a>` : `<a class="btn btn-outline btn-sm" href="#/login" style="margin-left:6px;">Login</a>`}
        <a class="icon-btn" href="#/account" title="Profile">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.4" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 20c1.6-3.6 5-5 7.5-5s5.9 1.4 7.5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        </a>
        <button class="hamburger" onclick="toggleMobileMenu()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>
    ${state.mobileMenuOpen ? `<div class="wrap"><div class="mobile-menu">${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div></div>` : ''}
  </header>`;
}
function toggleMobileMenu() { state.mobileMenuOpen = !state.mobileMenuOpen; render(); }

function Footer() {
  return `
  <footer>
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <div class="logo" style="color:#fff;">
            <span class="mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 8v13M3 8h18v4H3V8zm0 4h18v9H3v-9zM12 8c-2 0-3.5-1.5-3.5-3.2C8.5 3.3 9.6 2 11 2c1.4 0 2.6 1.6 1 3.5C13.6 3.6 14.8 2 16.2 2c1.4 0 2.5 1.3 2.5 2.8C18.7 6.5 17 8 15 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            GiftCraft
          </div>
          <p style="margin-top:14px;font-size:13.5px;max-width:260px;">Personalized gifts, designed live and delivered with care. Make every gift personal.</p>
        </div>
        <div><h4>Shop</h4>
          <a href="#/shop">All Products</a><a href="#/categories">Categories</a><a href="#/offers">Offers</a><a href="#/shop?custom=1">Personalized Gifts</a>
        </div>
        <div><h4>Company</h4>
          <a href="#/about">About Us</a><a href="#/contact">Contact</a><a href="#/account">My Account</a><a href="#/admin">Admin</a>
        </div>
        <div><h4>Support</h4>
          <a href="#/contact">Help Center</a><a href="#/track">Track Order</a><a href="#/contact">Returns</a>
        </div>
      </div>
      <div class="foot-bottom">
        <span>© 2026 GiftCraft. All rights reserved.</span>
        <span>Made with 🎁 for people who remember the details.</span>
      </div>
    </div>
  </footer>`;
}

function ProductCard(p, compact = false) {
  const wished = state.wishlist.has(p.id);
  const discPct = Math.round((1 - p.price / p.was) * 100);
  return `
  <div class="pcard">
    <div class="thumb" onclick="go('#/product/${p.id}')">
      <img src="${p.img}" alt="${p.name}">
      ${discPct > 0 ? `<span class="disc">${discPct}% OFF</span>` : ''}
      <button class="wish-btn ${wished ? 'active' : ''}" onclick="event.stopPropagation();toggleWishlist('${p.id}')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-9.5-8.8C.7 7.6 2.6 4 6.2 4c2 0 3.4 1 4.8 2.8C12.4 5 13.8 4 15.8 4c3.6 0 5.5 3.6 3.7 7.2C19 15.6 12 20 12 20z"/></svg>
      </button>
      <div class="quick-view">Quick View</div>
    </div>
    <div class="body">
      <span class="cat-label">${p.cat}${p.customizable ? ' · Customizable' : ''}</span>
      <h4>${p.name}</h4>
      <div class="rating"><span class="stars">${stars(p.rating)}</span> ${p.rating} (${p.reviews})</div>
      <div class="price-row"><span class="now">${fmt(p.price)}</span><span class="was">${fmt(p.was)}</span></div>
      ${compact ? '' : `
      <div class="pcard-actions">
        ${p.customizable ? `<button class="btn btn-primary" onclick="go('#/product/${p.id}')">Customize</button>` : `<button class="btn btn-outline" onclick="quickAdd('${p.id}')">Add to Cart</button>`}
      </div>`}
    </div>
  </div>`;
}
function quickAdd(id) { addToCart(findProduct(id)); }

/* ============================= PAGES ============================= */
function HomePage() {
  return `
  ${Header()}
  <section class="hero">
    <div class="wrap hero-grid">
      <div>
        <span class="tag">Personalized · Live Preview · Fast Delivery</span>
        <h1 style="margin-top:22px;">Make Every Gift <em>Personal.</em></h1>
        <p class="lead">Create unforgettable gifts with your photos, names, messages, and memories — previewed live before you buy.</p>
        <div class="hero-cta">
          <a href="#/shop?custom=1" class="btn btn-primary">Customize a Gift</a>
          <a href="#/shop" class="btn btn-outline">Explore Collection</a>
        </div>
      </div>
      <div class="hero-art">
        <div class="center-photo"><img src="https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=700&q=80"></div>
        <div class="float-card fc1"><span class="dot"></span>Personalized for You</div>
        <div class="float-card fc2"><span class="dot"></span>Free Customization</div>
        <div class="float-card fc3"><span class="dot"></span>Fast Delivery</div>
      </div>
    </div>
  </section>

  <section class="wrap">
    <div class="section-head">
      <div><span class="eyebrow">Browse by moment</span><h2>Shop by Category</h2></div>
      <a href="#/categories" class="see-all">See all →</a>
    </div>
    <div class="cat-grid">
      ${CATEGORIES.slice(0, 10).map(c => `
      <a href="#/shop?cat=${c.id}" class="cat-card">
        <div class="cat-emoji">${c.emoji}</div>
        <h4>${c.name}</h4>
        <p>${c.desc}</p>
        <div class="see">Explore →</div>
      </a>`).join('')}
    </div>
  </section>

  <section class="wrap">
    <div class="section-head">
      <div><span class="eyebrow">Loved this week</span><h2>Featured Products</h2></div>
      <a href="#/shop" class="see-all">See all →</a>
    </div>
    <div class="prod-grid">${PRODUCTS.slice(0, 8).map(p => ProductCard(p)).join('')}</div>
  </section>

  <section class="wrap">
    <div class="finder">
      <span class="eyebrow">Smart Gift Finder</span>
      <h2>Not Sure What to Gift?</h2>
      <p>Answer three quick questions and we'll match you with gifts they'll actually love.</p>
      <div class="finder-grid">
        <div class="finder-col">
          <label class="qlabel">Who is the gift for?</label>
          <div class="chip-set" id="finderWho">
            ${['Mom', 'Dad', 'Sister', 'Brother', 'Friend', 'Partner', 'Husband', 'Wife', 'Colleague'].map(w => `<button class="chip ${state.finder.who === w ? 'sel' : ''}" onclick="setFinder('who','${w}')">${w}</button>`).join('')}
          </div>
        </div>
        <div class="finder-col">
          <label class="qlabel">Occasion</label>
          <div class="chip-set">
            ${['Birthday', 'Anniversary', 'Wedding', 'Graduation', 'Festival', "Valentine's Day"].map(o => `<button class="chip ${state.finder.occasion === o ? 'sel' : ''}" onclick="setFinder('occasion','${o}')">${o}</button>`).join('')}
          </div>
        </div>
        <div class="finder-col">
          <label class="qlabel">Budget</label>
          <div class="chip-set">
            ${['Under ₹500', '₹500–₹1000', '₹1000–₹2000', '₹2000+'].map(b => `<button class="chip ${state.finder.budget === b ? 'sel' : ''}" onclick="setFinder('budget','${b}')">${b}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="finder-submit">
        <button class="btn btn-gold" onclick="runFinder()">Find My Perfect Gift</button>
        ${state.finder.who || state.finder.occasion || state.finder.budget ? `<span style="color:rgba(255,255,255,.6);font-size:13px;">${[state.finder.who, state.finder.occasion, state.finder.budget].filter(Boolean).join(' · ')}</span>` : ''}
      </div>
      ${state.finder.results ? `<div class="finder-results">${state.finder.results.map(p => ProductCard(p, true)).join('')}</div>` : ''}
    </div>
  </section>

  <section class="wrap">
    <div class="ai-box">
      <span class="eyebrow">AI Gift Recommendation</span>
      <h2 style="margin-top:8px;">Let AI Find the Perfect Gift</h2>
      <p style="margin-top:8px;max-width:560px;">Describe who it's for, the budget, and what they love — our assistant will shortlist gifts and explain why each one fits.</p>
      <div class="ai-input-row">
        <input id="aiInput" type="text" placeholder="I want a birthday gift for my sister under ₹1500. She loves photography and cute things." value="">
        <button class="btn btn-primary" onclick="askAI()">✨ Ask AI</button>
      </div>
      <div class="ai-result ${state.aiResults ? 'show' : ''}" id="aiResultBox">
        ${state.aiResults ? state.aiResults.map(r => `
        <div class="ai-card">
          <img src="${r.product.img}">
          <div>
            <h4 style="font-size:15px;">${r.product.name} — ${fmt(r.product.price)}</h4>
            <div class="why">✓ ${r.why}</div>
            <div style="font-size:12.5px;color:var(--ink-soft);margin-top:4px;">Customizable: photo, name, message, color</div>
            <div style="margin-top:10px;display:flex;gap:8px;">
              <button class="btn btn-primary btn-sm" onclick="go('#/product/${r.product.id}')">Customize</button>
              <button class="btn btn-outline btn-sm" onclick="quickAdd('${r.product.id}')">Buy Now</button>
            </div>
          </div>
        </div>`).join('') : ''}
      </div>
    </div>
  </section>

  <section class="wrap">
    <div class="section-head"><div><span class="eyebrow">This week only</span><h2>Offers</h2></div><a href="#/offers" class="see-all">See all →</a></div>
    <div class="offer-strip">
      <div class="offer-card" style="background:linear-gradient(155deg,#A8233B,#7E1A2D);"><h4>Birthday Special</h4><p style="color:rgba(255,255,255,.85);font-size:13px;">20% OFF</p><span class="code">BDAY20</span></div>
      <div class="offer-card" style="background:linear-gradient(155deg,#241A2E,#3a2740);"><h4>First Order</h4><p style="color:rgba(255,255,255,.85);font-size:13px;">15% OFF</p><span class="code">WELCOME15</span></div>
      <div class="offer-card" style="background:linear-gradient(155deg,#C9A15A,#a9803c);"><h4>Personalized Gifts</h4><p style="color:rgba(255,255,255,.85);font-size:13px;">Up to 30% OFF</p><span class="code">PERSONAL30</span></div>
      <div class="offer-card" style="background:linear-gradient(155deg,#4F6F52,#38513a);"><h4>Free Delivery</h4><p style="color:rgba(255,255,255,.85);font-size:13px;">Above ₹999</p><span class="code">FREESHIP</span></div>
    </div>
  </section>
  ${Footer()}
  `;
}

function setFinder(key, val) { state.finder[key] = state.finder[key] === val ? null : val; render(); }
function runFinder() {
  const { who, occasion, budget } = state.finder;
  let pool = PRODUCTS.slice();
  if (occasion) {
    const key = occasion.toLowerCase().replace(/[^a-z]/g, '').replace('sday', '');
    pool = pool.filter(p => p.occasion.some(o => key.includes(o) || o.includes(key))).length ? pool.filter(p => p.occasion.some(o => key.includes(o) || o.includes(key))) : pool;
  }
  if (budget) {
    const max = budget.includes('Under') ? 500 : budget === '₹500–₹1000' ? 1000 : budget === '₹1000–₹2000' ? 2000 : 99999;
    const min = budget === '₹2000+' ? 2000 : 0;
    const filtered = pool.filter(p => p.price <= max && p.price >= min);
    if (filtered.length) pool = filtered;
  }
  state.finder.results = pool.sort((a, b) => b.rating - a.rating).slice(0, 3);
  render();
  setTimeout(() => document.querySelector('.finder-results')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
}

function askAI() {
  const inputEl = document.getElementById('aiInput');
  const text = (inputEl?.value || "birthday gift for my sister under ₹1500, she loves photography and cute things").toLowerCase();
  let budgetMax = 99999;
  const m = text.match(/under\s*₹?\s*(\d+)/);
  if (m) budgetMax = parseInt(m[1]);
  let pool = PRODUCTS.filter(p => p.price <= budgetMax);
  if (!pool.length) pool = PRODUCTS.slice();
  const keywords = ['photo', 'mug', 'frame', 'cushion', 'lamp', 'bracelet', 'diary', 'bottle', 'shirt', 'case', 'keychain'];
  const matched = keywords.filter(k => text.includes(k));
  let scored = pool.map(p => {
    let score = p.rating;
    if (matched.some(k => p.name.toLowerCase().includes(k))) score += 3;
    if (p.customizable) score += 1;
    return { p, score };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
  state.aiResults = scored.map(s => ({
    product: s.p,
    why: `Fits the budget, ${s.p.rating}★ rated, and fully customizable with photo & message — a strong match for the vibe you described.`
  }));
  render();
  setTimeout(() => document.getElementById('aiResultBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
}

function CategoriesPage() {
  return `${Header()}
  <div class="wrap page-hero">
    <span class="eyebrow">All Categories</span>
    <h1 style="font-size:36px;">Shop by Occasion</h1>
  </div>
  <section class="wrap" style="padding-top:0;">
    <div class="cat-grid">
      ${CATEGORIES.map(c => `
      <a href="#/shop?cat=${c.id}" class="cat-card">
        <div class="cat-emoji">${c.emoji}</div>
        <h4>${c.name}</h4><p>${c.desc}</p>
        <div class="see">Explore →</div>
      </a>`).join('')}
    </div>
  </section>
  ${Footer()}`;
}

function parseQuery() {
  const q = state.route.split('?')[1] || '';
  const out = {};
  q.split('&').forEach(pair => { if (!pair) return; const [k, v] = pair.split('='); out[k] = decodeURIComponent(v || ''); });
  return out;
}

function ShopPage() {
  const q = parseQuery();
  if (q.cat) state.shop.catFilter = q.cat;
  if (q.custom) state.shop.customOnly = true;
  let list = PRODUCTS.slice();
  if (state.shop.catFilter) {
    const catName = CATEGORIES.find(c => c.id === state.shop.catFilter);
    // loose match by occasion/recipient keyword since products don't map 1:1 to category ids
    list = PRODUCTS.filter(p => p.occasion.includes(state.shop.catFilter) || p.cat.toLowerCase().includes(state.shop.catFilter));
    if (!list.length) list = PRODUCTS.slice();
  }
  if (state.shop.customOnly) list = list.filter(p => p.customizable);
  if (state.shop.search) list = list.filter(p => p.name.toLowerCase().includes(state.shop.search.toLowerCase()));
  list = list.filter(p => p.price <= state.shop.priceMax);
  if (state.shop.sort === 'price-low') list.sort((a, b) => a.price - b.price);
  else if (state.shop.sort === 'price-high') list.sort((a, b) => b.price - a.price);
  else if (state.shop.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  else if (state.shop.sort === 'new') list.sort((a, b) => a.id < b.id ? 1 : -1);
  else list.sort((a, b) => b.reviews - a.reviews);

  return `${Header()}
  <div class="wrap page-hero">
    <div class="crumb"><a href="#/home">Home</a> / Shop</div>
    <h1 style="font-size:34px;">${state.shop.customOnly ? 'Personalized Gifts' : 'All Gifts'}</h1>
  </div>
  <section class="wrap" style="padding-top:12px;">
    <div class="shop-layout">
      <aside class="filters">
        <h5>Search</h5>
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M21 21l-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          <input placeholder="Search gifts, products, occasions..." oninput="state.shop.search=this.value;render();" value="${state.shop.search}">
        </div>
        <h5>Category</h5>
        <div class="filt-opt" onclick="state.shop.catFilter=null;render();"><input type="radio" name="catf" ${!state.shop.catFilter ? 'checked' : ''}> All</div>
        ${CATEGORIES.slice(0, 6).map(c => `<div class="filt-opt" onclick="state.shop.catFilter='${c.id}';render();"><input type="radio" name="catf" ${state.shop.catFilter === c.id ? 'checked' : ''}> ${c.emoji} ${c.name}</div>`).join('')}
        <h5>Price: up to ${fmt(state.shop.priceMax)}</h5>
        <input type="range" min="300" max="2500" step="100" value="${state.shop.priceMax}" style="width:100%;" oninput="state.shop.priceMax=parseInt(this.value);render();">
        <h5>Customizable</h5>
        <div class="filt-opt" onclick="state.shop.customOnly=!state.shop.customOnly;render();"><input type="checkbox" ${state.shop.customOnly ? 'checked' : ''}> Customizable only</div>
        <h5>Availability</h5>
        <div class="filt-opt"><input type="checkbox" checked disabled> In Stock</div>
        <h5>Rating</h5>
        <div class="filt-opt">⭐⭐⭐⭐ & up</div>
      </aside>
      <div>
        <div class="shop-toolbar">
          <span style="font-size:13.5px;color:var(--ink-soft);">${list.length} gifts found</span>
          <select class="sortsel" onchange="state.shop.sort=this.value;render();">
            <option value="popular" ${state.shop.sort === 'popular' ? 'selected' : ''}>Popular</option>
            <option value="new" ${state.shop.sort === 'new' ? 'selected' : ''}>New Arrivals</option>
            <option value="price-low" ${state.shop.sort === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
            <option value="price-high" ${state.shop.sort === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
            <option value="rating" ${state.shop.sort === 'rating' ? 'selected' : ''}>Best Rated</option>
          </select>
        </div>
        <div class="prod-grid">${list.map(p => ProductCard(p)).join('') || '<p>No products match your filters.</p>'}</div>
      </div>
    </div>
  </section>
  ${Footer()}`;
}

/* ---------------- product detail + customizer ---------------- */
function ProductPage(id) {
  const p = findProduct(id) || PRODUCTS[0];
  if (state.currentProduct !== p.id) {
    state.currentProduct = p.id;
    state.customizer = { photo: null, name: '', message: 'Happy Birthday Anu ❤️', color: p.colors[0] || '#ffffff', font: 'Fraunces', textColor: '#241A2E', position: 'bottom', design: 'd1', size: p.sizes[0] || null, activeThumb: 0 };
  }
  const cz = state.customizer;
  const finalPrice = p.price + (cz.photo ? 100 : 0);
  const related = PRODUCTS.filter(r => r.cat === p.cat && r.id !== p.id).slice(0, 4);

  return `${Header()}
  <div class="wrap page-hero" style="padding-bottom:0;">
    <div class="crumb"><a href="#/home">Home</a> / <a href="#/shop">Shop</a> / ${p.name}</div>
  </div>
  <section class="wrap" style="padding-top:8px;">
    <div class="pd-grid">
      <div>
        <div class="pd-main-img"><img src="${p.thumbs[cz.activeThumb] || p.img}"></div>
        <div class="pd-thumbs">
          ${p.thumbs.map((t, i) => `<img src="${t}" class="${i === cz.activeThumb ? 'active' : ''}" onclick="state.customizer.activeThumb=${i};render();">`).join('')}
        </div>
      </div>
      <div>
        <span class="tag">${p.cat}</span>
        <h1 style="font-size:30px;margin-top:14px;">${p.name}</h1>
        <div class="rating" style="margin-top:8px;"><span class="stars">${stars(p.rating)}</span> ${p.rating} · ${p.reviews} reviews</div>
        <div class="pd-price">${fmt(finalPrice)}<span class="was">${fmt(p.was)}</span></div>
        <div class="avail">● In Stock — ships in 2 days</div>
        <p style="margin-top:16px;">${p.desc}</p>

        ${p.customizable ? `
        <div class="custom-block">
          <span class="field-label">Upload Photo</span>
          <div class="field">
            <label class="upload-zone">
              <input type="file" accept="image/*" onchange="handlePhotoUpload(event)">
              ${cz.photo ? `<img src="${cz.photo}" style="max-height:100px;border-radius:10px;margin:0 auto;">` : `<div>📷 Click to upload a photo</div><div style="font-size:11.5px;margin-top:4px;color:var(--ink-soft);">PNG or JPG, up to 10MB</div>`}
            </label>
          </div>
          <div class="field">
            <span class="field-label">Add Name</span>
            <input type="text" placeholder="e.g. Anu" value="${cz.name}" oninput="state.customizer.name=this.value;render();">
          </div>
          <div class="field">
            <span class="field-label">Add Message</span>
            <textarea oninput="state.customizer.message=this.value;render();">${cz.message}</textarea>
          </div>
          ${p.colors.length ? `<div class="field"><span class="field-label">Choose Color</span><div class="swatches">
            ${p.colors.map(c => `<div class="swatch ${cz.color === c ? 'sel' : ''}" style="background:${c};" onclick="state.customizer.color='${c}';render();"></div>`).join('')}
          </div></div>`: ''}
          ${p.sizes.length ? `<div class="field"><span class="field-label">Choose Size</span><div class="size-set">
            ${p.sizes.map(s => `<div class="size-opt ${cz.size === s ? 'sel' : ''}" onclick="state.customizer.size='${s}';render();">${s}</div>`).join('')}
          </div></div>`: ''}
          <div class="field">
            <span class="field-label">Live Price</span>
            <div style="font-size:20px;font-weight:800;">${fmt(finalPrice)}</div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="#/customize/${p.id}" class="btn btn-primary btn-block">Preview Your Gift →</a>
          </div>
        </div>
        ` : `
        <div class="custom-block">
          <button class="btn btn-primary btn-block" onclick="quickAdd('${p.id}')">Add to Cart</button>
        </div>
        `}
      </div>
    </div>
  </section>

  ${ReviewsSection(p)}

  ${related.length ? `
  <section class="wrap">
    <div class="section-head"><h2>You Might Also Like</h2></div>
    <div class="prod-grid">${related.map(r => ProductCard(r)).join('')}</div>
  </section>`: ''}
  ${Footer()}`;
}

function handlePhotoUpload(evt) {
  const file = evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => { state.customizer.photo = e.target.result; render(); setTimeout(drawMug, 30); };
  reader.readAsDataURL(file);
}

function ReviewsSection(p) {
  const dist = [70, 18, 7, 3, 2];
  const sampleReviews = [
    { name: 'Priya S.', rating: 5, text: "The photo print quality exceeded expectations, and delivery was quick. My mom cried happy tears.", helpful: 24 },
    { name: 'Rahul K.', rating: 5, text: "Customization interface was so easy to use. Saw exactly what I'd get before ordering.", helpful: 15 },
    { name: 'Meena T.', rating: 4, text: "Lovely gift, packaging could be a bit sturdier for shipping.", helpful: 6 },
  ];
  return `
  <section class="wrap">
    <div class="section-head"><h2>Reviews & Ratings</h2></div>
    <div class="grid-2">
      <div>
        <div style="display:flex;align-items:center;gap:16px;">
          <div style="font-size:44px;font-weight:800;font-family:'Fraunces',serif;">${p.rating}</div>
          <div>
            <div class="stars" style="font-size:18px;color:var(--gold);">${stars(p.rating)}</div>
            <div style="font-size:12.5px;color:var(--ink-soft);">${p.reviews} ratings</div>
          </div>
        </div>
        <div style="margin-top:18px;">
          ${[5, 4, 3, 2, 1].map((n, i) => `<div class="rev-bar-row"><span>${n}★</span><div class="rev-bar-track"><div class="rev-bar-fill" style="width:${dist[i]}%;"></div></div><span>${dist[i]}%</span></div>`).join('')}
        </div>
        <button class="btn btn-outline btn-sm" style="margin-top:16px;" onclick="toast('Review form opened')">✍ Write a Review</button>
      </div>
      <div>
        ${sampleReviews.map(r => `
        <div class="review-card">
          <div style="display:flex;justify-content:space-between;"><strong style="font-size:13.5px;">${r.name}</strong><span class="stars" style="color:var(--gold);">${stars(r.rating)}</span></div>
          <p style="margin-top:6px;font-size:13.5px;">${r.text}</p>
          <button style="margin-top:8px;background:none;font-size:12px;color:var(--ink-soft);font-weight:600;" onclick="toast('Marked as helpful')">👍 Helpful (${r.helpful})</button>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

/* ---------------- live customizer studio ---------------- */
function CustomizerPage(id) {
  const p = findProduct(id) || PRODUCTS[0];
  if (state.currentProduct !== p.id || !state.customizer) {
    state.customizer = { photo: null, name: '', message: 'Happy Birthday Anu ❤️', color: p.colors[0] || '#ffffff', font: 'Fraunces', textColor: '#241A2E', position: 'bottom', design: 'd1', size: p.sizes[0] || null };
    state.currentProduct = p.id;
  }
  const cz = state.customizer;
  const finalPrice = p.price + (cz.photo ? 100 : 0);
  setTimeout(drawMug, 30);
  return `${Header()}
  <div class="wrap page-hero" style="padding-bottom:14px;">
    <div class="crumb"><a href="#/home">Home</a> / <a href="#/product/${p.id}">${p.name}</a> / Customize</div>
    <h1 style="font-size:30px;">Live Gift Customizer</h1>
    <p style="margin-top:6px;">Design your ${p.name.toLowerCase()} and watch it update in real time.</p>
  </div>
  <section class="wrap" style="padding-top:10px;">
    <div class="customizer">
      <div class="cz-controls">
        <div class="cz-tabs">
          <div class="cz-tab active">Photo</div><div class="cz-tab active">Text</div><div class="cz-tab active">Style</div>
        </div>

        <div class="field">
          <span class="field-label">Upload Photo</span>
          <label class="upload-zone">
            <input type="file" accept="image/*" onchange="handlePhotoUpload(event)">
            ${cz.photo ? `<img src="${cz.photo}" style="max-height:80px;border-radius:10px;margin:0 auto;">` : `<div>📷 Click to upload</div>`}
          </label>
        </div>
        <div class="field">
          <span class="field-label">Name</span>
          <input type="text" placeholder="e.g. Anu" value="${cz.name}" oninput="state.customizer.name=this.value;drawMug();">
        </div>
        <div class="field">
          <span class="field-label">Message</span>
          <textarea oninput="state.customizer.message=this.value;drawMug();">${cz.message}</textarea>
        </div>
        <div class="field">
          <span class="field-label">Text Position</span>
          <div class="pos-set">
            ${['top', 'center', 'bottom'].map(pos => `<div class="pos-opt ${cz.position === pos ? 'sel' : ''}" onclick="state.customizer.position='${pos}';render();">${pos.toUpperCase()}</div>`).join('')}
          </div>
        </div>
        <div class="field">
          <span class="field-label">Font</span>
          <div class="font-set">
            ${FONT_OPTIONS.map(f => `<div class="font-opt ${cz.font === f ? 'sel' : ''}" style="font-family:${f};" onclick="state.customizer.font='${f}';render();">Aa</div>`).join('')}
          </div>
        </div>
        <div class="field">
          <span class="field-label">Text Color</span>
          <input type="color" value="${cz.textColor}" oninput="state.customizer.textColor=this.value;drawMug();">
        </div>
        ${p.colors.length ? `<div class="field"><span class="field-label">Product Color</span><div class="swatches">
          ${p.colors.map(c => `<div class="swatch ${cz.color === c ? 'sel' : ''}" style="background:${c};" onclick="state.customizer.color='${c}';render();"></div>`).join('')}
        </div></div>`: ''}
        <div class="field">
          <span class="field-label">Design Template</span>
          <div class="design-set">
            ${DESIGN_TEMPLATES.map(d => `<div class="design-opt ${cz.design === d.id ? 'sel' : ''}" onclick="state.customizer.design='${d.id}';render();">${d.label}</div>`).join('')}
          </div>
        </div>
      </div>

      <div class="cz-preview">
        <div class="mug-wrap"><canvas id="mugCanvas" width="560" height="560"></canvas></div>
        <p style="margin-top:16px;font-size:12.5px;text-align:center;">Live preview — updates as you type</p>
      </div>

      <div class="cz-summary">
        <h4 style="font-size:17px;">Order Summary</h4>
        <div class="sum-row"><span>Base price</span><span>${fmt(p.price)}</span></div>
        <div class="sum-row"><span>Customization</span><span>${cz.photo ? fmt(100) : 'Free'}</span></div>
        <div class="sum-row total"><span>Total</span><span>${fmt(finalPrice)}</span></div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px;">
          <button class="btn btn-outline btn-block" onclick="resetCustomizer('${p.id}')">Reset</button>
          <button class="btn btn-gold btn-block" onclick="saveDesign('${p.id}')">💾 Save Design</button>
          <button class="btn btn-primary btn-block" onclick="addCustomToCart('${p.id}')">Add Customized Product to Cart</button>
        </div>
      </div>
    </div>
  </section>
  ${Footer()}`;
}

function resetCustomizer(id) {
  const p = findProduct(id);
  state.customizer = { photo: null, name: '', message: '', color: p.colors[0] || '#ffffff', font: 'Fraunces', textColor: '#241A2E', position: 'bottom', design: 'd1', size: p.sizes[0] || null };
  render(); setTimeout(drawMug, 30);
}
function saveDesign(id) {
  state.savedDesigns.push({ id: Date.now(), productId: id, ...state.customizer });
  toast('Design saved to your account');
}
function addCustomToCart(id) {
  const p = findProduct(id);
  const cz = { ...state.customizer, finalPrice: p.price + (state.customizer.photo ? 100 : 0) };
  addToCart(p, cz, 1);
  go('#/cart');
}

function drawMug() {
  const canvas = document.getElementById('mugCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cz = state.customizer;
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  // mug body
  ctx.fillStyle = cz.color || '#ffffff';
  roundRect(ctx, 90, 90, 340, 380, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; ctx.stroke();
  // handle
  ctx.beginPath();
  ctx.strokeStyle = cz.color || '#ffffff'; ctx.lineWidth = 34;
  ctx.arc(452, 290, 80, -1.0, 1.0); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; ctx.stroke();
  // photo area
  const drawRest = () => {
    // message text
    if (cz.message) {
      ctx.save();
      ctx.fillStyle = cz.textColor || '#241A2E';
      const fontFam = cz.font === 'cursive' ? 'cursive' : (cz.font + ", sans-serif");
      ctx.font = `600 26px ${fontFam}`;
      ctx.textAlign = 'center';
      let ty = cz.position === 'top' ? 150 : cz.position === 'center' ? 280 : 420;
      wrapText(ctx, cz.message, 260, ty, 260, 30);
      ctx.restore();
    }
    if (cz.name) {
      ctx.save();
      ctx.fillStyle = cz.textColor || '#241A2E';
      ctx.font = `700 20px ${cz.font === 'cursive' ? 'cursive' : cz.font + ", sans-serif"}`;
      ctx.textAlign = 'center';
      ctx.fillText(cz.name, 260, cz.position === 'top' ? 190 : cz.position === 'center' ? 320 : 458);
      ctx.restore();
    }
    // design border accent
    ctx.save();
    ctx.strokeStyle = '#C9A15A'; ctx.lineWidth = 3;
    if (cz.design === 'd2') { ctx.setLineDash([2, 6]); }
    if (cz.design !== 'd4') { roundRect(ctx, 102, 102, 316, 356, 18); ctx.stroke(); }
    ctx.restore();
  };
  if (cz.photo) {
    const img = new Image();
    img.onload = () => {
      ctx.save();
      roundRect(ctx, 130, 130, 260, 180, 12); ctx.clip();
      ctx.drawImage(img, 130, 130, 260, 180);
      ctx.restore();
      drawRest();
    };
    img.src = cz.photo;
  } else {
    ctx.save();
    ctx.fillStyle = '#eee';
    roundRect(ctx, 130, 130, 260, 180, 12); ctx.fill();
    ctx.fillStyle = '#999'; ctx.font = '14px Inter'; ctx.textAlign = 'center';
    ctx.fillText('Your photo here', 260, 224);
    ctx.restore();
    drawRest();
  }
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', lines = [];
  for (let w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w + ' '; }
    else line = test;
  }
  lines.push(line);
  const startY = y - (lines.length - 1) * lineH / 2;
  lines.forEach((l, i) => ctx.fillText(l.trim(), x, startY + i * lineH));
}

/* ---------------- wishlist ---------------- */
function WishlistPage() {
  const items = PRODUCTS.filter(p => state.wishlist.has(p.id));
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Saved for later</span><h1 style="font-size:32px;">Your Wishlist</h1></div>
  <section class="wrap" style="padding-top:10px;">
    ${items.length ? `<div class="prod-grid">${items.map(p => ProductCard(p)).join('')}</div>` : `
    <div class="badge-empty">
      <div class="ico">💌</div>
      <h3>Your wishlist is waiting for something special.</h3>
      <p style="margin-top:10px;">Save gifts you love and come back anytime.</p>
      <a href="#/shop" class="btn btn-primary" style="margin-top:20px;">Browse Gifts</a>
    </div>`}
  </section>
  ${Footer()}`;
}

/* ---------------- cart ---------------- */
function CartPage() {
  const t = cartTotals();
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">${cartCount()} items</span><h1 style="font-size:32px;">Shopping Cart</h1></div>
  <section class="wrap" style="padding-top:10px;">
    ${state.cart.length ? `
    <div class="grid-2" style="grid-template-columns:1.7fr 1fr;">
      <div>
        ${state.cart.map(l => `
        <div class="cart-line">
          <img src="${l.product.img}">
          <div>
            <h4 style="font-size:15px;">${l.product.name}</h4>
            <div style="font-size:13px;color:var(--ink-soft);">${fmt(l.customization ? l.customization.finalPrice : l.product.price)} each</div>
            ${l.customization ? `
            <div style="margin-top:6px;">
              ${l.customization.photo ? `<span class="cust-chip">📷 Photo added</span>` : ''}
              ${l.customization.name ? `<span class="cust-chip">Name: ${l.customization.name}</span>` : ''}
              ${l.customization.message ? `<span class="cust-chip">"${l.customization.message.slice(0, 20)}${l.customization.message.length > 20 ? '…' : ''}"</span>` : ''}
              ${l.customization.design ? `<span class="cust-chip">${DESIGN_TEMPLATES.find(d => d.id === l.customization.design)?.label || ''}</span>` : ''}
            </div>`: ''}
            <div class="qty-box" style="margin-top:12px;">
              <button onclick="changeQty(${l.uid},-1)">−</button>
              <span>${l.qty}</span>
              <button onclick="changeQty(${l.uid},1)">+</button>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:800;">${fmt((l.customization ? l.customization.finalPrice : l.product.price) * l.qty)}</div>
            <button style="margin-top:30px;color:var(--garnet);font-size:12.5px;font-weight:700;background:none;" onclick="removeFromCart(${l.uid})">Remove</button>
          </div>
        </div>`).join('')}
      </div>
      <div class="summary-box">
        <h4 style="font-size:17px;">Order Summary</h4>
        <div class="sum-row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
        <div class="sum-row"><span>Discount</span><span>−${fmt(t.discount)}</span></div>
        <div class="sum-row"><span>Delivery</span><span>${t.delivery === 0 ? 'Free' : fmt(t.delivery)}</span></div>
        <div class="sum-row"><span>Tax</span><span>${fmt(t.tax)}</span></div>
        <div class="sum-row total"><span>Total</span><span>${fmt(t.total)}</span></div>
        <a href="#/checkout" class="btn btn-primary btn-block" style="margin-top:20px;">Proceed to Checkout</a>
      </div>
    </div>` : `
    <div class="badge-empty">
      <div class="ico">🛒</div>
      <h3>Your cart is empty.</h3>
      <a href="#/shop" class="btn btn-primary" style="margin-top:20px;">Start Shopping</a>
    </div>`}
  </section>
  ${Footer()}`;
}

/* ---------------- checkout ---------------- */
function CheckoutPage() {
  const t = cartTotals();
  const step = state.checkoutStep;
  const stepNames = ['Address', 'Delivery', 'Payment', 'Review'];
  return `${Header()}
  <div class="wrap page-hero"><h1 style="font-size:30px;">Checkout</h1></div>
  <section class="wrap" style="padding-top:10px;">
    <div class="steps-row">
      ${stepNames.map((n, i) => `
        <div class="step-pill ${step === i + 1 ? 'active' : ''} ${step > i + 1 ? 'done' : ''}"><span class="num">${step > i + 1 ? '✓' : i + 1}</span>${n}</div>
        ${i < 3 ? '<div class="step-line"></div>' : ''}
      `).join('')}
    </div>
    <div class="grid-2" style="grid-template-columns:1.6fr 1fr;">
      <div>
        ${step === 1 ? `
        <h3 style="margin-bottom:18px;">Delivery Address</h3>
        <div class="form-grid">
          <div class="field"><span class="field-label">Full Name</span><input type="text" id="ad_name" value="${state.address.name || ''}"></div>
          <div class="field"><span class="field-label">Phone</span><input type="text" id="ad_phone" value="${state.address.phone || ''}"></div>
          <div class="field full"><span class="field-label">Email</span><input type="text" id="ad_email" value="${state.address.email || ''}"></div>
          <div class="field full"><span class="field-label">Address</span><input type="text" id="ad_addr" value="${state.address.addr || ''}"></div>
          <div class="field"><span class="field-label">City</span><input type="text" id="ad_city" value="${state.address.city || ''}"></div>
          <div class="field"><span class="field-label">State</span><input type="text" id="ad_state" value="${state.address.state || ''}"></div>
          <div class="field"><span class="field-label">Pincode</span><input type="text" id="ad_pin" value="${state.address.pin || ''}"></div>
        </div>
        <button class="btn btn-primary" onclick="saveAddressAndNext()">Continue to Delivery →</button>
        `: ''}

        ${step === 2 ? `
        <h3 style="margin-bottom:18px;">Delivery Options</h3>
        <div class="deliv-opt ${state.deliveryOpt === 'standard' ? 'sel' : ''}" onclick="state.deliveryOpt='standard';render();">
          <input type="radio" ${state.deliveryOpt === 'standard' ? 'checked' : ''}>
          <div><strong>Standard Delivery</strong><div style="font-size:12.5px;color:var(--ink-soft);">Arrives in 4–6 days · Free above ₹999</div></div>
        </div>
        <div class="deliv-opt ${state.deliveryOpt === 'express' ? 'sel' : ''}" onclick="state.deliveryOpt='express';render();">
          <input type="radio" ${state.deliveryOpt === 'express' ? 'checked' : ''}>
          <div><strong>Express Delivery</strong><div style="font-size:12.5px;color:var(--ink-soft);">Arrives in 1–2 days · ₹149</div></div>
        </div>
        <p style="margin:14px 0;font-size:13px;">Estimated delivery: <strong>${estDeliveryDate()}</strong></p>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-outline" onclick="state.checkoutStep=1;render();">← Back</button>
          <button class="btn btn-primary" onclick="state.checkoutStep=3;render();">Continue to Payment →</button>
        </div>
        `: ''}

        ${step === 3 ? `
        <h3 style="margin-bottom:18px;">Payment Method</h3>
        ${['upi', 'card', 'debit', 'netbanking', 'cod'].map(opt => {
    const labels = { upi: 'UPI', card: 'Credit Card', debit: 'Debit Card', netbanking: 'Net Banking', cod: 'Cash on Delivery' };
    return `<div class="pay-opt ${state.paymentOpt === opt ? 'sel' : ''}" onclick="state.paymentOpt='${opt}';render();">
            <input type="radio" ${state.paymentOpt === opt ? 'checked' : ''}><strong>${labels[opt]}</strong>
          </div>`;
  }).join('')}
        <div style="display:flex;gap:10px;margin-top:8px;">
          <button class="btn btn-outline" onclick="state.checkoutStep=2;render();">← Back</button>
          <button class="btn btn-primary" onclick="state.checkoutStep=4;render();">Review Order →</button>
        </div>
        `: ''}

        ${step === 4 ? `
        <h3 style="margin-bottom:18px;">Order Review</h3>
        <div style="border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:14px;">
          <h5 style="font-size:12px;text-transform:uppercase;color:var(--ink-soft);margin-bottom:8px;">Products</h5>
          ${state.cart.map(l => `<div style="display:flex;justify-content:space-between;font-size:13.5px;padding:4px 0;"><span>${l.product.name} × ${l.qty}${l.customization ? ' (customized)' : ''}</span><span>${fmt((l.customization ? l.customization.finalPrice : l.product.price) * l.qty)}</span></div>`).join('')}
        </div>
        <div style="border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:14px;">
          <h5 style="font-size:12px;text-transform:uppercase;color:var(--ink-soft);margin-bottom:8px;">Address</h5>
          <p style="font-size:13.5px;">${state.address.name}, ${state.address.addr}, ${state.address.city}, ${state.address.state} - ${state.address.pin}<br>${state.address.phone}</p>
        </div>
        <div style="border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:14px;display:flex;justify-content:space-between;font-size:13.5px;">
          <span>Delivery: <strong>${state.deliveryOpt === 'express' ? 'Express (1-2 days)' : 'Standard (4-6 days)'}</strong></span>
          <span>Payment: <strong>${state.paymentOpt.toUpperCase()}</strong></span>
        </div>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-outline" onclick="state.checkoutStep=3;render();">← Back</button>
          <button class="btn btn-primary" onclick="placeOrder()">Place Order</button>
        </div>
        `: ''}
      </div>
      <div class="summary-box">
        <h4 style="font-size:17px;">Order Summary</h4>
        <div class="sum-row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
        <div class="sum-row"><span>Discount</span><span>−${fmt(t.discount)}</span></div>
        <div class="sum-row"><span>Delivery</span><span>${state.deliveryOpt === 'express' ? fmt(149) : (t.delivery === 0 ? 'Free' : fmt(t.delivery))}</span></div>
        <div class="sum-row"><span>Tax</span><span>${fmt(t.tax)}</span></div>
        <div class="sum-row total"><span>Total</span><span>${fmt(t.total + (state.deliveryOpt === 'express' ? 149 : 0))}</span></div>
      </div>
    </div>
  </section>
  ${Footer()}`;
}
function saveAddressAndNext() {
  state.address = {
    name: document.getElementById('ad_name').value, phone: document.getElementById('ad_phone').value,
    email: document.getElementById('ad_email').value, addr: document.getElementById('ad_addr').value,
    city: document.getElementById('ad_city').value, state: document.getElementById('ad_state').value, pin: document.getElementById('ad_pin').value,
  };
  state.checkoutStep = 2; render();
}
function estDeliveryDate() {
  const d = new Date(); d.setDate(d.getDate() + (state.deliveryOpt === 'express' ? 2 : 6));
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function placeOrder() {
  const t = cartTotals();
  const order = {
    id: 'GC' + Math.floor(100000 + Math.random() * 900000),
    items: state.cart.slice(),
    address: { ...state.address },
    delivery: state.deliveryOpt,
    payment: state.paymentOpt,
    total: t.total + (state.deliveryOpt === 'express' ? 149 : 0),
    date: new Date(),
    eta: estDeliveryDate(),
    stage: 1,
  };
  state.orders.unshift(order);
  state.lastOrder = order;
  state.cart = [];
  state.checkoutStep = 1;
  go('#/confirmation');
}

/* ---------------- confirmation & tracking ---------------- */
function ConfirmationPage() {
  const o = state.lastOrder || state.orders[0];
  if (!o) return `${Header()}<div class="wrap page-hero"><h1>No recent orders</h1><a class="btn btn-primary" href="#/shop">Shop now</a></div>${Footer()}`;
  return `${Header()}
  <section class="wrap" style="padding:70px 0;text-align:center;">
    <div style="font-size:60px;">🎉</div>
    <h1 style="margin-top:16px;">Your personalized gift is on its way!</h1>
    <p style="margin-top:10px;">Order confirmed — a confirmation has been sent to ${o.address.email || 'your email'}.</p>
    <div style="max-width:480px;margin:34px auto 0;text-align:left;border:1px solid var(--line);border-radius:16px;padding:24px;background:var(--paper-2);">
      <div class="sum-row"><span>Order ID</span><span class="mono">${o.id}</span></div>
      <div class="sum-row"><span>Product</span><span>${o.items[0]?.product.name}${o.items.length > 1 ? ` +${o.items.length - 1} more` : ''}</span></div>
      <div class="sum-row"><span>Delivery Address</span><span style="text-align:right;max-width:220px;">${o.address.city}, ${o.address.state}</span></div>
      <div class="sum-row"><span>Expected Delivery</span><span>${o.eta}</span></div>
      <div class="sum-row total"><span>Total Paid</span><span>${fmt(o.total)}</span></div>
    </div>
    <div style="display:flex;gap:14px;justify-content:center;margin-top:30px;">
      <a href="#/track" class="btn btn-primary">Track Order</a>
      <a href="#/shop" class="btn btn-outline">Continue Shopping</a>
    </div>
  </section>
  ${Footer()}`;
}

function TrackingPage() {
  const o = state.lastOrder || state.orders[0];
  const stages = ['Order Placed', 'Confirmed', 'Customization in Progress', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
  const currentStage = o ? Math.min(3, stages.length - 1) : 0;
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Order Tracking</span><h1 style="font-size:30px;">${o ? 'Order ' + o.id : 'Track your order'}</h1></div>
  <section class="wrap" style="padding-top:10px;">
    ${o ? `
    <div class="grid-2" style="grid-template-columns:1fr 1.3fr;">
      <div style="border:1px solid var(--line);border-radius:16px;padding:22px;background:var(--paper-2);">
        <h4 style="font-size:16px;margin-bottom:14px;">Order Details</h4>
        <div class="sum-row"><span>Order ID</span><span class="mono">${o.id}</span></div>
        <div class="sum-row"><span>Product</span><span>${o.items[0]?.product.name || '-'}</span></div>
        <div class="sum-row"><span>Quantity</span><span>${o.items.reduce((s, l) => s + l.qty, 0)}</span></div>
        <div class="sum-row"><span>Price</span><span>${fmt(o.total)}</span></div>
        <div class="sum-row"><span>Delivery Date</span><span>${o.eta}</span></div>
        <div class="sum-row"><span>Shipping Address</span><span style="text-align:right;max-width:200px;">${o.address.addr}, ${o.address.city}</span></div>
      </div>
      <div class="timeline">
        ${stages.map((s, i) => `
        <div class="tl-item">
          <div class="tl-dot-col">
            <div class="tl-dot ${i < currentStage ? 'done' : i === currentStage ? 'active' : ''}"></div>
            ${i < stages.length - 1 ? `<div class="tl-line ${i < currentStage ? 'done' : ''}"></div>` : ''}
          </div>
          <div class="tl-body">
            <h4>${s}</h4>
            <span>${i <= currentStage ? (i === currentStage ? 'In progress' : 'Completed') : 'Pending'}</span>
          </div>
        </div>`).join('')}
      </div>
    </div>` : `<div class="badge-empty"><div class="ico">📦</div><h3>No orders to track yet.</h3><a href="#/shop" class="btn btn-primary" style="margin-top:16px;">Shop Now</a></div>`}
  </section>
  ${Footer()}`;
}

/* ---------------- authentication ---------------- */
function LoginPage() {
  if (isLoggedIn()) {
    go('#/account');
    return '';
  }

  return `${Header()}
  <section class="auth-section">
    <div class="auth-card">

      <div class="auth-logo">🎁</div>

      <h1>Welcome Back</h1>

      <p class="auth-subtitle">
        Login to continue your GiftCraft journey
      </p>

      <div class="field">
        <span class="field-label">Email Address</span>
        <input
          type="text"
          id="loginEmail"
          placeholder="Enter your email"
          autocomplete="email"
        >
      </div>

      <div class="field">
        <span class="field-label">Password</span>
        <input
          type="password"
          id="loginPassword"
          placeholder="Enter your password"
          onkeydown="if(event.key==='Enter') loginUser()"
        >
      </div>

      <button
        class="btn btn-primary btn-block"
        onclick="loginUser()"
      >
        Login
      </button>

      <div class="auth-divider">
        <span>OR</span>
      </div>

      <p class="auth-switch">
        Don't have an account?
        <button onclick="showSignup()">Create Account</button>
      </p>

    </div>
  </section>

  ${Footer()}`;
}
function SignupPage() {
  if (isLoggedIn()) {
    go('#/account');
    return '';
  }

  return `${Header()}

  <section class="auth-section">
    <div class="auth-card">

      <div class="auth-logo">🎁</div>

      <h1>Create Account</h1>

      <p class="auth-subtitle">
        Join GiftCraft and make every gift personal
      </p>

      <div class="field">
        <span class="field-label">Full Name</span>

        <input
          type="text"
          id="signupName"
          placeholder="Enter your full name"
          autocomplete="name"
        >
      </div>
      <div class="field">
  <span class="field-label">Mobile Number</span>

  <input
    type="tel"
    id="signupPhone"
    placeholder="Enter your mobile number"
    maxlength="10"
    inputmode="numeric"
  >
</div>

      <div class="field">
        <span class="field-label">Email Address</span>

        <input
          type="text"
          id="signupEmail"
          placeholder="Enter your email"
          autocomplete="email"
        >
      </div>

      <div class="field">
        <span class="field-label">Password</span>

        <input
          type="password"
          id="signupPassword"
          placeholder="Create a password"
          autocomplete="new-password"
        >
      </div>

      <div class="field">
        <span class="field-label">Confirm Password</span>

        <input
          type="password"
          id="signupConfirmPassword"
          placeholder="Confirm your password"
          autocomplete="new-password"
          onkeydown="if(event.key === 'Enter') signupUser()"
        >
      </div>

      <button
        class="btn btn-primary btn-block"
        onclick="signupUser()"
      >
        Create Account
      </button>

      <div class="auth-divider">
        <span>OR</span>
      </div>

      <p class="auth-switch">
        Already have an account?
        <button onclick="showLogin()">
          Login
        </button>
      </p>

    </div>
  </section>

  ${Footer()}`;
}

/* ---------------- account ---------------- */
function AccountPage() {
  const user = getCurrentUser();
  if (!user) { go('#/login'); return ''; }
  const q = parseQuery();
  const tab = q.tab || 'profile';
  const tabs = [['profile', 'My Profile'], ['orders', 'My Orders'], ['wishlist', 'Wishlist'], ['addresses', 'Saved Addresses'], ['designs', 'Saved Designs'], ['settings', 'Account Settings']];
  let content = '';
  if (tab === 'profile') {
    content = `<h3>My Profile</h3>
    <div class="form-grid" style="margin-top:16px;">
      <div class="field"><span class="field-label">Full Name</span><input type="text" value="${user.name}" disabled></div>
      <div class="field"><span class="field-label">Email</span><input type="text" value="${user.email}" disabled></div>
      <div class="field"><span class="field-label">Phone</span><input type="text" value="${user.phone || 'Not added'}" disabled></div>
      <div class="field"><span class="field-label">Member Since</span><input type="text" value="${user.memberSince || new Date().getFullYear()}" disabled></div>
    </div>
    <button class="btn btn-outline" onclick="logoutUser()">Logout</button>`;
  } else if (tab === 'orders') {
    content = `<h3>My Orders</h3><div style="margin-top:16px;">${state.orders.length ? state.orders.map(o => `<div style="border:1px solid var(--line);border-radius:14px;padding:16px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"><div><strong class="mono">${o.id}</strong><div style="font-size:12.5px;color:var(--ink-soft);">${o.items.length} item(s) · ${fmt(o.total)}</div></div><a class="btn btn-outline btn-sm" href="#/track">Track</a></div>`).join('') : '<p>No orders yet.</p>'}</div>`;
  } else if (tab === 'wishlist') {
    const items = PRODUCTS.filter(p => state.wishlist.has(p.id));
    content = `<h3>Wishlist</h3><div class="prod-grid" style="margin-top:16px;">${items.map(p => ProductCard(p)).join('') || '<p>Nothing saved yet.</p>'}</div>`;
  } else if (tab === 'addresses') {
    content = `<h3>Saved Addresses</h3><div style="margin-top:16px;">${state.address.name ? `<div style="border:1px solid var(--line);border-radius:14px;padding:16px;"><strong>${state.address.name}</strong><p style="margin-top:4px;">${state.address.addr}, ${state.address.city}, ${state.address.state} - ${state.address.pin}</p></div>` : '<p>No saved addresses yet — they appear here after checkout.</p>'}</div>`;
  } else if (tab === 'designs') {
    content = `<h3>Saved Designs</h3><div style="margin-top:16px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;">${state.savedDesigns.length ? state.savedDesigns.map(d => { const p = findProduct(d.productId); return `<div style="border:1px solid var(--line);border-radius:14px;padding:14px;text-align:center;"><strong style="font-size:13px;">${p?.name || 'Gift Design'}</strong><p style="font-size:12px;margin-top:4px;">"${(d.message || '').slice(0, 30)}"</p><button class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="go('#/customize/${d.productId}')">Reopen</button></div>`; }).join('') : '<p>Save a design from the customizer to see it here.</p>'}</div>`;
  } else {
    content = `<h3>Account Settings</h3><div style="margin-top:16px;"><label class="filt-opt"><input type="checkbox" checked> Email me order updates</label><label class="filt-opt"><input type="checkbox" checked> Send me offers & promotions</label><button class="btn btn-outline" style="margin-top:16px;" onclick="logoutUser()">Log Out</button></div>`;
  }
  return `${Header()}<div class="wrap page-hero"><h1 style="font-size:30px;">My Account</h1></div><section class="wrap" style="padding-top:10px;"><div class="acc-layout"><div class="acc-tabs">${tabs.map(([k, l]) => `<a class="acc-tab ${tab === k ? 'active' : ''}" href="#/account?tab=${k}">${l}</a>`).join('')}</div><div>${content}</div></div></section>${Footer()}`;
}

/* ---------------- offers / about / contact ---------------- */
function OffersPage() {
  const offers = [
    { title: 'Birthday Special', sub: '20% OFF on all personalized birthday gifts', code: 'BDAY20', bg: 'linear-gradient(155deg,#A8233B,#7E1A2D)' },
    { title: 'First Order', sub: '15% OFF for new customers', code: 'WELCOME15', bg: 'linear-gradient(155deg,#241A2E,#3a2740)' },
    { title: 'Personalized Gifts', sub: 'Up to 30% OFF on customizable products', code: 'PERSONAL30', bg: 'linear-gradient(155deg,#C9A15A,#a9803c)' },
    { title: 'Free Delivery', sub: 'On all orders above ₹999', code: 'FREESHIP', bg: 'linear-gradient(155deg,#4F6F52,#38513a)' },
    { title: 'Anniversary Bundle', sub: 'Buy 2 personalized gifts, get 10% off', code: 'TOGETHER10', bg: 'linear-gradient(155deg,#7E1A2D,#241A2E)' },
    { title: 'Corporate Bulk', sub: 'Flat 25% off orders of 20+ units', code: 'BULK25', bg: 'linear-gradient(155deg,#3a2740,#A8233B)' },
  ];
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Deals this week</span><h1 style="font-size:34px;">Offers & Coupons</h1></div>
  <section class="wrap" style="padding-top:10px;">
    <div class="offer-strip" style="grid-template-columns:repeat(3,1fr);">
      ${offers.map(o => `
      <div class="offer-card" style="background:${o.bg};min-height:150px;">
        <div><h4>${o.title}</h4><p style="color:rgba(255,255,255,.85);font-size:13px;margin-top:6px;">${o.sub}</p></div>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span class="code">${o.code}</span>
          <button class="btn btn-gold btn-sm" onclick="toast('Code ${o.code} copied')">Copy</button>
        </div>
      </div>`).join('')}
    </div>
  </section>
  ${Footer()}`;
}

function AboutPage() {
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">Our Story</span><h1 style="font-size:38px;max-width:640px;">Gifts That Tell Your Story.</h1></div>
  <section class="wrap" style="padding-top:10px;">
    <div class="grid-2">
      <div>
        <h3 style="font-size:20px;">Our Story</h3>
        <p style="margin-top:10px;">GiftCraft started with a simple frustration: most "personalized" gifts online were just a name slapped on a generic product. We set out to build a place where the customization is the product — where you can see exactly what you're sending before it's made.</p>
      </div>
      <div>
        <h3 style="font-size:20px;">Our Mission</h3>
        <p style="margin-top:10px;">To make thoughtful, personal gifting effortless — from the first idea to the moment it's unwrapped — with tools that make the process feel as considered as the gift itself.</p>
      </div>
      <div>
        <h3 style="font-size:20px;">Why Personalized Gifts</h3>
        <p style="margin-top:10px;">A personalized gift says you paid attention. It's proof of memory, not just money. Our live preview means the sentiment is never a guess.</p>
      </div>
      <div>
        <h3 style="font-size:20px;">Quality Promise</h3>
        <p style="margin-top:10px;">Every order is proofed before print, packed by hand, and backed by a reprint guarantee if anything arrives less than perfect.</p>
      </div>
    </div>
  </section>
  ${Footer()}`;
}

function ContactPage() {
  const faqs = [
    ['How long does customization take?', 'Most personalized orders are proofed within 24 hours and shipped within 2–3 business days.'],
    ['Can I change my design after ordering?', 'You can request changes within 2 hours of placing your order by contacting support.'],
    ['What if I\'m not happy with the print?', 'We offer a free reprint or full refund if your order arrives damaged or misprinted.'],
  ];
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">We're here to help</span><h1 style="font-size:32px;">Contact Us</h1></div>
  <section class="wrap" style="padding-top:10px;">
    <div class="grid-2">
      <div>
        <div class="form-grid">
          <div class="field"><span class="field-label">Name</span><input type="text"></div>
          <div class="field"><span class="field-label">Email</span><input type="text"></div>
          <div class="field full"><span class="field-label">Subject</span><input type="text"></div>
          <div class="field full"><span class="field-label">Message</span><textarea></textarea></div>
        </div>
        <button class="btn btn-primary" onclick="toast('Message sent — we\\'ll reply within 24h')">Send Message</button>
        <div style="margin-top:32px;">
          <p><strong style="color:var(--ink);">Customer Support</strong></p>
          <p>Email: support@giftcraft.com</p>
          <p>Phone: +91 98765 43210</p>
          <p>Business Hours: Mon–Sat, 9am–7pm IST</p>
        </div>
      </div>
      <div>
        <h3 style="font-size:18px;margin-bottom:10px;">Frequently Asked Questions</h3>
        ${faqs.map(([q, a], i) => `
        <div class="faq-item" onclick="toggleFaq(${i})">
          <strong style="font-size:14px;">${q}</strong>
          <p id="faq-${i}" style="margin-top:8px;display:${state[`faq_${i}`] ? 'block' : 'none'};font-size:13.5px;">${a}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>
  ${Footer()}`;
}
function toggleFaq(i) { state[`faq_${i}`] = !state[`faq_${i}`]; render(); }

function TrendingPage() {
  const list = PRODUCTS.slice().sort((a, b) => b.reviews - a.reviews);
  return `${Header()}
  <div class="wrap page-hero"><span class="eyebrow">What everyone's buying</span><h1 style="font-size:32px;">Trending Now</h1></div>
  <section class="wrap" style="padding-top:10px;"><div class="prod-grid">${list.map(p => ProductCard(p)).join('')}</div></section>
  ${Footer()}`;
}

/* ---------------- minimal admin ---------------- */
function AdminPage() {
  const q = parseQuery();
  const tab = q.tab || 'dashboard';
  const revenue = 486200, orders = 214, customers = 1032, pending = 12;
  const tabs = [['dashboard', 'Dashboard'], ['products', 'Products'], ['orders', 'Orders'], ['customers', 'Customers'], ['coupons', 'Coupons']];
  let content = '';
  if (tab === 'dashboard') {
    content = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;">
      ${[['Total Sales', '₹' + revenue.toLocaleString('en-IN')], ['Total Orders', orders], ['Customers', customers], ['Pending Orders', pending]].map(([l, v]) => `
      <div style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px;">
        <div style="font-size:12px;color:var(--ink-soft);text-transform:uppercase;">${l}</div>
        <div style="font-size:26px;font-weight:800;margin-top:6px;font-family:'Fraunces',serif;">${v}</div>
      </div>`).join('')}
    </div>
    <div style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px;margin-top:20px;">
      <h4 style="font-size:15px;margin-bottom:14px;">Revenue (last 6 months)</h4>
      <div style="display:flex;align-items:flex-end;gap:14px;height:140px;">
        ${[62, 74, 58, 88, 70, 95].map(v => `<div style="flex:1;background:linear-gradient(180deg,var(--garnet),var(--gold));border-radius:6px 6px 0 0;height:${v}%;"></div>`).join('')}
      </div>
    </div>`;
  } else if (tab === 'products') {
    content = `<div style="display:flex;justify-content:space-between;margin-bottom:14px;"><h4>Manage Products</h4><button class="btn btn-primary btn-sm" onclick="toast('Add product form opened')">+ Add Product</button></div>
    <div style="background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;">
      ${PRODUCTS.slice(0, 8).map(p => `
      <div style="display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid var(--line);">
        <img src="${p.img}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;">
        <div style="flex:1;font-size:13.5px;">${p.name}</div>
        <div style="font-size:13px;color:var(--ink-soft);width:80px;">${fmt(p.price)}</div>
        <button class="btn btn-outline btn-sm" onclick="toast('Editing ${p.name}')">Edit</button>
        <button class="btn btn-sm" style="color:var(--garnet);background:none;" onclick="toast('Deleted ${p.name} (demo only)')">Delete</button>
      </div>`).join('')}
    </div>`;
  } else if (tab === 'orders') {
    content = `<h4 style="margin-bottom:14px;">Manage Orders</h4>
    <div style="background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;">
      ${(state.orders.length ? state.orders : [{ id: 'GC482913', total: 1298, items: [{ qty: 1 }] }]).map(o => `
      <div style="display:flex;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--line);font-size:13.5px;">
        <span class="mono">${o.id}</span><span>${fmt(o.total)}</span><span style="color:var(--sage);font-weight:700;">Processing</span>
      </div>`).join('')}
    </div>`;
  } else if (tab === 'customers') {
    content = `<h4 style="margin-bottom:14px;">Manage Customers</h4><p>Customer list, roles, and order history would be managed here.</p>`;
  } else {
    content = `<h4 style="margin-bottom:14px;">Manage Coupons</h4><p>BDAY20 · WELCOME15 · PERSONAL30 · FREESHIP — active</p>`;
  }
  return `
  <header style="background:var(--ink);border-bottom:none;">
    <div class="wrap nav-row" style="height:64px;">
      <a href="#/admin" class="logo" style="color:#fff;"><span class="mark"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 8v13M3 8h18v4H3V8zm0 4h18v9H3v-9zM12 8c-2 0-3.5-1.5-3.5-3.2C8.5 3.3 9.6 2 11 2c1.4 0 2.6 1.6 1 3.5C13.6 3.6 14.8 2 16.2 2c1.4 0 2.5 1.3 2.5 2.8C18.7 6.5 17 8 15 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>GiftCraft <span style="font-family:'Space Mono',monospace;font-size:11px;background:var(--gold);color:var(--ink);padding:2px 8px;border-radius:6px;margin-left:6px;">ADMIN</span></a>
      <a href="#/home" class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,.4);">Exit to Store</a>
    </div>
  </header>
  <section class="wrap" style="padding-top:30px;">
    <div class="acc-layout">
      <div class="acc-tabs">${tabs.map(([k, l]) => `<a class="acc-tab ${tab === k ? 'active' : ''}" href="#/admin?tab=${k}">${l}</a>`).join('')}</div>
      <div>${content}</div>
    </div>
  </section>
  ${Footer()}`;
}

/* ============================= RENDER ============================= */
function render() {
  const [path, query] = state.route.replace('#/', '').split('?');
  const segs = path.split('/');
  let html = '';
  switch (segs[0]) {
    case 'home': case '': html = HomePage(); break;
    case 'categories': html = CategoriesPage(); break;
    case 'shop': html = ShopPage(); break;
    case 'trending': html = TrendingPage(); break;
    case 'product': html = ProductPage(segs[1]); break;
    case 'customize': html = CustomizerPage(segs[1]); break;
    case 'wishlist': html = WishlistPage(); break;
    case 'cart': html = CartPage(); break;
    case 'checkout': html = CheckoutPage(); break;
    case 'confirmation': html = ConfirmationPage(); break;
    case 'track': html = TrackingPage(); break;
    case 'login': html = LoginPage(); break;
    case 'signup': html = SignupPage(); break;
    case 'account': html = AccountPage(); break;
    case 'offers': html = OffersPage(); break;
    case 'about': html = AboutPage(); break;
    case 'contact': html = ContactPage(); break;
    case 'admin': html = AdminPage(); break;
    default: html = HomePage();
  }
  document.getElementById('app').innerHTML = html;
  if (segs[0] === 'customize') setTimeout(drawMug, 40);
}
