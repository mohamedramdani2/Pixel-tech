// ==========================================
// Pixel Tech - Product Page Logic
// Product detail, gallery, reviews, cart
// ==========================================

(function() {
  'use strict';

  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get('id'));

  if (!productId || !DB.getProduct(productId)) {
    window.location.href = 'index.html';
    return;
  }

  const product = DB.getProduct(productId);

  function formatPrice(price) {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' DA';
  }

  function generateStars(rating) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    let html = '';
    for (let i = 0; i < full; i++) html += '<i class="fas fa-star"></i>';
    if (half) html += '<i class="fas fa-star-half-alt"></i>';
    for (let i = full + (half ? 1 : 0); i < 5; i++) html += '<i class="far fa-star"></i>';
    return html;
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
    toast.innerHTML = `<i class="fas fa-${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ============================
  // Breadcrumb
  // ============================

  function renderBreadcrumb() {
    const el = document.getElementById('productBreadcrumb');
    if (!el) return;
    el.innerHTML = `
      <a href="index.html"><i class="fas fa-home"></i> Home</a>
      <i class="fas fa-chevron-right breadcrumb-sep"></i>
      <a href="categorie.html?cat=${encodeURIComponent(product.category)}">${product.category}</a>
      <i class="fas fa-chevron-right breadcrumb-sep"></i>
      <span class="breadcrumb-current">${product.name}</span>
    `;
  }

  // ============================
  // Product Detail
  // ============================

  function renderProductDetail() {
    const grid = document.getElementById('productDetailGrid');
    if (!grid) return;

    renderBreadcrumb();

    const price = product.flashSale && product.flashPrice ? product.flashPrice : product.price;

    const specsHtml = product.specs
      ? Object.entries(product.specs).map(([key, val]) =>
          `<tr><td>${key}</td><td>${val}</td></tr>`
        ).join('')
      : '<tr><td colspan="2" style="color:var(--text-muted);">No specifications available</td></tr>';

    const images = product.images && product.images.length > 0 ? product.images : [product.image];
    const needsNav = images.length > 5;

    grid.innerHTML = `
      <div class="product-gallery">
        <div class="product-gallery-thumbs-col">
          <button class="gallery-thumb-nav ${needsNav ? '' : 'hidden'}" id="thumbUp" aria-label="Scroll up">
            <i class="fas fa-chevron-up"></i>
          </button>
          <div class="product-gallery-thumbs-scroll" id="galleryThumbs">
            ${images.map((img, idx) => `
              <div class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-img="${img}" data-idx="${idx}">
                <img src="${img}" alt="${product.name} - Image ${idx + 1}">
              </div>
            `).join('')}
          </div>
          <button class="gallery-thumb-nav ${needsNav ? '' : 'hidden'}" id="thumbDown" aria-label="Scroll down">
            <i class="fas fa-chevron-down"></i>
          </button>
        </div>
        <div class="product-gallery-main" id="galleryMain">
          <img src="${images[0]}" alt="${product.name}" id="galleryMainImg">
        </div>
      </div>
      <div class="product-info">
        <span class="product-info-brand"><i class="fas fa-tag"></i> ${product.brand}</span>
        <h1>${product.name}</h1>
        <div class="product-info-price">
          <span class="price-current">${formatPrice(price)}</span>
        </div>
        <p class="product-info-desc">${product.description || 'No description available.'}</p>
        <div class="product-actions">
          <div class="qty-selector">
            <button id="qtyMinus"><i class="fas fa-minus"></i></button>
            <input type="text" value="1" id="qtyInput" readonly>
            <button id="qtyPlus"><i class="fas fa-plus"></i></button>
          </div>
          <button class="btn btn-primary btn-lg" id="addToCartBtn">
            <i class="fas fa-cart-plus"></i> Add to Cart
          </button>
          <button class="btn btn-buy btn-lg" id="buyNowBtn">
            <i class="fas fa-bolt"></i> Buy Now
          </button>
          <button class="btn btn-outline" id="whatsappOrderBtn">
            <i class="fab fa-whatsapp"></i> Order via WhatsApp
          </button>
        </div>
        <div class="product-tabs">
          <div class="product-tabs-nav">
            <button class="product-tab-btn active" data-tab="description">Description</button>
            <button class="product-tab-btn" data-tab="specs">Specifications</button>
          </div>
          <div class="product-tab-content active" id="tab-description">
            <p style="color:var(--text-muted);line-height:1.8;font-size:0.92rem;">${product.description || 'No detailed description available for this product.'}</p>
          </div>
          <div class="product-tab-content" id="tab-specs">
            <div class="product-specs">
              <table class="specs-table">
                ${specsHtml}
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    // ---- Gallery: Thumb click ----
    const thumbs = document.querySelectorAll('.gallery-thumb');
    const mainImg = document.getElementById('galleryMainImg');

    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        const newSrc = thumb.dataset.img;
        if (mainImg.src.endsWith(newSrc) || mainImg.src === newSrc) return;

        // Fade out
        mainImg.classList.add('gallery-fade');
        setTimeout(() => {
          mainImg.src = newSrc;
          mainImg.classList.remove('gallery-fade');
        }, 250);

        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    // ---- Gallery: Thumb scroll navigation ----
    const thumbScroll = document.getElementById('galleryThumbs');
    const upBtn = document.getElementById('thumbUp');
    const downBtn = document.getElementById('thumbDown');
    if (upBtn && thumbScroll) {
      upBtn.addEventListener('click', () => thumbScroll.scrollBy({ top: -160, behavior: 'smooth' }));
    }
    if (downBtn && thumbScroll) {
      downBtn.addEventListener('click', () => thumbScroll.scrollBy({ top: 160, behavior: 'smooth' }));
    }

    // ---- Tabs ----
    const tabBtns = document.querySelectorAll('.product-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.product-tab-content').forEach(c => c.classList.remove('active'));
        const target = document.getElementById('tab-' + btn.dataset.tab);
        if (target) target.classList.add('active');
      });
    });

    // ---- Qty selector ----
    let qty = 1;
    const qtyInput = document.getElementById('qtyInput');
    document.getElementById('qtyMinus').addEventListener('click', () => {
      if (qty > 1) { qty--; qtyInput.value = qty; }
    });
    document.getElementById('qtyPlus').addEventListener('click', () => {
      if (qty < 99) { qty++; qtyInput.value = qty; }
    });

    // ---- Add to cart ----
    document.getElementById('addToCartBtn').addEventListener('click', () => {
      DB.addToCart(product.id, qty);
      renderCart();
      showToast(`Added ${qty} to cart!`);
    });

    // ---- Buy now ----
    document.getElementById('buyNowBtn').addEventListener('click', () => {
      DB.addToCart(product.id, qty);
      window.location.href = 'checkout.html';
    });

    // ---- WhatsApp order ----
    document.getElementById('whatsappOrderBtn').addEventListener('click', () => {
      const text = `Hello Pixel Tech, I want to order:\nProduct: ${product.name}\nPrice: ${formatPrice(price)}\nQuantity: ${qty}\nTotal: ${formatPrice(price * qty)}`;
      window.open(`https://wa.me/213556882629?text=${encodeURIComponent(text)}`, '_blank');
    });
  }

  // ============================
  // Reviews
  // ============================

  function renderReviews() {
    const container = document.getElementById('productReviews');
    if (!container) return;

    const reviews = DB.getReviews(productId);

    if (reviews.length === 0) {
      container.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:32px;">No reviews yet. Be the first to review!</p>';
      return;
    }

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    container.innerHTML = `
      <div style="margin-bottom:24px;">
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
          <div style="font-size:2.5rem;font-weight:700;font-family:var(--font-mono);">${avgRating.toFixed(1)}</div>
          <div>
            <div class="stars" style="font-size:1.2rem;">${generateStars(avgRating)}</div>
            <div style="color:var(--text-muted);font-size:0.9rem;">Based on ${reviews.length} reviews</div>
          </div>
        </div>
      </div>
      <div class="reviews-grid">
        ${reviews.map(r => `
          <div class="review-card">
            <div class="review-header">
              <div class="review-avatar">${r.name.charAt(0)}</div>
              <div class="review-meta">
                <div class="review-name">${r.name}</div>
                <div class="review-date">${new Date(r.date).toLocaleDateString()}</div>
              </div>
            </div>
            <div class="review-rating stars">${generateStars(r.rating)}</div>
            <p class="review-text">${r.comment}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ============================
  // Review Form
  // ============================

  function initReviewForm() {
    const form = document.getElementById('reviewForm');
    if (!form) return;

    // Star rating
    const stars = document.querySelectorAll('#ratingInput i');
    let selectedRating = 0;
    stars.forEach(star => {
      star.addEventListener('click', () => {
        selectedRating = parseInt(star.dataset.rating);
        stars.forEach((s, i) => {
          s.classList.toggle('active', i < selectedRating);
        });
      });
      star.addEventListener('mouseenter', () => {
        const rating = parseInt(star.dataset.rating);
        stars.forEach((s, i) => {
          s.style.color = i < rating ? '#ffd700' : '';
        });
      });
    });
    document.getElementById('ratingInput').addEventListener('mouseleave', () => {
      stars.forEach((s, i) => {
        s.style.color = i < selectedRating ? '#ffd700' : '';
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('reviewName').value.trim();
      const comment = document.getElementById('reviewComment').value.trim();
      if (!name || !comment) {
        showToast('Please fill in all fields', 'error');
        return;
      }
      if (selectedRating === 0) {
        showToast('Please select a rating', 'error');
        return;
      }
      DB.addReview(productId, { name, rating: selectedRating, comment });
      showToast('Review submitted!');
      form.reset();
      selectedRating = 0;
      stars.forEach(s => { s.classList.remove('active'); s.style.color = ''; });
      renderReviews();
    });
  }

  // ============================
  // Related Products
  // ============================

  function renderRelatedProducts() {
    const grid = document.getElementById('relatedProducts');
    if (!grid) return;

    const products = DB.getProducts().filter(p =>
      p.id !== productId && (p.category === product.category || p.brand === product.brand)
    ).slice(0, 4);

    if (products.length === 0) {
      const all = DB.getProducts().filter(p => p.id !== productId);
      grid.innerHTML = all.slice(0, 4).map(p => renderProductCard(p)).join('');
      return;
    }

    grid.innerHTML = products.map(p => renderProductCard(p)).join('');
  }

  function renderProductCard(product) {
    const price = product.flashSale && product.flashPrice ? product.flashPrice : product.price;

    return `
      <div class="product-card" data-id="${product.id}">
        <div class="product-card-image">
          <a href="product.html?id=${product.id}">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
          </a>
          <div class="product-badges">
            ${product.flashSale ? '<span class="badge badge-flash">Flash Sale</span>' : ''}
          </div>
          <div class="product-actions-overlay">
            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();window.addToCart(${product.id})">
              <i class="fas fa-cart-plus"></i> Add
            </button>
          </div>
        </div>
        <div class="product-card-body">
          <div class="product-card-brand">${product.brand}</div>
          <a href="product.html?id=${product.id}" class="product-card-title">${product.name}</a>
          <div class="product-card-price">
            <span class="price-current">${formatPrice(price)}</span>
          </div>
        </div>
      </div>`;
  }

  // ============================
  // Cart System (shared)
  // ============================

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
      cartItems.innerHTML = `
        <div class="cart-empty">
          <i class="fas fa-shopping-cart"></i>
          <p>Your cart is empty</p>
          <a href="categorie.html" class="btn btn-outline btn-sm" style="margin-top:16px;">Start Shopping</a>
        </div>`;
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    let total = 0;
    cartItems.innerHTML = cart.map(item => {
      const p = products.find(pr => pr.id === item.productId);
      if (!p) return '';
      const price = p.flashSale && p.flashPrice ? p.flashPrice : p.price;
      total += price * item.qty;
      return `
        <div class="cart-item">
          <div class="cart-item-image"><img src="${p.image}" alt="${p.name}"></div>
          <div class="cart-item-details">
            <h4>${p.name}</h4>
            <div class="cart-item-price">${formatPrice(price)}</div>
            <div class="cart-item-qty">
              <button onclick="window.updateCartQty(${p.id}, ${item.qty - 1})"><i class="fas fa-minus"></i></button>
              <span>${item.qty}</span>
              <button onclick="window.updateCartQty(${p.id}, ${item.qty + 1})"><i class="fas fa-plus"></i></button>
            </div>
          </div>
          <button class="cart-item-remove" onclick="window.removeFromCart(${p.id})"><i class="fas fa-trash"></i></button>
        </div>`;
    }).join('');

    if (cartTotal) cartTotal.textContent = formatPrice(total);
    if (cartFooter) cartFooter.style.display = 'block';
  }

  window.updateCartQty = function(productId, qty) {
    if (qty < 1) DB.removeFromCart(productId);
    else DB.updateCartQty(productId, qty);
    renderCart();
  };

  window.removeFromCart = function(productId) {
    DB.removeFromCart(productId);
    renderCart();
    showToast('Item removed from cart');
  };

  window.addToCart = function(productId, qty = 1) {
    DB.addToCart(productId, qty);
    renderCart();
    showToast('Added to cart!');
  };

  function toggleCart(show) {
    const overlay = document.getElementById('cartOverlay');
    const sidebar = document.getElementById('cartSidebar');
    if (!overlay || !sidebar) return;
    if (show) { overlay.classList.add('active'); sidebar.classList.add('active'); renderCart(); }
    else { overlay.classList.remove('active'); sidebar.classList.remove('active'); }
  }

  // ============================
  // Init
  // ============================

  function init() {
    renderProductDetail();
    renderReviews();
    initReviewForm();
    renderRelatedProducts();
    renderCart();

    // Cart events
    const cartBtn = document.getElementById('cartBtn');
    const cartClose = document.getElementById('cartClose');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartBtn) cartBtn.addEventListener('click', () => toggleCart(true));
    if (cartClose) cartClose.addEventListener('click', () => toggleCart(false));
    if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCart(false));

    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) clearCartBtn.addEventListener('click', () => { DB.clearCart(); renderCart(); showToast('Cart cleared'); });

    const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const cart = DB.getCart();
      if (cart.length === 0) return;
      window.location.href = 'checkout.html';
    });
  }

    // Mobile menu
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('active'));
    }

    // Navbar scroll
    window.addEventListener('scroll', () => {
      const navbar = document.getElementById('navbar');
      if (!navbar) return;
      if (window.scrollY > 50) {
        navbar.classList.add('navbar-scrolled');
      } else {
        navbar.classList.remove('navbar-scrolled');
      }
    });

    // Categories dropdown toggle (click to open/close)
    const categoriesBtn = document.getElementById('categoriesBtn');
    const categoriesDropdown = document.getElementById('categoriesDropdown');
    if (categoriesBtn && categoriesDropdown) {
      categoriesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        categoriesDropdown.classList.toggle('active');
        categoriesBtn.classList.toggle('active');
      });

      // Close on click outside
      document.addEventListener('click', (e) => {
        if (!categoriesBtn.contains(e.target) && !categoriesDropdown.contains(e.target)) {
          categoriesDropdown.classList.remove('active');
          categoriesBtn.classList.remove('active');
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
