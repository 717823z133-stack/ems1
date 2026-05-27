/**
 * components.js - Reusable navbar and sidebar components (no ES modules)
 */

function renderNavbar(pageTitle, pageSection) {
  pageTitle = pageTitle || 'Dashboard';
  pageSection = pageSection || '';
  var nav = document.getElementById('navbar');
  if (!nav) return;

  nav.innerHTML = '\
    <div class="navbar-left">\
      <button class="navbar-toggle" aria-label="Toggle sidebar">☰</button>\
      <nav class="breadcrumb" aria-label="Breadcrumb">\
        ' + (pageSection ? '<span class="breadcrumb-item">' + pageSection + '</span><span class="breadcrumb-sep">›</span>' : '') + '\
        <span class="breadcrumb-item active">' + pageTitle + '</span>\
      </nav>\
    </div>\
    <div class="navbar-right">\
      <div class="navbar-search" role="search">\
        <span class="navbar-search-icon">🔍</span>\
        <input type="search" placeholder="Search…" aria-label="Search" />\
      </div>\
      <div class="notif-wrapper" style="position:relative">\
        <button class="navbar-icon-btn notif-btn" aria-label="Notifications">🔔<span class="notif-badge"></span></button>\
        <div class="notif-dropdown">\
          <div class="notif-header"><h4>Notifications</h4><button class="btn btn-sm btn-secondary">Mark all read</button></div>\
          <div class="notif-list">\
            <div class="notif-item unread"><div class="notif-item-icon">📋</div><div class="notif-item-text"><p>New leave request from Carol Davis</p><span>2 hours ago</span></div></div>\
            <div class="notif-item unread"><div class="notif-item-icon">✓</div><div class="notif-item-text"><p>Task "Landing page mockups" completed</p><span>4 hours ago</span></div></div>\
            <div class="notif-item"><div class="notif-item-icon">👤</div><div class="notif-item-text"><p>New employee added: Eva Martinez</p><span>Yesterday</span></div></div>\
          </div>\
        </div>\
      </div>\
      <button class="theme-toggle" aria-label="Toggle theme"><span class="sun-icon">☀</span><span class="moon-icon">🌙</span></button>\
      <div class="user-menu">\
        <button class="user-menu-btn" aria-haspopup="true">\
          <div class="avatar avatar-sm" id="navbar-avatar">JW</div>\
          <div class="user-menu-info"><div class="user-menu-name" id="navbar-user-name">Loading…</div><div class="user-menu-role" id="navbar-user-role"></div></div>\
          <span class="user-menu-chevron">▾</span>\
        </button>\
        <div class="user-dropdown">\
          <div class="user-dropdown-header"><div class="name" id="dropdown-user-name">—</div><div class="email" id="dropdown-user-email">—</div></div>\
          <button class="user-dropdown-item" onclick="goToProfile()">👤 My Profile</button>\
          <button class="user-dropdown-item">⚙ Settings</button>\
          <div class="user-dropdown-divider"></div>\
          <button class="user-dropdown-item danger" data-action="logout">⬡ Sign Out</button>\
        </div>\
      </div>\
    </div>';
}

function goToProfile() {
  var user = getCurrentUser();
  var path = window.location.pathname;
  var depth = (path.match(/\//g) || []).length - 1;
  var prefix = depth > 0 ? '../'.repeat(depth) : './';
  window.location.href = prefix + 'employee/profile.html';
}

function renderSidebar(role, basePath) {
  basePath = basePath || '/';
  var sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  var sections = getSidebarItems(role, basePath);
  var navHtml = '';
  for (var i = 0; i < sections.length; i++) {
    var section = sections[i];
    var itemsHtml = '';
    for (var j = 0; j < section.items.length; j++) {
      var item = section.items[j];
      itemsHtml += '<a class="sidebar-item" href="' + item.href + '"><span class="sidebar-item-icon">' + item.icon + '</span><span class="sidebar-item-text">' + item.label + '</span></a>';
    }
    navHtml += '<div class="sidebar-section"><div class="sidebar-section-label">' + section.section + '</div>' + itemsHtml + '</div>';
  }

  sidebar.innerHTML = '\
    <div class="sidebar-logo">\
      <div class="sidebar-logo-icon">E</div>\
      <div class="sidebar-logo-text"><span class="title">CorpEMS</span><span class="subtitle">Management System</span></div>\
    </div>\
    <div class="sidebar-user">\
      <div class="avatar avatar-md" id="sidebar-avatar">JW</div>\
      <div class="sidebar-user-info"><div class="sidebar-user-name">Loading…</div><div class="sidebar-user-role">—</div></div>\
    </div>\
    <nav class="sidebar-nav" aria-label="Main navigation">' + navHtml + '</nav>\
    <div class="sidebar-footer"><button class="sidebar-footer-item danger" data-action="logout"><span>⬡</span> Sign Out</button></div>';

  if (!document.querySelector('.sidebar-overlay')) {
    var overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }
}

function getSidebarItems(role, basePath) {
  var base = basePath;
  if (role === 'admin') {
    return [
      { section: 'Main', items: [
        { icon: '⬛', label: 'Dashboard', href: base + 'admin/dashboard.html' },
        { icon: '👥', label: 'Employees', href: base + 'admin/employees.html' },
        { icon: '📅', label: 'Attendance', href: base + 'admin/attendance.html' },
        { icon: '📋', label: 'Leaves', href: base + 'admin/leaves.html' },
        { icon: '📊', label: 'Reports', href: base + 'admin/reports.html' }
      ]},
      { section: 'Settings', items: [
        { icon: '⚙', label: 'Settings', href: base + 'admin/settings.html' }
      ]}
    ];
  }
  if (role === 'manager') {
    return [
      { section: 'Main', items: [
        { icon: '⬛', label: 'Dashboard', href: base + 'manager/dashboard.html' },
        { icon: '👥', label: 'My Team', href: base + 'manager/team.html' },
        { icon: '✓', label: 'Tasks', href: base + 'manager/tasks.html' },
        { icon: '📋', label: 'Approvals', href: base + 'manager/approvals.html' },
        { icon: '📊', label: 'Reports', href: base + 'manager/reports.html' }
      ]}
    ];
  }
  return [
    { section: 'Main', items: [
      { icon: '⬛', label: 'Dashboard', href: base + 'employee/dashboard.html' },
      { icon: '👤', label: 'My Profile', href: base + 'employee/profile.html' },
      { icon: '📅', label: 'Attendance', href: base + 'employee/attendance.html' },
      { icon: '📋', label: 'My Leaves', href: base + 'employee/leaves.html' },
      { icon: '💰', label: 'Salary', href: base + 'employee/salary.html' },
      { icon: '✓', label: 'My Tasks', href: base + 'employee/tasks.html' }
    ]}
  ];
}
