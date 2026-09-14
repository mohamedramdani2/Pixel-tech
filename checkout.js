'use strict';

// ---- Utilities ----
function formatPrice(price) {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' DA';
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
  toast.innerHTML = `<i class="fas fa-${icon}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ---- Shipping Rates Calculator ----
const DEEP_SOUTH = ['01','08','11','30','33','37','47','49','50','51','52','53','54','55','56'];
const FAR_SOUTH = ['03','39','32','45','57','58'];
const ALGIERS = ['16'];

function getShippingCost(wilayaCode, type) {
  if (!wilayaCode) return 0;
  
  const isAlgiers = ALGIERS.includes(wilayaCode);
  const isSahara = DEEP_SOUTH.includes(wilayaCode);
  const isFarSouth = FAR_SOUTH.includes(wilayaCode);
  
  if (isAlgiers) {
    return type === 'stopdesk' ? 300 : 400;
  }
  if (isSahara) {
    return type === 'stopdesk' ? 800 : 1200;
  }
  if (isFarSouth) {
    return type === 'stopdesk' ? 600 : 900;
  }
  
  // Standard wilayas
  return type === 'stopdesk' ? 450 : 650;
}

let currentDeliveryType = 'stopdesk'; // 'stopdesk' or 'home'

function updateShippingCost() {
  const wilayaSelect = document.getElementById('wilayaSelect');
  const shippingEl = document.getElementById('summaryShipping');
  
  if (!wilayaSelect || !shippingEl) return;
  
  const wilayaCode = wilayaSelect.value;
  if (!wilayaCode) {
    shippingEl.innerHTML = `<span class="delivery-cost-badge">ZR EXPRESS Delivery</span>`;
    updateSummaryTotal(0);
    return;
  }
  
  const cost = getShippingCost(wilayaCode, currentDeliveryType);
  shippingEl.textContent = formatPrice(cost);
  updateSummaryTotal(cost);
}

function updateSummaryTotal(shippingCost) {
  const totalEl = document.getElementById('summaryTotal');
  const subtotalEl = document.getElementById('summarySubtotal');
  
  const cart = DB.getCart();
  const products = DB.getProducts();
  let subtotal = 0;
  
  cart.forEach(item => {
    const p = products.find(pr => pr.id === item.productId);
    if (p) {
      const price = p.flashSale && p.flashPrice ? p.flashPrice : p.price;
      subtotal += price * item.qty;
    }
  });

  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (totalEl) {
    totalEl.textContent = formatPrice(subtotal + shippingCost);
  }
}

// ---- Dynamic Stopdesk / Commune Loader ----
function populateSubdelivery(wilayaCode, type) {
  const subSelect = document.getElementById('subdeliverySelect');
  if (!subSelect) return;
  
  subSelect.disabled = false;
  
  const wilayaOption = document.querySelector(`#wilayaSelect option[value="${wilayaCode}"]`);
  if (!wilayaOption) return;
  
  const rawText = wilayaOption.text;
  const wilayaName = rawText.includes(' - ') ? rawText.split(' - ')[1] : rawText;
  
  if (type === 'stopdesk') {
    subSelect.innerHTML = `
      <option value="" selected disabled>Select Stopdesk</option>
      <option value="Yalidine — ${wilayaName} Agency">Yalidine — ${wilayaName} Agency</option>
      <option value="ZR Express — ${wilayaName} Hub">ZR Express — ${wilayaName} Hub</option>
      <option value="Nord-Express — ${wilayaName} Center">Nord-Express — ${wilayaName} Center</option>
    `;
  } else {
    subSelect.innerHTML = `
      <option value="" selected disabled>Select Commune</option>
      <option value="${wilayaName} Centre">${wilayaName} Centre</option>
      <option value="${wilayaName} Nord">${wilayaName} Ville Nord</option>
      <option value="${wilayaName} Est">${wilayaName} Ville Est</option>
      <option value="${wilayaName} Ouest">${wilayaName} Ville Ouest</option>
    `;
  }
}

// ---- Render Order Details Summary ----
function renderOrderSummary() {
  const cart = DB.getCart();
  const products = DB.getProducts();
  const itemsList = document.getElementById('orderItemsList');
  const subtotalEl = document.getElementById('summarySubtotal');
  const emptyState = document.getElementById('emptyCartState');
  const formCol = document.getElementById('checkoutFormCol');
  const summaryCol = document.getElementById('checkoutSummaryCol');

  if (cart.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    if (formCol) formCol.style.display = 'none';
    if (summaryCol) summaryCol.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (formCol) formCol.style.display = '';
  if (summaryCol) summaryCol.style.display = '';

  let subtotal = 0;

  if (itemsList) {
    itemsList.innerHTML = cart.map(item => {
      const p = products.find(pr => pr.id === item.productId);
      if (!p) return '';
      const price = (p.flashSale && p.flashPrice) ? p.flashPrice : p.price;
      subtotal += price * item.qty;
      
      let displayImg = p.image;
      if (p.images && p.images.length > 0) {
        displayImg = p.images[0];
      }

      return `
        <div class="checkout-item-row">
          <div class="checkout-item-image">
            <img src="${displayImg}" alt="${p.name}" loading="lazy">
            <div class="checkout-item-qty">${item.qty}</div>
          </div>
          <div class="checkout-item-details">
            <div class="checkout-item-name">${p.name}</div>
            <div class="checkout-item-qty-text">${p.brand} · Qty: ${item.qty}</div>
          </div>
          <div class="checkout-item-price">${formatPrice(price * item.qty)}</div>
        </div>
      `;
    }).join('');
  }

  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  updateShippingCost();
}

// ---- Cart Sidebar Rendering ----
function renderCart() {
  const cart = DB.getCart();
  const products = DB.getProducts();
  const cartItems = document.getElementById('cartItems');
  const cartFooter = document.getElementById('cartFooter');
  const cartTotal = document.getElementById('cartTotal');
  const cartCount = document.getElementById('cartCount');

  if (!cartItems) return;
  if (cartCount) cartCount.textContent = DB.getCartCount();

  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="cart-empty"><i class="fas fa-shopping-cart"></i><p>Your cart is empty</p><a href="categorie.html" class="btn btn-outline btn-sm btn-block">Start Shopping</a></div>`;
    if (cartFooter) cartFooter.style.display = 'none';
    return;
  }

  let total = 0;
  cartItems.innerHTML = cart.map(item => {
    const p = products.find(pr => pr.id === item.productId);
    if (!p) return '';
    const price = (p.flashSale && p.flashPrice) ? p.flashPrice : p.price;
    total += price * item.qty;
    return `
      <div class="cart-item">
        <div class="cart-item-image"><img src="${p.image}" alt="${p.name}"></div>
        <div class="cart-item-details">
          <h4>${p.name}</h4>
          <div class="cart-item-price">${formatPrice(price)}</div>
          <div class="cart-item-qty">
            <button onclick="updateCartQty(${p.id}, ${item.qty - 1})"><i class="fas fa-minus"></i></button>
            <span>${item.qty}</span>
            <button onclick="updateCartQty(${p.id}, ${item.qty + 1})"><i class="fas fa-plus"></i></button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${p.id})"><i class="fas fa-trash"></i></button>
      </div>
    `;
  }).join('');

  if (cartTotal) cartTotal.textContent = formatPrice(total);
  if (cartFooter) cartFooter.style.display = 'block';
}

window.updateCartQty = function(productId, qty) {
  if (qty < 1) DB.removeFromCart(productId);
  else DB.updateCartQty(productId, qty);
  renderCart();
  renderOrderSummary();
};

window.removeFromCart = function(productId) {
  DB.removeFromCart(productId);
  renderCart();
  renderOrderSummary();
  showToast('Item removed from cart');
};

function toggleCart(show) {
  const overlay = document.getElementById('cartOverlay');
  const sidebar = document.getElementById('cartSidebar');
  if (!overlay || !sidebar) return;
  if (show) {
    overlay.classList.add('active');
    sidebar.classList.add('active');
    renderCart();
  } else {
    overlay.classList.remove('active');
    sidebar.classList.remove('active');
  }
}

// ---- Event Listeners Init ----
document.addEventListener('DOMContentLoaded', () => {
  const stopdeskCard = document.getElementById('deliveryStopdeskCard');
  const homeCard = document.getElementById('deliveryHomeCard');
  const radioStopdesk = document.getElementById('radioStopdesk');
  const radioHome = document.getElementById('radioHome');
  const addressFieldContainer = document.getElementById('addressFieldContainer');
  const subdeliveryLabel = document.getElementById('subdeliveryLabel');
  const subdeliverySelect = document.getElementById('subdeliverySelect');
  const wilayaSelect = document.getElementById('wilayaSelect');

  function updateDeliveryMethodUI(type) {
    currentDeliveryType = type;
    if (type === 'stopdesk') {
      if (stopdeskCard) stopdeskCard.classList.add('active');
      if (homeCard) homeCard.classList.remove('active');
      if (radioStopdesk) radioStopdesk.checked = true;
      if (subdeliveryLabel) subdeliveryLabel.textContent = 'Select Stopdesk *';
      if (addressFieldContainer) addressFieldContainer.style.display = 'none';
    } else {
      if (homeCard) homeCard.classList.add('active');
      if (stopdeskCard) stopdeskCard.classList.remove('active');
      if (radioHome) radioHome.checked = true;
      if (subdeliveryLabel) subdeliveryLabel.textContent = 'Select Commune *';
      if (addressFieldContainer) addressFieldContainer.style.display = 'block';
    }
    
    if (wilayaSelect && wilayaSelect.value) {
      populateSubdelivery(wilayaSelect.value, type);
    }
    updateShippingCost();
  }

  if (stopdeskCard) {
    stopdeskCard.addEventListener('click', () => updateDeliveryMethodUI('stopdesk'));
  }
  if (homeCard) {
    homeCard.addEventListener('click', () => updateDeliveryMethodUI('home'));
  }

  // Wilaya dropdown select event
  if (wilayaSelect) {
    wilayaSelect.addEventListener('change', () => {
      populateSubdelivery(wilayaSelect.value, currentDeliveryType);
      updateShippingCost();
    });
  }

  // Cart elements setup
  const cartBtn = document.getElementById('cartBtn');
  const cartClose = document.getElementById('cartClose');
  const cartOverlay = document.getElementById('cartOverlay');
  const clearCartBtn = document.getElementById('clearCartBtn');

  if (cartBtn) cartBtn.addEventListener('click', () => toggleCart(true));
  if (cartClose) cartClose.addEventListener('click', () => toggleCart(false));
  if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCart(false));
  if (clearCartBtn) clearCartBtn.addEventListener('click', () => {
    DB.clearCart();
    renderCart();
    renderOrderSummary();
    showToast('Cart cleared');
  });

  // Categories Dropdown setup
  const categoriesBtn = document.getElementById('categoriesBtn');
  const categoriesDropdown = document.getElementById('categoriesDropdown');
  if (categoriesBtn && categoriesDropdown) {
    categoriesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      categoriesBtn.classList.toggle('active');
      categoriesDropdown.classList.toggle('active');
    });
    document.addEventListener('click', () => {
      categoriesBtn.classList.remove('active');
      categoriesDropdown.classList.remove('active');
    });
  }

  // Search input support
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
          window.location.href = `categorie.html?search=${encodeURIComponent(query)}`;
        }
      }
    });
  }

  // Mobile menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
    });
  }

  // Initial load
  renderOrderSummary();
  renderCart();
});

// ---- Validation ----
function validateForm() {
  let valid = true;
  const required = [
    { id: 'firstNameField', label: 'First name' },
    { id: 'lastNameField', label: 'Last name' },
    { id: 'emailField', label: 'Email' },
    { id: 'phoneField', label: 'Phone' },
    { id: 'wilayaSelect', label: 'Wilaya' },
    { id: 'subdeliverySelect', label: currentDeliveryType === 'stopdesk' ? 'Stopdesk' : 'Commune' }
  ];

  if (currentDeliveryType === 'home') {
    required.push({ id: 'addressField', label: 'Delivery Address' });
  }

  required.forEach(({ id, label }) => {
    const el = document.getElementById(id);
    if (!el) return;
    
    el.classList.remove('invalid');
    const oldErr = el.parentElement.querySelector('.field-error');
    if (oldErr) oldErr.remove();

    if (!el.value || !el.value.trim()) {
      el.classList.add('invalid');
      const err = document.createElement('span');
      err.className = 'field-error';
      err.textContent = `${label} is required`;
      el.parentElement.appendChild(err);
      valid = false;
    }
  });

  return valid;
}

// ---- Checkout Order Submission ----
window.completeOrder = function() {
  if (!validateForm()) {
    showToast('Please fill all required fields correctly', 'error');
    return;
  }

  const cart = DB.getCart();
  if (cart.length === 0) {
    showToast('Your cart is empty', 'error');
    return;
  }

  const products = DB.getProducts();
  const firstName = document.getElementById('firstNameField').value.trim();
  const lastName = document.getElementById('lastNameField').value.trim();
  const email = document.getElementById('emailField').value.trim();
  const phone = document.getElementById('phoneField').value.trim();
  
  const wilaya = document.getElementById('wilayaSelect');
  const wilayaText = wilaya.options[wilaya.selectedIndex].text;
  
  const subdelivery = document.getElementById('subdeliverySelect');
  const subdeliveryText = subdelivery.options[subdelivery.selectedIndex].text;
  
  const address = currentDeliveryType === 'home' ? document.getElementById('addressField').value.trim() : `Stopdesk: ${subdeliveryText}`;
  const note = document.getElementById('noteField').value.trim();

  let subtotal = 0;
  let itemsText = '';
  cart.forEach((item, idx) => {
    const p = products.find(pr => pr.id === item.productId);
    if (p) {
      const price = (p.flashSale && p.flashPrice) ? p.flashPrice : p.price;
      subtotal += price * item.qty;
      itemsText += `${idx + 1}. ${p.name} — Qty: ${item.qty} × ${formatPrice(price)} = ${formatPrice(price * item.qty)}\n`;
    }
  });

  const wilayaCode = wilaya.value;
  const shippingCost = getShippingCost(wilayaCode, currentDeliveryType);
  const total = subtotal + shippingCost;
  const orderId = 'PT-' + Date.now().toString().slice(-6);

  const deliveryMethodName = currentDeliveryType === 'stopdesk' ? 'Stopdesk (ZR/Yalidine Point)' : 'At home delivery';

  const message =
    `🛒 NEW ORDER from Pixel Tech\n` +
    `Order ID: ${orderId}\n\n` +
    `👤 Customer:\n` +
    `Name: ${firstName} ${lastName}\n` +
    `Phone: ${phone}\n` +
    (email ? `Email: ${email}\n` : '') +
    `\n📦 Items:\n${itemsText}\n` +
    `📍 Delivery Details:\n` +
    `Method: ${deliveryMethodName}\n` +
    `Address/Pickup Point: ${address}\n` +
    `Wilaya: ${wilayaText}\n` +
    (note ? `Note: ${note}\n` : '') +
    `\n🚚 Shipping: ${formatPrice(shippingCost)}\n` +
    `💰 Subtotal: ${formatPrice(subtotal)}\n` +
    `💰 Total (COD): ${formatPrice(total)}\n\n` +
    `Payment: Cash on Delivery\n` +
    `Please confirm this order. Thank you!`;

  // Save order to history
  DB.addOrder({
    items: cart,
    total,
    status: 'pending',
    via: 'Checkout Form',
    customer: { firstName, lastName, phone, email, address, wilaya: wilayaText, note }
  });

  // Trigger modal overlay
  const overlay = document.getElementById('successOverlay');
  const orderIdEl = document.getElementById('successOrderId');
  if (orderIdEl) orderIdEl.textContent = '#' + orderId;
  if (overlay) overlay.classList.add('active');

  // WhatsApp redirection url
  const whatsappNumber = '213556882629';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  setTimeout(() => {
    DB.clearCart();
    renderCart();
    window.location.assign(whatsappUrl);
  }, 2000);
};
