/**
 * utils.js - Utility functions (no ES modules)
 */

function formatDate(dateStr, opts) {
  opts = opts || { year: 'numeric', month: 'short', day: 'numeric' };
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', opts);
}

function formatCurrency(amount, currency) {
  currency = currency || 'USD';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency, maximumFractionDigits: 0 }).format(amount);
}

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(function(n) { return n[0]; }).join('').toUpperCase().slice(0, 2);
}

function getAvatarColor(seed) {
  var colors = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#be123c', '#065f46'];
  var hash = 0;
  for (var i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function sanitize(str) {
  var el = document.createElement('div');
  el.textContent = String(str != null ? str : '');
  return el.innerHTML;
}

function titleCase(str) {
  return str.replace(/\b\w/g, function(c) { return c.toUpperCase(); });
}

function daysBetween(start, end) {
  var ms = new Date(end) - new Date(start);
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function timeAgo(dateStr) {
  var diff = Date.now() - new Date(dateStr).getTime();
  var minute = 60 * 1000;
  var hour = 60 * minute;
  var day = 24 * hour;
  var week = 7 * day;
  if (diff < minute) return 'just now';
  if (diff < hour) return Math.floor(diff / minute) + 'm ago';
  if (diff < day) return Math.floor(diff / hour) + 'h ago';
  if (diff < week) return Math.floor(diff / day) + 'd ago';
  return formatDate(dateStr);
}

function showToast(message, type, duration) {
  type = type || 'info';
  duration = duration || 3500;
  var container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  var icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
  var toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.innerHTML = '<span class="toast-icon">' + icons[type] + '</span><span class="toast-text">' + sanitize(message) + '</span>';
  container.appendChild(toast);
  setTimeout(function() {
    toast.classList.add('removing');
    toast.addEventListener('animationend', function() { toast.remove(); }, { once: true });
  }, duration);
}

function openModal(modalId) {
  var overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    setTimeout(function() {
      var focusable = overlay.querySelector('input, button, select, textarea');
      if (focusable) focusable.focus();
    }, 50);
  }
}

function closeModal(modalId) {
  var overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function getStorage(key, defaultValue) {
  defaultValue = defaultValue || null;
  try {
    var val = localStorage.getItem(key);
    return val !== null ? JSON.parse(val) : defaultValue;
  } catch (e) { return defaultValue; }
}

function setStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

function filterBySearch(arr, term, fields) {
  var q = term.trim().toLowerCase();
  if (!q) return arr;
  return arr.filter(function(item) {
    return fields.some(function(f) {
      return String(item[f] != null ? item[f] : '').toLowerCase().includes(q);
    });
  });
}

function sortBy(arr, field, direction) {
  direction = direction || 'asc';
  return arr.slice().sort(function(a, b) {
    var va = a[field] != null ? a[field] : '';
    var vb = b[field] != null ? b[field] : '';
    var cmp = va < vb ? -1 : va > vb ? 1 : 0;
    return direction === 'asc' ? cmp : -cmp;
  });
}

function statusBadge(status) {
  var map = {
    active: ['badge-green', 'Active'],
    inactive: ['badge-neutral', 'Inactive'],
    present: ['badge-green', 'Present'],
    absent: ['badge-red', 'Absent'],
    late: ['badge-amber', 'Late'],
    approved: ['badge-green', 'Approved'],
    pending: ['badge-amber', 'Pending'],
    rejected: ['badge-red', 'Rejected'],
    'in-progress': ['badge-blue', 'In Progress'],
    completed: ['badge-green', 'Completed'],
    high: ['badge-red', 'High'],
    medium: ['badge-amber', 'Medium'],
    low: ['badge-green', 'Low']
  };
  var pair = map[status] || ['badge-neutral', titleCase(status)];
  return '<span class="badge ' + pair[0] + '">' + pair[1] + '</span>';
}

function paginate(arr, page, size) {
  size = size || 10;
  var total = arr.length;
  var pages = Math.ceil(total / size);
  var start = (page - 1) * size;
  var items = arr.slice(start, start + size);
  return { items: items, total: total, pages: pages, page: page, size: size };
}

function renderPagination(container, data, onPageChange) {
  var total = data.total, pages = data.pages, page = data.page;
  if (pages <= 1) { container.innerHTML = ''; return; }
  var start = (page - 1) * 10 + 1;
  var end = Math.min(page * 10, total);
  var btns = '';
  for (var i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || (i >= page - 1 && i <= page + 1)) {
      btns += '<button class="btn btn-sm ' + (i === page ? 'btn-primary' : 'btn-secondary') + '" data-page="' + i + '">' + i + '</button>';
    } else if (i === page - 2 || i === page + 2) {
      btns += '<span style="padding:0 4px;color:var(--text-muted)">…</span>';
    }
  }
  container.innerHTML = '<div class="flex items-center gap-2" style="flex-wrap:wrap;"><span class="text-sm text-secondary">Showing ' + start + '–' + end + ' of ' + total + '</span><div class="flex gap-2 items-center" style="margin-left:auto;"><button class="btn btn-sm btn-secondary" data-page="' + (page - 1) + '" ' + (page === 1 ? 'disabled' : '') + '>‹ Prev</button>' + btns + '<button class="btn btn-sm btn-secondary" data-page="' + (page + 1) + '" ' + (page === pages ? 'disabled' : '') + '>Next ›</button></div></div>';
  container.querySelectorAll('[data-page]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var p = parseInt(btn.dataset.page);
      if (p >= 1 && p <= pages) onPageChange(p);
    });
  });
}
