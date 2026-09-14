// ==========================================
// Pixel Tech - Admin Dashboard Logic
// CRUD, Charts, Stats, Management
// ==========================================

(function() {
  'use strict';

  // Auth check
  if (!DB.isAdminLoggedIn()) {
    window.location.href = 'adminlogin.html';
    return;
  }

  function formatPrice(price) {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' DA';
  }

  function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type || 'success'}`;
    const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
    toast.innerHTML = `<i class="fas fa-${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ============================
  // Navigation
  // ============================

  function initNavigation() {
    const navLinks = document.querySelectorAll('.admin-nav a[data-section]');
    const sections = {
      dashboard: 'productsSection',
      products: 'productsSection',
      orders: 'ordersSection',
      flashsales: 'flashSalesSection',
      categories: 'categoriesSection'
    };

    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.dataset.section;

        // Update active nav
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Show/hide sections
        const allSections = ['dashboardSection', 'productsSection', 'ordersSection', 'flashSalesSection', 'categoriesSection'];
        allSections.forEach(id => {
          const el = document.getElementById(id);
          if (el) el.style.display = 'none';
        });

        if (section === 'dashboard') {
          document.getElementById('dashboardSection').style.display = 'block';
          renderStats();
          initCharts();
        } else {
          const targetId = sections[section];
          if (targetId) {
            const target = document.getElementById(targetId);
            if (target) target.style.display = 'block';
          }
        }

        // Update header title
        const headerTitle = document.querySelector('.admin-header h1');
        if (headerTitle) headerTitle.textContent = section.charAt(0).toUpperCase() + section.slice(1) + ' Overview';

        // Render section content
        if (section === 'orders') renderOrders();
        if (section === 'flashsales') renderFlashSales();
        if (section === 'categories') renderCategories();
        if (section === 'products') renderProductsTable();
      });
    });

    // Logout
    const logoutBtn = document.getElementById('adminLogout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        DB.logoutAdmin();
        window.location.href = 'adminlogin.html';
      });
    }

    // Date
    const dateEl = document.getElementById('adminDate');
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
  }

  // ============================
  // Stats
  // ============================

  function renderStats() {
    const stats = DB.getStats();
    const grid = document.getElementById('adminStats');
    if (!grid) return;

    grid.innerHTML = [
      { icon: 'fa-box', value: stats.totalProducts, label: 'Total Products', color: '#74fefe' },
      { icon: 'fa-shopping-bag', value: stats.totalOrders, label: 'Total Orders', color: '#00d2d3' },
      { icon: 'fa-coins', value: formatPrice(stats.totalRevenue), label: 'Revenue', color: '#2ed573' },
      { icon: 'fa-shopping-cart', value: stats.cartItems, label: 'Cart Items', color: '#ffa502' },
      { icon: 'fa-bolt', value: stats.flashSales, label: 'Flash Sales', color: '#00f5d4' }
    ].map(s => `
      <div class="admin-stat-card">
        <div class="admin-stat-icon" style="background:${s.color}15;color:${s.color};">
          <i class="fas ${s.icon}"></i>
        </div>
        <div class="admin-stat-value">${s.value}</div>
        <div class="admin-stat-label">${s.label}</div>
      </div>
    `).join('');
  }

  // ============================
  // Products Table
  // ============================

  function renderProductsTable(search = '') {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    let products = DB.getProducts();

    // Enable/disable Delete All button
    const deleteAllBtn = document.getElementById('deleteAllProductsBtn');
    if (deleteAllBtn) {
      deleteAllBtn.disabled = products.length === 0;
    }

    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    }

    tbody.innerHTML = products.map(p => {
      const price = p.flashSale && p.flashPrice ? p.flashPrice : p.price;
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:12px;">
              <img src="${p.image}" alt="${p.name}" style="width:40px;height:40px;object-fit:cover;border-radius:6px;background:rgba(255,255,255,0.05);">
              <div>
                <div style="font-weight:600;font-size:0.9rem;">${p.name}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">${p.brand}</div>
              </div>
            </div>
          </td>
          <td><span style="font-size:0.8rem;padding:4px 8px;background:rgba(255,255,255,0.05);border-radius:4px;">${p.category}</span></td>
          <td style="font-family:var(--font-mono);color:var(--primary);font-weight:600;">${formatPrice(price)}</td>
          <td class="actions">
            <button class="btn-edit" onclick="window.editProduct(${p.id})"><i class="fas fa-edit"></i></button>
            <button class="btn-delete" onclick="window.deleteProduct(${p.id})"><i class="fas fa-trash"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // ============================
  // Product CRUD
  // ============================

  let editingProductId = null;
  let uploadedImages = [];

  function renderImagePreviews() {
    const grid = document.getElementById('imagePreviewGrid');
    if (!grid) return;
    grid.innerHTML = uploadedImages.map((img, idx) => `
      <div class="image-preview-item">
        <img src="${img}" alt="Preview">
        <button type="button" class="remove-img-btn" onclick="window.removeUploadedImage(${idx})">
          <i class="fas fa-times"></i>
        </button>
        ${idx === 0 ? '<span class="main-badge">Main</span>' : ''}
      </div>
    `).join('');
  }

  window.removeUploadedImage = function(index) {
    uploadedImages.splice(index, 1);
    renderImagePreviews();
  };

  // ============================
  // Specifications Builder
  // ============================

  window.addSpecRow = function(key = '', val = '') {
    const container = document.getElementById('specsBuilderContainer');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'spec-row';
    row.style.cssText = 'display:grid; grid-template-columns:1fr 1fr auto; gap:10px; align-items:center;';
    row.innerHTML = `
      <input type="text" class="spec-key" placeholder="Name (e.g. Processor)" value="${key.replace(/"/g, '&quot;')}" style="padding:10px 14px; font-size:0.85rem; background:rgba(255,255,255,0.04); border:1px solid var(--border); border-radius:var(--radius); color:var(--text); outline:none; transition:border-color 0.2s;">
      <input type="text" class="spec-value" placeholder="Value (e.g. Intel Core i7)" value="${val.replace(/"/g, '&quot;')}" style="padding:10px 14px; font-size:0.85rem; background:rgba(255,255,255,0.04); border:1px solid var(--border); border-radius:var(--radius); color:var(--text); outline:none; transition:border-color 0.2s;">
      <button type="button" style="padding:10px 12px; height:40px; width:40px; display:flex; align-items:center; justify-content:center; background:rgba(255,71,87,0.12); color:#ff4757; border:1px solid rgba(255,71,87,0.25); border-radius:var(--radius); cursor:pointer; transition:all 0.2s;" onclick="this.parentElement.remove()" title="Remove this spec">
        <i class="fas fa-trash-alt"></i>
      </button>
    `;
    container.appendChild(row);
    // Focus the new key input
    row.querySelector('.spec-key').focus();
  };

  function loadSpecsIntoBuilder(specs) {
    const container = document.getElementById('specsBuilderContainer');
    if (!container) return;
    container.innerHTML = '';
    if (specs && Object.keys(specs).length > 0) {
      Object.entries(specs).forEach(([key, val]) => {
        window.addSpecRow(key, val);
      });
    } else {
      // Start with one empty row for convenience
      window.addSpecRow('', '');
    }
  }

  function parseSpecsFromBuilder() {
    const specs = {};
    const rows = document.querySelectorAll('#specsBuilderContainer .spec-row');
    rows.forEach(row => {
      const keyInput = row.querySelector('.spec-key');
      const valInput = row.querySelector('.spec-value');
      if (keyInput && valInput) {
        const key = keyInput.value.trim();
        const val = valInput.value.trim();
        if (key && val) {
          specs[key] = val;
        }
      }
    });
    return specs;
  }

  window.editProduct = function(id) {
    const product = DB.getProduct(id);
    if (!product) return;
    editingProductId = id;

    document.getElementById('modalTitle').textContent = 'Edit Product';
    document.getElementById('productId').value = product.id;
    document.getElementById('pName').value = product.name;
    document.getElementById('pCategory').value = product.category;
    document.getElementById('pBrand').value = product.brand;
    document.getElementById('pPrice').value = product.price;
    document.getElementById('pDescription').value = product.description || '';
    document.getElementById('pFeatured').checked = product.featured;
    document.getElementById('pFlashSale').checked = product.flashSale;

    // Load specs into the interactive builder
    loadSpecsIntoBuilder(product.specs);

    // Load existing images
    uploadedImages = product.images && product.images.length > 0 ? [...product.images] : (product.image ? [product.image] : []);
    renderImagePreviews();

    document.getElementById('productModal').classList.add('active');
  };

  window.deleteProduct = function(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    DB.deleteProduct(id);
    renderProductsTable();
    renderStats();
    showToast('Product deleted');
  };

  function initProductModal() {
    const modal = document.getElementById('productModal');
    const addBtn = document.getElementById('addProductBtn');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('modalCancel');
    const saveBtn = document.getElementById('modalSave');

    // Multi-image upload handlers
    const fileInput = document.getElementById('pImageFiles');
    const uploadZone = document.getElementById('imageUploadZone');

    if (fileInput && uploadZone) {
      // Prevent default behaviors for drag & drop
      ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadZone.addEventListener(eventName, (e) => {
          e.preventDefault();
          e.stopPropagation();
        }, false);
      });

      // Highlight drag area
      ['dragenter', 'dragover'].forEach(eventName => {
        uploadZone.addEventListener(eventName, () => uploadZone.classList.add('drag-active'), false);
      });
      ['dragleave', 'drop'].forEach(eventName => {
        uploadZone.addEventListener(eventName, () => uploadZone.classList.remove('drag-active'), false);
      });

      // Handle drop files
      uploadZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
      });

      // Handle file input changes
      fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
      });

      function handleFiles(files) {
        Array.from(files).forEach(file => {
          if (!file.type.startsWith('image/')) return;
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onloadend = () => {
            uploadedImages.push(reader.result);
            renderImagePreviews();
          };
        });
      }
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        editingProductId = null;
        document.getElementById('modalTitle').textContent = 'Add Product';
        document.getElementById('productForm').reset();
        document.getElementById('productId').value = '';
        
        // Reset specifications builder with one empty row
        loadSpecsIntoBuilder(null);

        // Reset uploaded images
        uploadedImages = [];
        renderImagePreviews();

        modal.classList.add('active');
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const name = document.getElementById('pName').value.trim();
        const category = document.getElementById('pCategory').value;
        const brand = document.getElementById('pBrand').value.trim();
        const price = parseFloat(document.getElementById('pPrice').value);
        const description = document.getElementById('pDescription').value.trim();
        const featured = document.getElementById('pFeatured').checked;
        const flashSale = document.getElementById('pFlashSale').checked;

        if (!name || !brand || !price || !category) {
          showToast('Please fill in all required fields', 'error');
          return;
        }

        if (uploadedImages.length === 0) {
          showToast('Please upload at least one image', 'error');
          return;
        }

        // Parse specifications from builder rows
        const specs = parseSpecsFromBuilder();

        const productData = {
          name, 
          category, 
          brand, 
          price, 
          image: uploadedImages[0], // Main image
          images: uploadedImages,    // All gallery images
          description, 
          specs,                     // Saved specifications object
          featured, 
          flashSale
        };

        if (editingProductId) {
          DB.updateProduct(editingProductId, productData);
          showToast('Product updated!');
        } else {
          DB.addProduct(productData);
          showToast('Product added!');
        }

        modal.classList.remove('active');
        renderProductsTable();
        renderStats();
      });
    }

    // Search
    const searchInput = document.getElementById('adminSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        renderProductsTable(searchInput.value.trim());
      });
    }

    // Delete All Products
    const deleteAllBtn = document.getElementById('deleteAllProductsBtn');
    if (deleteAllBtn) {
      deleteAllBtn.addEventListener('click', () => {
        if (confirm('WARNING: Are you sure you want to delete ALL products from the database? This action cannot be undone!')) {
          DB.deleteAllProducts();
          renderProductsTable();
          renderStats();
          showToast('All products deleted', 'error');
        }
      });
    }
  }

  // ============================
  // Orders
  // ============================

  function renderOrders() {
    const container = document.getElementById('ordersContainer');
    if (!container) return;

    const orders = DB.getOrders();
    if (orders.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:48px;color:var(--text-muted);"><i class="fas fa-shopping-bag" style="font-size:3rem;margin-bottom:16px;display:block;opacity:0.5;"></i><p>No orders yet</p></div>';
      return;
    }

    const products = DB.getProducts();
    container.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${orders.slice().reverse().map(o => {
              const itemCount = o.items ? o.items.reduce((s, i) => s + i.qty, 0) : 0;
              return `
                <tr>
                  <td style="font-family:var(--font-mono);font-size:0.8rem;">#${o.id}</td>
                  <td>${new Date(o.date).toLocaleDateString()}</td>
                  <td>${itemCount} item${itemCount !== 1 ? 's' : ''}</td>
                  <td style="font-family:var(--font-mono);color:var(--primary);">${formatPrice(o.total || 0)}</td>
                  <td><span class="badge ${o.status === 'completed' ? 'badge-stock' : o.status === 'pending' ? 'badge-low' : 'badge-flash'}" style="font-size:0.7rem;">${o.status || 'pending'}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // ============================
  // Flash Sales
  // ============================

  function renderFlashSales() {
    const container = document.getElementById('flashSalesContainer');
    if (!container) return;

    const products = DB.getFlashSaleProducts();
    if (products.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:48px;color:var(--text-muted);"><i class="fas fa-bolt" style="font-size:3rem;margin-bottom:16px;display:block;opacity:0.5;"></i><p>No active flash sales</p></div>';
      return;
    }

    container.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Regular Price</th>
              <th>Flash Price</th>
              <th>Discount</th>
              <th>Ends</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => {
              const discount = Math.round((1 - p.flashPrice / p.price) * 100);
              return `
                <tr>
                  <td style="display:flex;align-items:center;gap:12px;">
                    <img src="${p.image}" alt="${p.name}" style="width:40px;height:40px;object-fit:cover;border-radius:6px;">
                    <span style="font-weight:600;">${p.name}</span>
                  </td>
                  <td style="text-decoration:line-through;color:var(--text-dim);">${formatPrice(p.price)}</td>
                  <td style="font-family:var(--font-mono);color:var(--primary);font-weight:600;">${formatPrice(p.flashPrice)}</td>
                  <td><span class="badge badge-flash" style="font-size:0.7rem;">-${discount}%</span></td>
                  <td style="font-family:var(--font-mono);font-size:0.8rem;">${p.flashEnds ? new Date(p.flashEnds).toLocaleDateString() : 'N/A'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // ============================
  // Categories
  // ============================

  function renderCategories() {
    const container = document.getElementById('categoriesContainer');
    if (!container) return;

    const categories = DB.getCategories();
    const products = DB.getProducts();

    container.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Products</th>
              <th>Total Value</th>
              <th>Avg Price</th>
            </tr>
          </thead>
          <tbody>
            ${categories.map(c => {
              const catProducts = products.filter(p => p.category === c.name);
              const totalValue = catProducts.reduce((s, p) => s + p.price, 0);
              const avgPrice = catProducts.length > 0 ? totalValue / catProducts.length : 0;
              return `
                <tr>
                  <td style="display:flex;align-items:center;gap:12px;font-weight:600;">
                    <i class="${c.icon}" style="color:var(--primary);width:20px;text-align:center;"></i>
                    ${c.name}
                  </td>
                  <td>${catProducts.length}</td>
                  <td style="font-family:var(--font-mono);">${formatPrice(totalValue)}</td>
                  <td style="font-family:var(--font-mono);">${formatPrice(avgPrice)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // ============================
  // Charts
  // ============================

  let categoryChart = null;

  function initCharts() {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;

    if (categoryChart) categoryChart.destroy();

    const products = DB.getProducts();
    const categories = DB.getCategories();
    
    const data = categories.map(c => {
      return products.filter(p => p.category === c.name).length;
    });

    categoryChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: categories.map(c => c.name),
        datasets: [{
          data: data,
          backgroundColor: [
            '#00D9FF', '#4DFFDF', '#FFB300', '#FF4757', '#2ED573', 
            '#A29BFE', '#FAB1A0', '#55E6C1', '#FD79A8', '#74B9FF'
          ],
          borderWidth: 0,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: '#a0a0a0',
              font: { size: 10 },
              usePointStyle: true,
              padding: 15
            }
          }
        },
        cutout: '70%'
      }
    });
  }

  // ============================
  // Init
  // ============================

  function init() {
    initNavigation();
    renderStats();
    renderProductsTable();
    initProductModal();
    initCharts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
