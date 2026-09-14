// ==========================================
// Pixel Tech - Admin Login Logic
// ==========================================

(function() {
  'use strict';

  function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type || 'info'}`;
    const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
    toast.innerHTML = `<i class="fas fa-${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function init() {
    // If already logged in, redirect
    if (DB.isAdminLoggedIn()) {
      window.location.href = 'admindashboard.html';
      return;
    }

    // Particles disabled for clean premium white/blue theme

    const form = document.getElementById('adminLoginForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('adminUsername').value.trim();
        const password = document.getElementById('adminPassword').value;

        if (!username || !password) {
          showToast('Please enter both username and password', 'error');
          return;
        }

        if (DB.loginAdmin(username, password)) {
          showToast('Login successful!', 'success');
          setTimeout(() => {
            window.location.href = 'admindashboard.html';
          }, 500);
        } else {
          showToast('Invalid username or password', 'error');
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
