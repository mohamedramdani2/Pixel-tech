// ==========================================
// Pixel Tech - Main JavaScript Module
// Homepage Logic, Cart, Categories, PC Builder
// ==========================================

(function() {
  'use strict';

  // ============================
  // Shared Utilities
  // ============================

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

  function getCurrentBuild() {
    try {
      return JSON.parse(localStorage.getItem('pt_current_build') || '{}');
    } catch { return {}; }
  }

  function saveCurrentBuild(build) {
    localStorage.setItem('pt_current_build', JSON.stringify(build));
  }

  // ============================
  // Cart System
  // ============================

  function renderCart() {
    const cart = DB.getCart();
    const products = DB.getProducts();
    const cartItems = document.getElementById('cartItems');
    const cartFooter = document.getElementById('cartFooter');
    const cartTotal = document.getElementById('cartTotal');
    const cartCount = document.getElementById('cartCount');

    if (!cartItems) return;

    // Update badge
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
      const product = products.find(p => p.id === item.productId);
      if (!product) return '';
      const price = product.flashSale && product.flashPrice ? product.flashPrice : product.price;
      total += price * item.qty;
      return `
        <div class="cart-item">
          <div class="cart-item-image">
            <img src="${product.image}" alt="${product.name}">
          </div>
          <div class="cart-item-details">
            <h4>${product.name}</h4>
            <div class="cart-item-price">${formatPrice(price)}</div>
            <div class="cart-item-qty">
              <button onclick="window.updateCartQty(${product.id}, ${item.qty - 1})"><i class="fas fa-minus"></i></button>
              <span>${item.qty}</span>
              <button onclick="window.updateCartQty(${product.id}, ${item.qty + 1})"><i class="fas fa-plus"></i></button>
            </div>
          </div>
          <button class="cart-item-remove" onclick="window.removeFromCart(${product.id})" title="Remove">
            <i class="fas fa-trash"></i>
          </button>
        </div>`;
    }).join('');

    if (cartTotal) cartTotal.textContent = formatPrice(total);
    if (cartFooter) cartFooter.style.display = 'block';
  }

  window.updateCartQty = function(productId, qty) {
    if (qty < 1) {
      DB.removeFromCart(productId);
    } else {
      DB.updateCartQty(productId, qty);
    }
    renderCart();
  };

  window.removeFromCart = function(productId) {
    DB.removeFromCart(productId);
    renderCart();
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

  // ============================
  // Product Card Renderer
  // ============================

  function renderProductCard(product) {
    const price = product.flashSale && product.flashPrice ? product.flashPrice : product.price;

    return `
      <div class="product-card" data-id="${product.id}">
        <div class="product-card-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          <div class="product-badges">
            ${product.flashSale ? '<span class="badge badge-flash">Flash Sale</span>' : ''}
          </div>
          <div class="product-actions-overlay">
            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();window.addToCart(${product.id})">
              <i class="fas fa-cart-plus"></i> Add
            </button>
            <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();window.quickView(${product.id})" title="Quick View">
              <i class="fas fa-eye"></i>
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

  window.addToCart = function(productId, qty = 1) {
    DB.addToCart(productId, qty);
    renderCart();
    showToast('Added to cart!');
  };

  window.quickView = function(productId) {
    window.location.href = `product.html?id=${productId}`;
  };

  window.orderViaWhatsApp = function(productName, price) {
    const text = `Hello Pixel Tech, I want to order:\nProduct: ${productName}\nPrice: ${formatPrice(price)}`;
    window.open(`https://wa.me/15551234567?text=${encodeURIComponent(text)}`, '_blank');
  };

  // ============================
  // Hero Particles
  // ============================

  function initHeroParticles() {
    // Disabled for clean premium white/blue theme
  }

  // ============================
  // Animated Counters
  // ============================

  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count);
          const duration = 2000;
          const start = performance.now();
          function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(target * ease).toLocaleString();
            if (progress < 1) requestAnimationFrame(update);
          }
          requestAnimationFrame(update);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => observer.observe(c));
  }

  // ============================
  // Categories Section
  // ============================

  function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;
    const categories = DB.getCategories();
    grid.innerHTML = categories.map(cat => `
      <a href="categorie.html?cat=${encodeURIComponent(cat.name)}" class="category-card">
        <div class="category-card-icon"><i class="${cat.icon}"></i></div>
        <div class="category-card-title">${cat.name.toUpperCase()}</div>
      </a>
    `).join('');
  }

  // ============================
  // Flash Sales
  // ============================

  function renderFlashSales() {
    const grid = document.getElementById('flashSalesGrid');
    const timerEl = document.getElementById('flashTimer');
    if (!grid) return;

    const products = DB.getFlashSaleProducts();
    if (products.length === 0) {
      grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;grid-column:1/-1;">No active flash sales</p>';
      return;
    }

    grid.innerHTML = products.map(p => renderProductCard(p)).join('');

    // Timer
    let endTime = null;
    products.forEach(p => {
      if (p.flashEnds) {
        const t = new Date(p.flashEnds).getTime();
        if (!endTime || t < endTime) endTime = t;
      }
    });

    if (timerEl && endTime) {
      function updateTimer() {
        const diff = endTime - Date.now();
        if (diff <= 0) {
          timerEl.innerHTML = '<div class="timer-unit"><span class="timer-value" style="font-size:1rem;">Ended</span></div>';
          return;
        }
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        timerEl.innerHTML = `
          <div class="timer-unit"><div class="timer-value">${String(h).padStart(2,'0')}</div><div class="timer-label">Hours</div></div>
          <span class="timer-separator">:</span>
          <div class="timer-unit"><div class="timer-value">${String(m).padStart(2,'0')}</div><div class="timer-label">Mins</div></div>
          <span class="timer-separator">:</span>
          <div class="timer-unit"><div class="timer-value">${String(s).padStart(2,'0')}</div><div class="timer-label">Secs</div></div>
        `;
      }
      updateTimer();
      setInterval(updateTimer, 1000);
    }
  }

  // ============================
  // Featured Products
  // ============================

  function renderFeatured() {
    const grid = document.getElementById('featuredGrid');
    if (!grid) return;
    const products = DB.getFeaturedProducts();
    grid.innerHTML = products.map(p => renderProductCard(p)).join('');
  }

  // ============================
  // Reviews Section
  // ============================

  function renderHomeReviews() {
    const grid = document.getElementById('reviewsGrid');
    if (!grid) return;

    // Collect reviews from all products
    const products = DB.getProducts();
    let allReviews = [];
    products.forEach(p => {
      const reviews = DB.getReviews(p.id);
      reviews.forEach(r => {
        allReviews.push({ ...r, productName: p.name });
      });
    });

    if (allReviews.length === 0) {
      // Seed sample reviews
      const sampleReviews = [
        { name: "Alex Chen", rating: 5, comment: "Absolutely incredible build quality. The Quantum X1 exceeded all my expectations. Gaming at 4K max settings with zero issues!", date: new Date(Date.now() - 7 * 86400000).toISOString() },
        { name: "Sarah Miller", rating: 5, comment: "Best tech store I've ever used. Fast shipping, excellent packaging, and the product works flawlessly. Will definitely buy again!", date: new Date(Date.now() - 14 * 86400000).toISOString() },
        { name: "Jake Wilson", rating: 4, comment: "Great selection of products and competitive prices. The PC builder tool made it super easy to plan my new rig.", date: new Date(Date.now() - 3 * 86400000).toISOString() },
        { name: "Emily Zhang", rating: 5, comment: "The RTX 4090 I ordered arrived in perfect condition. Customer service was super helpful when I had questions about compatibility.", date: new Date(Date.now() - 21 * 86400000).toISOString() },
        { name: "Marcus Johnson", rating: 4, comment: "Solid store with premium products. The flash sales are amazing - got a monitor for 40% off! Highly recommended.", date: new Date(Date.now() - 5 * 86400000).toISOString() },
        { name: "Nina Patel", rating: 5, comment: "Built my entire streaming setup through Pixel Tech. Everything from the PC to the mic - all top quality. The WhatsApp ordering was so convenient!", date: new Date(Date.now() - 10 * 86400000).toISOString() }
      ];
      // Save sample reviews to product 1
      sampleReviews.forEach(r => DB.addReview(1, r));
      allReviews = sampleReviews.map(r => ({ ...r, productName: products[0].name }));
    }

    grid.innerHTML = allReviews.slice(0, 6).map(r => `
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
    `).join('');
  }

  // ============================
  // Instagram Feed
  // ============================





  // ============================
  // Category Page
  // ============================

  function initCategoryPage() {
    const grid = document.getElementById('categoryGrid');
    if (!grid) return;

    const urlParams = new URLSearchParams(window.location.search);
    const initialCat = urlParams.get('cat') || '';
    const initialSearch = urlParams.get('q') || '';

    let currentProducts = [...DB.getProducts()];
    let filters = {
      category: initialCat,
      search: initialSearch,
      brand: '',
      sort: 'newest'
    };

    // Update breadcrumb and page title
    const breadcrumb = document.getElementById('breadcrumbCategory');
    const pageTitle = document.getElementById('catPageTitle');
    const catDescription = document.getElementById('catDescription');

    // Category title map for French display
    const categoryTitles = {
      'Gaming PCs': 'Ordinateurs Gaming',
      'Laptops': 'Laptops',
      'Graphics Cards': 'Cartes Graphiques',
      'Processors': 'Processeurs',
      'Monitors': 'Écrans & Moniteurs',
      'Keyboards': 'Claviers Gaming',
      'Mice': 'Souris Gaming',
      'Headsets': 'Casques Gaming',
      'Controllers': 'Manettes Gaming',
      'Microphones': 'Microphones & Streaming',
      'PC Components': 'Composants PC',
      'Smartphones': 'Smartphones',
      'Consoles': 'Consoles',
      'Accessories': 'Accessoires'
    };

    const categoryDescriptions = {
      'Gaming PCs': 'Que vous soyez un gamer passionné ou un professionnel exigeant, trouvez le PC gaming idéal. Chez Pixel Tech, découvrez des configurations haute performance pour tous les usages et budgets.',
      'Laptops': 'Découvrez notre gamme de laptops gaming et professionnels. Des machines portables puissantes, conçues pour le jeu, le travail et la création de contenu.',
      'Graphics Cards': 'Les meilleures cartes graphiques pour gaming et rendu professionnel. NVIDIA RTX, AMD Radeon et plus encore, livrées rapidement.',
      'Processors': 'Processeurs Intel et AMD de dernière génération. Trouvez le cœur parfait pour votre configuration gaming ou workstation.',
      'Monitors': 'Moniteurs gaming haute performance avec des taux de rafraîchissement élevés, résolution 4K et temps de réponse ultra-rapides.',
      'Keyboards': 'Claviers mécaniques gaming avec switches personnalisables, rétroéclairage RGB et construction premium.',
      'Mice': 'Souris gaming de précision avec capteurs haute performance, design ergonomique et personnalisation avancée.',
      'Headsets': 'Casques gaming immersifs avec son surround, microphone intégré et confort longue durée.',
      'Controllers': 'Manettes gaming pour PC et consoles. Profitez d\'une prise en main optimale et d\'une réactivité exceptionnelle.',
      'Microphones': 'Microphones professionnels pour streaming, podcast et gaming. Qualité audio studio à portée de main.',
      'PC Components': 'Tous les composants pour monter ou améliorer votre PC : cartes mères, RAM, stockage, boîtiers, alimentations et refroidissement.',
      'Smartphones': 'Les derniers smartphones haut de gamme avec performances exceptionnelles et designs modernes.',
      'Consoles': 'Consoles de jeu nouvelle génération et accessoires. PlayStation, Xbox et Nintendo au meilleur prix.',
      'Accessories': 'Accessoires tech indispensables : tapis de souris, haut-parleurs, câbles, stockage externe et bien plus.'
    };

    if (initialCat) {
      const frenchTitle = categoryTitles[initialCat] || initialCat;
      if (breadcrumb) breadcrumb.textContent = frenchTitle;
      if (pageTitle) pageTitle.textContent = frenchTitle;
      if (catDescription) {
        const desc = categoryDescriptions[initialCat] || `Découvrez notre sélection de ${frenchTitle.toLowerCase()} chez Pixel Tech. Produits authentiques et livraison rapide vers les 58 wilayas.`;
        catDescription.querySelector('p').textContent = desc;
      }
    }

    // Render filter categories (hidden, for JS compatibility)
    const catFilterEl = document.getElementById('filterCategories');
    if (catFilterEl && initialCat) {
      catFilterEl.innerHTML = `<div class="filter-options-grid">
        <label class="filter-option">
          <input type="checkbox" value="${initialCat}" checked>
          <span>${initialCat}</span>
        </label>
      </div>`;
    }

    // Populate brand select dropdown
    const brandSelect = document.getElementById('brandSelect');
    if (brandSelect) {
      // Filter products by category first to show relevant brands
      let relevantProducts = initialCat
        ? currentProducts.filter(p => p.category === initialCat)
        : currentProducts;
      const brands = [...new Set(relevantProducts.map(p => p.brand))].sort();
      brandSelect.innerHTML = '<option value="">Toutes</option>' +
        brands.map(b => `<option value="${b}">${b}</option>`).join('');

      brandSelect.addEventListener('change', () => {
        filters.brand = brandSelect.value;
        filterAndRender();
      });
    }

    window.applyCategoryFilters = function() {
      const sortEl = document.getElementById('sortSelect');
      filters.sort = sortEl ? sortEl.value : 'newest';
      filterAndRender();
    };

    function filterAndRender() {
      let filtered = [...DB.getProducts()];

      // Category filter
      if (filters.category) {
        filtered = filtered.filter(p => p.category === filters.category);
      }

      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      }

      // Brand (from dropdown)
      if (filters.brand) {
        filtered = filtered.filter(p => p.brand === filters.brand);
      }

      // Sort
      switch (filters.sort) {
        case 'price-low': filtered.sort((a, b) => a.price - b.price); break;
        case 'price-high': filtered.sort((a, b) => b.price - a.price); break;
        case 'rating': filtered.sort((a, b) => b.rating - a.rating); break;
        case 'name': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
        default: break;
      }

      // Update results text
      const resultsEl = document.getElementById('categoryResults');
      if (resultsEl) resultsEl.textContent = `Showing ${filtered.length} product${filtered.length !== 1 ? 's' : ''}`;

      grid.innerHTML = filtered.length > 0
        ? filtered.map(p => renderProductCard(p)).join('')
        : '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-muted);"><i class="fas fa-search" style="font-size:3rem;margin-bottom:16px;opacity:0.5;display:block;"></i><p>No products found matching your filters.</p></div>';
    }

    // Event listeners
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) sortSelect.addEventListener('change', window.applyCategoryFilters);

    filterAndRender();
  }

  // ============================
  // Event Listeners
  // ============================

  function initEventListeners() {
    // Cart toggle
    const cartBtn = document.getElementById('cartBtn');
    const cartClose = document.getElementById('cartClose');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartBtn) cartBtn.addEventListener('click', () => toggleCart(true));
    if (cartClose) cartClose.addEventListener('click', () => toggleCart(false));
    if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCart(false));

    // Clear cart
    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
      clearCartBtn.addEventListener('click', () => {
        DB.clearCart();
        renderCart();
        showToast('Cart cleared');
      });
    }

    // Checkout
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
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
      });
    }

    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          window.location.href = `categorie.html?q=${encodeURIComponent(searchInput.value.trim())}`;
        }
      });
    }

    // Newsletter
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Subscribed successfully!');
        newsletterForm.reset();
      });
    }



    // Navbar scroll effect
    let lastScroll = 0;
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
        const isActive = categoriesDropdown.classList.contains('active');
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

  function initHeroParticles() {
    // Disabled for clean premium white/blue theme
  }

  // ============================
  // Init
  // ============================

  function init() {
    initHeroParticles();
    initCounters();
    renderCategories();
    renderFlashSales();
    renderFeatured();
    renderHomeReviews();
    renderCart();
    initCategoryPage();
    initEventListeners();
  }

  // Wait for data.js to load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
