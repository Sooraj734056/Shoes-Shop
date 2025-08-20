const products = [
  {
    id: 'p1',
    name: 'Nike Air Zoom Pegasus',
    description: 'Lightweight running shoes with responsive cushioning for smooth rides.',
    price: 120,
    oldPrice: 150,
    image: 'images/2.jpg',   // ✅ without /
    alt: 'Nike Air Zoom Pegasus running shoe'
  },
  {
    id: 'p2',
    name: 'Adidas Ultraboost 22',
    description: 'Boost cushioning provides a comfortable and energy-returning ride.',
    price: 180,
    oldPrice: 210,
    image: 'images/3.jpg',
    alt: 'Adidas Ultraboost'
  },
  {
    id: 'p3',
    name: 'Puma Future Rider',
    description: 'Classic retro design combined with modern comfort and durability.',
    price: 90,
    oldPrice: 110,
    image: 'images/4.jpg',
    alt: 'Puma Future Rider'
  },
  {
    id: 'p4',
    name: 'Reebok Nano X2',
    description: 'Cross-training shoe designed for durability and support in high-intensity workouts.',
    price: 130,
    oldPrice: 150,
    image: 'images/5.jpg',
    alt: 'Reebok Nano X2'
  },
  {
    id: 'p5',
    name: 'New Balance 990v5',
    description: 'Premium cushioning and stability with a sleek design for everyday wear.',
    price: 175,
    oldPrice: 200,
    image: 'images/6.jpg',
    alt: 'New Balance 990v5'
  },
  {
    id: 'p6',
    name: 'Nike Air Max 270',
    description: 'Eye-catching design with Max Air unit in the heel for superior comfort.',
    price: 150,
    oldPrice: 180,
    image: 'images/7.jpg',
    alt: 'Nike Air Max 270'
  },
  {
    id: 'p7',
    name: 'ASICS Gel-Kayano 28',
    description: 'Supportive running shoe engineered to reduce fatigue and increase stability.',
    price: 160,
    oldPrice: 185,
    image: 'images/8.jpg',
    alt: 'ASICS Gel-Kayano 28'
  },
  {
    id: 'p8',
    name: 'Under Armour Charged Rogue',
    description: 'Lightweight and durable shoe designed for running with responsive cushioning.',
    price: 110,
    oldPrice: 130,
    image: 'images/9.jpg',
    alt: 'Under Armour Charged Rogue'
  }
];



// State
let cart = [];
let currentUser = null;

// DOM refs
const productGrid = document.getElementById('product-grid');
const homeProducts = document.getElementById('home-products');
const hotDealsGrid = document.getElementById('hot-deals-grid');
const cartSidebar = document.getElementById('cart-sidebar');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalDisplay = document.getElementById('cart-total');
const cartCountDisplay = document.getElementById('cart-count');
const btnCheckout = document.getElementById('btn-checkout');
const productModal = document.getElementById('product-modal');
const productModalContent = document.getElementById('product-modal-content');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginMsg = document.getElementById('login-msg');
const btnLogin = document.getElementById('btn-login');
const btnOpenLogin = document.getElementById('btn-open-login');
const checkoutForm = document.getElementById('checkout-form');
const contactForm = document.getElementById('contact-form');
const contactThanks = document.getElementById('contact-thanks');
const newsletterForm = document.getElementById('newsletter-form');
const newsletterMsg = document.getElementById('newsletter-msg');
const trackForm = document.getElementById('track-form');
const trackingResult = document.getElementById('tracking-result');

const CART_STORAGE_KEY = 'demo_shoeshop_cart';
const USER_STORAGE_KEY = 'demo_shoeshop_user';
const USERS_DB_KEY = 'demo_shoeshop_users';

// Storage helpers
function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  renderCart();
}

function loadCart() {
  const saved = localStorage.getItem(CART_STORAGE_KEY);
  if (saved) {
    try {
      cart = JSON.parse(saved)
    } catch {
      cart = []
    }
  } else {
    cart = []
  }
}

function saveUser() {
  if (currentUser) {
    localStorage.setItem(USER_STORAGE_KEY, currentUser);
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
  updateLoginState();
}

function loadUser() {
  const user = localStorage.getItem(USER_STORAGE_KEY);
  currentUser = user ? user : null;
  updateLoginState();
}

// Render functions
function createProductCard(p, small = false) {
  const div = document.createElement('div');
  div.setAttribute('tabindex', '0');
  div.setAttribute('aria-label', p.name);
  div.className = `bg-white rounded-lg shadow p-4 flex flex-col cursor-pointer hover:shadow-lg focus:shadow-xl transition product-card ${small ? '' : ''}`;
  div.innerHTML = `
    <img src="${p.image}" alt="${p.alt}" class="rounded mb-4 object-contain ${small ? 'h-40' : 'max-h-48'} w-full" onerror="this.style.display='none'" />
    <h3 class="text-lg font-semibold mb-1">${p.name}</h3>
    <p class="text-orange-600 font-bold mb-2">$${p.price.toFixed(2)} <span class="line-through text-gray-400 text-sm">${p.oldPrice ? '$' + p.oldPrice.toFixed(2) : ''}</span></p>
    <div class="mt-auto flex gap-2">
      <button class="btn-gradient py-2 rounded font-semibold" onclick="addToCart('${p.id}'); event.stopPropagation()">Add to Cart</button>
      <button class="px-3 py-2 border rounded" onclick="openProductModal('${p.id}'); event.stopPropagation()">View</button>
    </div>
  `;
  div.addEventListener('click', () => openProductModal(p.id));
  div.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      openProductModal(p.id)
    }
  });
  return div;
}

function renderProducts() {
  if (!productGrid) return;
  productGrid.innerHTML = '';
  products.forEach(p => productGrid.appendChild(createProductCard(p)));
}

function renderHomeFeatured() {
  if (!homeProducts) return;
  homeProducts.innerHTML = '';
  products.slice(0, 8).forEach(p => {
    const c = createProductCard(p, true);
    homeProducts.appendChild(c);
  });
}

function renderHotDeals() {
  if (!hotDealsGrid) return;
  hotDealsGrid.innerHTML = '';
  const deals = products.filter(p => p.oldPrice && p.oldPrice > p.price).slice(0, 6);
  deals.forEach(p => {
    const el = createProductCard(p, true);
    hotDealsGrid.appendChild(el);
  });
}

function addToCart(productId) {
  if (!currentUser) {
    alert('Please login first to add items to cart.');
    goToPage('login');
    return;
  }
  const idx = cart.findIndex(item => item.product.id === productId);
  if (idx >= 0) {
    cart[idx].quantity++;
  } else {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    cart.push({
      product,
      quantity: 1
    });
  }
  saveCart();
  alert('Added to cart!');
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
}

function updateQuantity(index, qty) {
  if (qty < 1) return;
  cart[index].quantity = qty;
  saveCart();
}

function renderCart() {
  if (!cartItemsContainer) return;
  cartItemsContainer.innerHTML = '';
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p class="text-center text-gray-500 select-none">Your cart is empty.</p>`;
    btnCheckout.disabled = true;
    cartCountDisplay.textContent = 0;
    cartTotalDisplay.textContent = '$0.00';
    return;
  }
  btnCheckout.disabled = false;
  let total = 0;
  cart.forEach((item, i) => {
    const itemTotal = item.product.price * item.quantity;
    total += itemTotal;
    const div = document.createElement('div');
    div.className = 'flex items-center space-x-4';
    div.innerHTML = `
      <img src="${item.product.image}" alt="${item.product.alt}" class="w-16 h-16 object-contain rounded" onerror="this.style.display='none'"/>
      <div class="flex-1">
        <h4 class="font-semibold">${item.product.name}</h4>
        <p class="text-sm text-gray-600">$${item.product.price.toFixed(2)} each</p>
        <p class="font-semibold">$${itemTotal.toFixed(2)}</p>
      </div>
      <input type="number" min="1" value="${item.quantity}" aria-label="Quantity for ${item.product.name}" class="w-16 border rounded px-2 py-1" onchange="updateQuantity(${i}, parseInt(this.value))" />
      <button aria-label="Remove ${item.product.name} from cart" class="text-red-600 font-bold" onclick="removeFromCart(${i})" title="Remove item">&times;</button>
    `;
    cartItemsContainer.appendChild(div);
  });
  cartTotalDisplay.textContent = '$' + total.toFixed(2);
  cartCountDisplay.textContent = cart.reduce((acc, i) => acc + i.quantity, 0);
}

function toggleCart() {
  if (cartSidebar.classList.contains('translate-x-full')) {
    cartSidebar.classList.remove('translate-x-full');
    document.body.classList.add('no-scroll');
    renderCart();
  } else {
    cartSidebar.classList.add('translate-x-full');
    document.body.classList.remove('no-scroll');
  }
}

// NAVIGATION
function goToPage(pageId, btn) {
  // set nav active styling
  document.querySelectorAll('.nav-btn').forEach(n => n.classList.remove('nav-btn-active'));
  if (btn) btn.classList.add('nav-btn-active');
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById(pageId);
  if (page) page.classList.add('active');
  // close cart when navigating
  if (!cartSidebar.classList.contains('translate-x-full')) {
    cartSidebar.classList.add('translate-x-full');
  }
  document.body.classList.remove('no-scroll');
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
  // small enhancement: focus first focusable element on page
  setTimeout(() => {
    const first = page && page.querySelector('button, a, input, textarea');
    if (first) first.focus({
      preventScroll: true
    });
  }, 220);
  updateLoginState();
}

function scrollToDeals() {
  const dealsSection = document.getElementById('hot-deals');
  if (dealsSection) {
    dealsSection.scrollIntoView({
      behavior: 'smooth'
    });
  }
}

// LOGIN / REGISTER
function showRegister() {
  loginForm.classList.add('hidden');
  registerForm.classList.remove('hidden');
  loginMsg.textContent = '';
}

function showLogin() {
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
  loginMsg.textContent = '';
}

if (loginForm) {
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = loginForm['login-email'].value.trim().toLowerCase();
    const password = loginForm['login-password'].value.trim();
    if (!email || !password) {
      loginMsg.textContent = 'Please enter email and password.';
      return;
    }
    const users = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '{}');
    if (users[email] && users[email] === password) {
      currentUser = email;
      saveUser();
      loginMsg.textContent = '';
      alert('Login successful!');
      goToPage('home');
    } else {
      loginMsg.textContent = 'Invalid email or password.';
    }
  })
}

if (registerForm) {
  registerForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = registerForm['register-email'].value.trim().toLowerCase();
    const password = registerForm['register-password'].value.trim();
    const password2 = registerForm['register-password2'].value.trim();
    if (!email || !password || !password2) {
      loginMsg.textContent = 'Please fill all fields.';
      return;
    }
    if (password !== password2) {
      loginMsg.textContent = 'Passwords do not match.';
      return;
    }
    const users = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '{}');
    if (users[email]) {
      loginMsg.textContent = 'User already exists. Please login.';
      return;
    }
    users[email] = password;
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    currentUser = email;
    saveUser();
    loginMsg.textContent = '';
    alert('Registration successful!');
    goToPage('home');
  })
}

function logout() {
  currentUser = null;
  saveUser();
  alert('Logged out successfully.');
  goToPage('home');
  cart = [];
  saveCart();
}

function updateLoginState() {
  if (!btnLogin || !btnOpenLogin) return;
  if (currentUser) {
    btnLogin.classList.remove('hidden');
    btnOpenLogin.classList.add('hidden');
  } else {
    btnLogin.classList.add('hidden');
    btnOpenLogin.classList.remove('hidden');
  }
}

// PRODUCT MODAL
function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const sizes = ['6', '7', '8', '9', '10'];
  const colors = [{
    name: 'Black',
    css: 'bg-black'
  }, {
    name: 'Blue',
    css: 'bg-blue-600'
  }, {
    name: 'Red',
    css: 'bg-red-500'
  }];
  const features = [
    'Breathable upper',
    'Cushioned sole',
    'Durable outsole'
  ];
  productModalContent.innerHTML = `
    <div class="flex-1">
      <img src="${product.image}" alt="${product.alt}" class="w-full max-h-64 object-contain rounded-lg shadow-lg" onerror="this.style.display='none'"/>
    </div>
    <div class="flex-1 flex flex-col">
      <h3 class="text-2xl font-bold">${product.name}</h3>
      <p class="text-gray-700 flex-grow mt-2">${product.description}</p>
      <p class="text-orange-600 font-extrabold text-2xl mt-4">$${product.price.toFixed(2)} <span class="line-through text-gray-400 text-sm ml-2">${product.oldPrice ? '$' + product.oldPrice.toFixed(2) : ''}</span></p>

      <div class="mt-4">
        <div class="mb-2"><strong>Sizes:</strong></div>
        <div id="size-options" class="flex gap-2 flex-wrap"></div>
      </div>

      <div class="mt-4">
        <div class="mb-2"><strong>Colors:</strong></div>
        <div id="color-options" class="flex gap-2 items-center"></div>
      </div>

      <div class="mt-4">
        <strong>Features:</strong>
        <ul class="list-disc pl-5 mt-2">${features.map(f => `<li>${f}</li>`).join('')}</ul>
      </div>

      <div class="mt-6 flex gap-2">
        <button id="modal-add-cart" class="btn-gradient px-6 py-3 rounded text-lg font-semibold">Add to Cart</button>
      </div>
    </div>
  `;
  productModal.classList.remove('hidden');
  document.body.classList.add('no-scroll');

  const sizeOptions = productModalContent.querySelector('#size-options');
  sizes.forEach(s => {
    const btn = document.createElement('button');
    btn.className = `border rounded-lg px-4 py-2 font-semibold text-sm hover:bg-gray-100 transition`;
    btn.textContent = s;
    sizeOptions.appendChild(btn);
  });

  const colorOptions = productModalContent.querySelector('#color-options');
  colors.forEach(c => {
    const div = document.createElement('div');
    div.className = `swatch ${c.css}`;
    div.title = c.name;
    colorOptions.appendChild(div);
  });

  const btnAdd = productModalContent.querySelector('#modal-add-cart');
  btnAdd.addEventListener('click', () => {
    addToCart(productId);
    closeProductModal();
  });
}

function closeProductModal() {
  productModal.classList.add('hidden');
  document.body.classList.remove('no-scroll');
}

// CONTACT FORM
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Message sent successfully!');
    contactForm.reset();
    contactThanks.classList.remove('hidden');
    setTimeout(() => {
      contactThanks.classList.add('hidden');
    }, 5000);
  });
}

// CHECKOUT FORM
if (checkoutForm) {
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('Your cart is empty. Please add items before checking out.');
      return;
    }
    const name = checkoutForm['billing-name'].value;
    const email = checkoutForm['billing-email'].value;
    if (name && email) {
      alert(`Order for ${name} placed!`);
      cart = [];
      saveCart();
      goToPage('order-success');
    }
  });
}

// NEWSLETTER FORM
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for subscribing!');
    newsletterForm.reset();
    newsletterMsg.classList.remove('hidden');
    setTimeout(() => {
      newsletterMsg.classList.add('hidden');
    }, 5000);
  });
}

// TRACKING FORM
if (trackForm) {
  trackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const trackingId = trackForm['tracking-id'].value;
    const result = trackingResult;
    result.classList.remove('hidden');
    // Simplified fake tracking
    if (trackingId.length > 5) {
      result.innerHTML = `<p class="font-semibold">Tracking ID: ${trackingId}</p><p class="mt-2 text-green-600">Your order is on the way!</p><p>Estimated Delivery: 3-5 business days</p>`;
    } else {
      result.innerHTML = `<p class="font-semibold">Tracking ID: ${trackingId}</p><p class="mt-2 text-red-600">Tracking information not found. Please check the ID or contact support.</p>`;
    }
  });
}

// Intersection Observer for animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, {
  threshold: 0.1
});

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Initialization on load
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  loadUser();
  renderProducts();
  renderHomeFeatured();
  renderHotDeals();
  // Set initial page and nav state
  goToPage('home', document.querySelector('#main-nav .nav-btn'));
});