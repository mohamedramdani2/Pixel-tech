// ==========================================
// Pixel Tech - PC Builder Module
// Dedicated logic for pcbuilder.html
// ==========================================

(function() {
  'use strict';

  // Shared Utilities
  function formatPrice(price) {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' DA';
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
      return JSON.parse(localStorage.getItem('pt_dzd_current_build') || '{}');
    } catch { return {}; }
  }

  function saveCurrentBuild(build) {
    localStorage.setItem('pt_dzd_current_build', JSON.stringify(build));
  }

  // Cart logic for this page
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
      cartItems.innerHTML = '<div class="cart-empty"><p>Your cart is empty</p></div>';
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    let total = 0;
    cartItems.innerHTML = cart.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) return '';
      const price = product.flashSale && product.flashPrice ? product.flashPrice : product.price;
      total += price * item.qty;
      return `<div class="cart-item">
        <div class="cart-item-details">
          <h4>${product.name}</h4>
          <div>${item.qty} x ${formatPrice(price)}</div>
        </div>
      </div>`;
    }).join('');

    if (cartTotal) cartTotal.textContent = formatPrice(total);
    if (cartFooter) cartFooter.style.display = 'block';
  }

  // PC Builder Logic
  function renderPCBuilder() {
    const presetsEl = document.getElementById('builderPresets');
    const partsEl = document.getElementById('builderParts');
    const summaryEl = document.getElementById('builderSummary');
    if (!partsEl || !summaryEl) return;

    const parts = window.PC_BUILDER_PARTS;
    const presets = window.PC_BUILD_PRESETS;
    let currentBuild = getCurrentBuild();

    // Presets
    if (presetsEl) {
      presetsEl.innerHTML = Object.keys(presets).map(name =>
        `<button class="btn btn-ghost btn-sm" onclick="window.loadBuildPreset('${name}')">${name}</button>`
      ).join('');
    }

    window.loadBuildPreset = function(name) {
      const preset = presets[name];
      if (!preset) return;
      Object.keys(preset).forEach(key => {
        const select = document.getElementById('build-' + key);
        if (select) select.value = preset[key];
      });
      updateBuildSummary();
      showToast(`${name} preset loaded!`);
    };

    // Parts
    partsEl.innerHTML = Object.keys(parts).map(partKey => {
      const options = parts[partKey];
      const savedIdx = currentBuild[partKey] || 0;
      return `
        <div class="builder-part-row glass-card" style="margin-bottom:12px; padding: 16px;">
          <div class="builder-part-label" style="font-weight:700; color:var(--primary); margin-bottom:8px;">${partKey}</div>
          <div style="display:grid; grid-template-columns: 1fr auto; gap: 16px; align-items:center;">
            <select class="builder-part-select" id="build-${partKey}" onchange="window.updateBuildSummary()" style="width:100%; padding:10px; background:rgba(0,0,0,0.2); border:1px solid var(--border); color:var(--text); border-radius:4px;">
              ${options.map((opt, idx) => `<option value="${idx}" ${idx == savedIdx ? 'selected' : ''}>${opt.name} - ${opt.specs}</option>`).join('')}
            </select>
            <div class="builder-part-price" id="price-${partKey}" style="font-family:var(--font-mono); font-weight:700; min-width:100px; text-align:right;">${formatPrice(options[savedIdx].price)}</div>
          </div>
        </div>
      `;
    }).join('');

    window.updateBuildSummary = function() {
      let total = 0;
      const build = {};
      const summaryItems = [];
      Object.keys(parts).forEach(key => {
        const select = document.getElementById('build-' + key);
        const idx = select ? parseInt(select.value) : 0;
        const part = parts[key][idx];
        build[key] = idx;
        total += part.price;
        const priceEl = document.getElementById('price-' + key);
        if (priceEl) priceEl.textContent = formatPrice(part.price);
        summaryItems.push(`<div class="summary-item" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:0.85rem;">
          <span style="color:var(--text-muted);">${key}:</span>
          <span style="text-align:right;">${part.name}</span>
        </div>`);
      });
      saveCurrentBuild(build);
      if (summaryEl) summaryEl.innerHTML = summaryItems.join('');
      const totalEl = document.getElementById('builderTotal');
      if (totalEl) totalEl.textContent = formatPrice(total);
    };

    window.updateBuildSummary();
  }

  function init() {
    renderPCBuilder();
    renderCart();

    // Event Listeners
    const saveBuildBtn = document.getElementById('saveBuildBtn');
    if (saveBuildBtn) {
      saveBuildBtn.addEventListener('click', () => {
        const build = getCurrentBuild();
        const builds = JSON.parse(localStorage.getItem('pt_builds') || '[]');
        builds.push({ id: Date.now(), build, date: new Date().toISOString() });
        localStorage.setItem('pt_builds', JSON.stringify(builds));
        showToast('Configuration saved successfully!');
      });
    }

    const orderBuildBtn = document.getElementById('orderBuildBtn');
    if (orderBuildBtn) {
      orderBuildBtn.addEventListener('click', () => {
        const totalEl = document.getElementById('builderTotal');
        const total = totalEl ? totalEl.textContent : '$0';
        
        const parts = window.PC_BUILDER_PARTS;
        const build = getCurrentBuild();
        let buildDetails = "";
        Object.keys(parts).forEach(key => {
          const part = parts[key][build[key] || 0];
          buildDetails += `- ${key}: ${part.name} (${formatPrice(part.price)})\n`;
        });

        const text = `Hello Pixel Tech! 🖥️\n\nI want to order a custom PC build:\n\n${buildDetails}\n*Total Estimated: ${total}*\n\nPlease contact me for the next steps.`;
        const whatsappNumber = "213556882629";
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
        window.location.assign(whatsappUrl);
      });
    }

    const resetBuildBtn = document.getElementById('resetBuildBtn');
    if (resetBuildBtn) {
      resetBuildBtn.addEventListener('click', () => {
        localStorage.removeItem('pt_dzd_current_build');
        window.location.reload();
      });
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

    // Cart Toggle
    const cartBtn = document.getElementById('cartBtn');
    const cartClose = document.getElementById('cartClose');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartBtn) cartBtn.addEventListener('click', () => {
      document.getElementById('cartSidebar').classList.add('active');
      document.getElementById('cartOverlay').classList.add('active');
    });
    if (cartClose) cartClose.addEventListener('click', () => {
      document.getElementById('cartSidebar').classList.remove('active');
      document.getElementById('cartOverlay').classList.remove('active');
    });
    if (cartOverlay) cartOverlay.addEventListener('click', () => {
      document.getElementById('cartSidebar').classList.remove('active');
      document.getElementById('cartOverlay').classList.remove('active');
    });

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        const cart = DB.getCart();
        if (cart.length === 0) return;
        
        const products = DB.getProducts();
        let message = "Hello Pixel Tech! 🚀\n\nI'd like to place an order:\n\n";
        let total = 0;

        cart.forEach((item, index) => {
          const p = products.find(prod => prod.id === item.productId);
          if (p) {
            const price = p.flashSale && p.flashPrice ? p.flashPrice : p.price;
            total += price * item.qty;
            message += `${index + 1}. *${p.name}* (Qty: ${item.qty})\n`;
          }
        });

        message += `\n*Total: ${formatPrice(total)}*`;
        const whatsappNumber = "213556882629";
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.location.assign(whatsappUrl);
        
        setTimeout(() => {
          DB.addOrder({ items: cart, total, status: 'pending', via: 'WhatsApp' });
          DB.clearCart();
          renderCart();
          showToast('Redirecting to WhatsApp...');
        }, 500);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
