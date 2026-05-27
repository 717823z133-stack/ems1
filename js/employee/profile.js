/**
 * employee/profile.js - Employee Profile (no ES modules)
 */

(function() {
  var currentUser = initApp('employee');
  if (!currentUser) return;

  renderSidebar(currentUser.role, '../');
  renderNavbar('My Profile', 'Employee');

  var employeeData = EMPLOYEES.find(function(e) { return e.id === currentUser.id; });

  function setValue(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val || '—';
  }

  function setInput(id, val) {
    var el = document.getElementById(id);
    if (el) el.value = val;
  }

  function populateProfile() {
    if (!employeeData) return;
    var e = employeeData;
    var color = getAvatarColor(e.name);
    document.querySelectorAll('.profile-avatar-el').forEach(function(el) {
      el.textContent = getInitials(e.name);
      el.style.background = color + '22';
      el.style.color = color;
    });
    setValue('profile-id', e.id);
    setValue('profile-name', e.name);
    setValue('profile-title', e.position);
    setValue('profile-dept', e.department);
    setValue('info-name', e.name);
    setValue('info-email', e.email);
    setValue('info-phone', e.phone || '—');
    setValue('info-address', e.address || '—');
    setValue('info-dept', e.department);
    setValue('info-pos', e.position);
    setValue('info-joined', formatDate(e.joinDate));
    setValue('info-salary', formatCurrency(e.salary));
    var roleEl = document.getElementById('info-role');
    var statusEl = document.getElementById('info-status');
    if (roleEl) roleEl.innerHTML = statusBadge(e.role);
    if (statusEl) statusEl.innerHTML = statusBadge(e.status);
    setInput('edit-name', e.name);
    setInput('edit-email', e.email);
    setInput('edit-phone', e.phone || '');
    setInput('edit-address', e.address || '');
  }

  function saveProfile() {
    if (!employeeData) return;
    var name = document.getElementById('edit-name').value.trim();
    var phone = document.getElementById('edit-phone').value.trim();
    var address = document.getElementById('edit-address').value.trim();
    if (!name) { showToast('Name is required', 'error'); return; }
    employeeData.name = name;
    employeeData.phone = phone;
    employeeData.address = address;
    disableEditMode();
    // Update currentUser in localStorage
    var session = getCurrentUser();
    if (session) { session.name = name; setStorage('ems_session', session); }
    populateProfile();
    showToast('Profile updated successfully', 'success');
  }

  function enableEditMode() {
    document.querySelectorAll('[data-info-field]').forEach(function(el) { el.style.display = 'none'; });
    document.querySelectorAll('[data-edit-field]').forEach(function(el) { el.style.display = 'block'; });
    document.getElementById('edit-actions').classList.remove('hidden');
    document.getElementById('edit-btn').classList.add('hidden');
  }

  function disableEditMode() {
    document.querySelectorAll('[data-info-field]').forEach(function(el) { el.style.display = ''; });
    document.querySelectorAll('[data-edit-field]').forEach(function(el) { el.style.display = 'none'; });
    document.getElementById('edit-actions').classList.add('hidden');
    document.getElementById('edit-btn').classList.remove('hidden');
  }

  function initTabs() {
    var tabs = document.querySelectorAll('.profile-tab');
    var panels = document.querySelectorAll('.profile-tab-panel');
    tabs.forEach(function(tab) {
      tab.addEventListener('click', function() {
        tabs.forEach(function(t) { t.classList.remove('active'); });
        panels.forEach(function(p) { p.classList.remove('active'); });
        tab.classList.add('active');
        var panel = document.getElementById(tab.dataset.panel);
        if (panel) panel.classList.add('active');
      });
    });
  }

  function changePassword() {
    var current = document.getElementById('current-pass').value;
    var newPass = document.getElementById('new-pass').value;
    var confirm = document.getElementById('confirm-pass').value;
    if (!current || !newPass || !confirm) { showToast('Please fill all fields', 'error'); return; }
    if (newPass !== confirm) { showToast('Passwords do not match', 'error'); return; }
    if (newPass.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
    ['current-pass', 'new-pass', 'confirm-pass'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    showToast('Password changed successfully', 'success');
  }

  function initEventListeners() {
    document.getElementById('edit-btn').addEventListener('click', enableEditMode);
    document.getElementById('save-btn').addEventListener('click', saveProfile);
    document.getElementById('cancel-edit-btn').addEventListener('click', disableEditMode);
    document.getElementById('change-pass-btn').addEventListener('click', changePassword);
  }

  populateProfile();
  initTabs();
  initEventListeners();
})();
