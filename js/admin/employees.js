/**
 * admin/employees.js - Employee Management (no ES modules)
 */

(function() {
  var user = initApp('admin');
  if (!user) return;

  renderSidebar(user.role, '../');
  renderNavbar('Employees', 'Admin');

  var filtered = [];
  var currentPage = 1;
  var currentSort = { field: 'name', dir: 'asc' };
  var currentView = 'table';
  var editingId = null;

  function applyFilters() {
    var search = document.getElementById('search-input') ? document.getElementById('search-input').value : '';
    var dept = document.getElementById('filter-dept') ? document.getElementById('filter-dept').value : '';
    var role = document.getElementById('filter-role') ? document.getElementById('filter-role').value : '';
    var status = document.getElementById('filter-status') ? document.getElementById('filter-status').value : '';

    filtered = EMPLOYEES.filter(function(e) {
      if (dept && e.department !== dept) return false;
      if (role && e.role !== role) return false;
      if (status && e.status !== status) return false;
      return true;
    });

    if (search) {
      var q = search.toLowerCase();
      filtered = filtered.filter(function(e) {
        return e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.department.toLowerCase().includes(q) || e.position.toLowerCase().includes(q);
      });
    }

    filtered = sortBy(filtered, currentSort.field, currentSort.dir);
    currentPage = 1;
    render();
  }

  function render() {
    var data = paginate(filtered, currentPage, 10);
    if (currentView === 'table') renderTable(data.items);
    else renderCards(data.items);
    var paginationEl = document.getElementById('pagination');
    if (paginationEl) renderPagination(paginationEl, { total: data.total, pages: data.pages, page: data.page }, function(p) { currentPage = p; render(); });
    var countEl = document.getElementById('employee-count');
    if (countEl) countEl.textContent = data.total + ' employee' + (data.total !== 1 ? 's' : '');
  }

  function renderTable(employees) {
    var tbody = document.getElementById('employees-tbody');
    if (!tbody) return;
    if (!employees.length) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state"><div class="empty-state-icon">👥</div><h3>No employees found</h3><p>Try adjusting your search or filters.</p></div></td></tr>';
      return;
    }
    tbody.innerHTML = employees.map(function(e) {
      var initials = getInitials(e.name);
      var color = getAvatarColor(e.name);
      return '<tr><td><div class="employee-cell"><div class="avatar avatar-md" style="background:' + color + '22;color:' + color + '">' + initials + '</div><div class="employee-cell-info"><div class="employee-cell-name">' + sanitize(e.name) + '</div><div class="employee-cell-id">' + e.id + '</div></div></div></td><td>' + sanitize(e.email) + '</td><td>' + sanitize(e.department) + '</td><td>' + sanitize(e.position) + '</td><td>' + formatDate(e.joinDate) + '</td><td>' + statusBadge(e.status) + '</td><td><div class="action-group"><button class="btn btn-sm btn-secondary" onclick="viewEmployee(\x27' + e.id + '\x27)">View</button><button class="btn btn-sm btn-outline-primary" onclick="editEmployee(\x27' + e.id + '\x27)">Edit</button></div></td></tr>';
    }).join('');
  }

  function renderCards(employees) {
    var grid = document.getElementById('employees-grid');
    if (!grid) return;
    if (!employees.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-icon">👥</div><h3>No employees found</h3><p>Try adjusting your filters.</p></div>';
      return;
    }
    grid.innerHTML = employees.map(function(e) {
      var initials = getInitials(e.name);
      var color = getAvatarColor(e.name);
      return '<div class="employee-card"><div class="avatar avatar-lg" style="background:' + color + '22;color:' + color + ';margin:0 auto var(--space-4)">' + initials + '</div><div class="employee-card-name">' + sanitize(e.name) + '</div><div class="employee-card-pos">' + sanitize(e.position) + '</div><div class="employee-card-dept">' + sanitize(e.department) + '</div><div class="employee-card-meta"><div class="employee-card-meta-item"><div class="employee-card-meta-value">' + formatDate(e.joinDate, { year: 'numeric' }) + '</div><div class="employee-card-meta-label">Joined</div></div><div class="employee-card-meta-item"><div class="employee-card-meta-value">' + statusBadge(e.status) + '</div><div class="employee-card-meta-label">Status</div></div></div><div class="employee-card-actions"><button class="btn btn-sm btn-secondary" onclick="viewEmployee(\x27' + e.id + '\x27)">View</button><button class="btn btn-sm btn-outline-primary" onclick="editEmployee(\x27' + e.id + '\x27)">Edit</button></div></div>';
    }).join('');
  }

  window.viewEmployee = function(id) {
    var e = EMPLOYEES.find(function(emp) { return emp.id === id; });
    if (!e) return;
    var color = getAvatarColor(e.name);
    document.getElementById('view-avatar').style.background = color + '22';
    document.getElementById('view-avatar').style.color = color;
    document.getElementById('view-avatar').textContent = getInitials(e.name);
    document.getElementById('view-name').textContent = e.name;
    document.getElementById('view-pos').textContent = e.position;
    document.getElementById('view-dept').textContent = e.department;
    document.getElementById('view-id').textContent = e.id;
    document.getElementById('view-email').textContent = e.email;
    document.getElementById('view-phone').textContent = e.phone || '—';
    document.getElementById('view-joined').textContent = formatDate(e.joinDate);
    document.getElementById('view-salary').textContent = formatCurrency(e.salary);
    document.getElementById('view-role').innerHTML = statusBadge(e.role);
    document.getElementById('view-status').innerHTML = statusBadge(e.status);
    document.getElementById('view-address').textContent = e.address || '—';
    openModal('view-modal');
  };

  window.editEmployee = function(id) {
    var e = EMPLOYEES.find(function(emp) { return emp.id === id; });
    if (!e) return;
    editingId = id;
    document.getElementById('edit-name').value = e.name;
    document.getElementById('edit-email').value = e.email;
    document.getElementById('edit-phone').value = e.phone || '';
    document.getElementById('edit-department').value = e.department;
    document.getElementById('edit-position').value = e.position;
    document.getElementById('edit-salary').value = e.salary;
    document.getElementById('edit-status').value = e.status;
    openModal('edit-modal');
  };

  function saveEmployee() {
    var e = EMPLOYEES.find(function(emp) { return emp.id === editingId; });
    if (!e) return;
    e.name = document.getElementById('edit-name').value.trim();
    e.email = document.getElementById('edit-email').value.trim();
    e.phone = document.getElementById('edit-phone').value.trim();
    e.department = document.getElementById('edit-department').value;
    e.position = document.getElementById('edit-position').value.trim();
    e.salary = parseInt(document.getElementById('edit-salary').value) || e.salary;
    e.status = document.getElementById('edit-status').value;
    closeModal('edit-modal');
    applyFilters();
    showToast(e.name + "'s profile updated", 'success');
  }

  function addEmployee() {
    var name = document.getElementById('add-name').value.trim();
    var email = document.getElementById('add-email').value.trim();
    var dept = document.getElementById('add-department').value;
    var pos = document.getElementById('add-position').value.trim();
    var role = document.getElementById('add-role').value;
    var salary = parseInt(document.getElementById('add-salary').value) || 60000;
    if (!name || !email || !dept || !pos) { showToast('Please fill all required fields', 'error'); return; }
    var newEmp = {
      id: 'EMP' + String(EMPLOYEES.length + 1).padStart(3, '0'),
      name: name, email: email, phone: '', department: dept, position: pos,
      role: role, managerId: null, joinDate: new Date().toISOString().slice(0, 10),
      salary: salary, status: 'active', address: ''
    };
    EMPLOYEES.push(newEmp);
    closeModal('add-modal');
    document.getElementById('add-employee-form').reset();
    applyFilters();
    showToast(name + ' added successfully', 'success');
  }

  function initEventListeners() {
    document.getElementById('search-input').addEventListener('input', function() { currentPage = 1; applyFilters(); });
    ['filter-dept', 'filter-role', 'filter-status'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', applyFilters);
    });

    document.querySelectorAll('.view-toggle-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.view-toggle-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentView = btn.dataset.view;
        var tableWrap = document.getElementById('table-view');
        var gridWrap = document.getElementById('grid-view');
        if (tableWrap) tableWrap.style.display = currentView === 'table' ? 'block' : 'none';
        if (gridWrap) gridWrap.style.display = currentView === 'grid' ? 'grid' : 'none';
        render();
      });
    });

    document.querySelectorAll('[data-sort]').forEach(function(th) {
      th.style.cursor = 'pointer';
      th.addEventListener('click', function() {
        var field = th.dataset.sort;
        if (currentSort.field === field) {
          currentSort.dir = currentSort.dir === 'asc' ? 'desc' : 'asc';
        } else {
          currentSort = { field: field, dir: 'asc' };
        }
        applyFilters();
      });
    });

    document.getElementById('filter-toggle').addEventListener('click', function() {
      document.getElementById('filter-panel').classList.toggle('open');
    });

    document.getElementById('add-employee-btn').addEventListener('click', function() { openModal('add-modal'); });
    document.getElementById('save-add-btn').addEventListener('click', addEmployee);
    document.getElementById('save-edit-btn').addEventListener('click', saveEmployee);

    document.querySelectorAll('.modal-close, [data-modal-close]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var modal = btn.closest('.modal-overlay');
        if (modal) { modal.classList.remove('active'); document.body.style.overflow = ''; }
      });
    });
    document.querySelectorAll('.modal-overlay').forEach(function(overlay) {
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) { overlay.classList.remove('active'); document.body.style.overflow = ''; }
      });
    });
  }

  applyFilters();
  initEventListeners();
})();
