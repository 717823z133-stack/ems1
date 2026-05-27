/**
 * main.js - Core app bootstrap (no ES modules)
 */

function initTheme() {
  var saved = localStorage.getItem('ems_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
  var current = document.documentElement.getAttribute('data-theme') || 'light';
  var next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ems_theme', next);
}

function populateNavbarUser(user) {
  var nameEl = document.querySelector('.user-menu-name');
  var roleEl = document.querySelector('.user-menu-role');
  var avatarEl = document.getElementById('navbar-avatar');
  var ddNameEl = document.getElementById('dropdown-user-name');
  var ddEmailEl = document.getElementById('dropdown-user-email');
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.position || user.role;
  if (avatarEl) avatarEl.textContent = getInitials(user.name);
  if (ddNameEl) ddNameEl.textContent = user.name;
  if (ddEmailEl) ddEmailEl.textContent = user.email;
}

function initNavbar(user) {
  populateNavbarUser(user);
  var themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  var userMenu = document.querySelector('.user-menu');
  var userBtn = document.querySelector('.user-menu-btn');
  if (userMenu && userBtn) {
    userBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      userMenu.classList.toggle('open');
    });
    document.addEventListener('click', function() { userMenu.classList.remove('open'); });
  }

  var logoutBtn = document.querySelector('[data-action="logout"]');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  var mobileToggle = document.querySelector('.navbar-toggle');
  if (mobileToggle) mobileToggle.addEventListener('click', toggleSidebar);

  var notifWrapper = document.querySelector('.notif-wrapper');
  var notifBtn = document.querySelector('.notif-btn');
  if (notifWrapper && notifBtn) {
    notifBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      notifWrapper.classList.toggle('open');
    });
    document.addEventListener('click', function() { if (notifWrapper) notifWrapper.classList.remove('open'); });
  }
}

function highlightActiveSidebarItem() {
  var currentPath = window.location.pathname;
  document.querySelectorAll('.sidebar-item, .sidebar-subitem').forEach(function(el) {
    var href = el.getAttribute('href') || el.dataset.href;
    if (href && currentPath.endsWith(href.split('/').pop())) {
      el.classList.add('active');
      var submenu = el.closest('.sidebar-submenu');
      if (submenu) {
        submenu.classList.add('open');
        var parent = submenu.previousElementSibling;
        if (parent) parent.classList.add('open');
      }
    }
  });
}

function populateSidebarUser(user) {
  var nameEl = document.querySelector('.sidebar-user-name');
  var roleEl = document.querySelector('.sidebar-user-role');
  var initEl = document.querySelector('.sidebar-user .avatar');
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.position || user.role;
  if (initEl) initEl.textContent = getInitials(user.name);
}

function toggleSidebar() {
  var sidebar = document.querySelector('.sidebar');
  var overlay = document.querySelector('.sidebar-overlay');
  if (!sidebar) return;
  sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('active');
}

function initSidebar(user) {
  populateSidebarUser(user);
  highlightActiveSidebarItem();

  var overlay = document.querySelector('.sidebar-overlay');
  if (overlay) overlay.addEventListener('click', toggleSidebar);

  var logoutEl = document.querySelector('.sidebar-footer-item[data-action="logout"]');
  if (logoutEl) logoutEl.addEventListener('click', logout);

  document.querySelectorAll('.sidebar-item[data-submenu]').forEach(function(item) {
    item.addEventListener('click', function() {
      var targetId = item.dataset.submenu;
      var submenu = document.getElementById(targetId);
      if (!submenu) return;
      item.classList.toggle('open');
      submenu.classList.toggle('open');
    });
  });
}

function initApp(requiredRole) {
  initTheme();
  var user = getCurrentUser();
  if (!user) {
    var path = window.location.pathname;
    var depth = (path.match(/\//g) || []).length - 1;
    var prefix = depth > 0 ? '../'.repeat(depth) : './';
    window.location.href = prefix + 'login.html';
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    var map = { admin: 'admin/dashboard.html', manager: 'manager/dashboard.html', employee: 'employee/dashboard.html' };
    var path = window.location.pathname;
    var depth = (path.match(/\//g) || []).length - 1;
    var prefix = depth > 0 ? '../'.repeat(depth) : './';
    window.location.href = prefix + (map[user.role] || 'login.html');
    return null;
  }
  initNavbar(user);
  initSidebar(user);
  return user;
}
