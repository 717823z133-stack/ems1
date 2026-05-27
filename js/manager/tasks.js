/**
 * manager/tasks.js - Tasks management (no ES modules)
 */

(function() {
  var currentUser = initApp('manager');
  if (!currentUser) return;

  renderSidebar(currentUser.role, '../');
  renderNavbar('Tasks', 'Manager');

  function getTeamMembers() {
    return EMPLOYEES.filter(function(e) { return e.role === 'employee' && e.managerId === currentUser.id; });
  }

  function renderKanban() {
    var columns = { pending: [], 'in-progress': [], completed: [] };
    var team = getTeamMembers().map(function(e) { return e.id; });
    var search = document.getElementById('task-search') ? document.getElementById('task-search').value.toLowerCase() : '';
    var priority = document.getElementById('filter-priority') ? document.getElementById('filter-priority').value : '';

    TASKS.forEach(function(t) {
      if (team.indexOf(t.assignedTo) === -1) return;
      if (search && !t.title.toLowerCase().includes(search)) return;
      if (priority && t.priority !== priority) return;
      if (columns[t.status] !== undefined) columns[t.status].push(t);
    });

    Object.entries(columns).forEach(function(pair) {
      var status = pair[0], tasks = pair[1];
      var colId = status.replace('-', '');
      var container = document.getElementById('col-' + colId);
      var countEl = document.getElementById('count-' + colId);
      if (countEl) countEl.textContent = tasks.length;
      if (!container) return;
      if (!tasks.length) {
        container.innerHTML = '<div style="text-align:center;padding:var(--space-6);color:var(--text-muted);font-size:.8125rem">No tasks</div>';
        return;
      }
      container.innerHTML = tasks.map(function(t) {
        var emp = EMPLOYEES.find(function(e) { return e.id === t.assignedTo; });
        var color = getAvatarColor(emp ? emp.name : t.assignedTo);
        var due = new Date(t.dueDate);
        var isOver = due < new Date() && t.status !== 'completed';
        return '<div class="task-card" onclick="openTaskDetail(\x27' + t.id + '\x27)"><div class="task-card-header"><div class="task-card-title">' + sanitize(t.title) + '</div><span class="priority-badge priority-' + t.priority + '">' + t.priority + '</span></div><div class="task-card-desc">' + sanitize(t.description) + '</div>' + (t.status === 'in-progress' ? '<div style="margin-bottom:var(--space-3)"><div class="flex justify-between text-sm text-secondary mb-2"><span>Progress</span><span>' + t.progress + '%</span></div><div class="progress"><div class="progress-bar" style="width:' + t.progress + '%"></div></div></div>' : '') + '<div class="task-card-footer"><div class="task-card-due ' + (isOver ? 'overdue' : '') + '">📅 ' + formatDate(t.dueDate) + '</div><div class="avatar avatar-sm" style="background:' + color + '22;color:' + color + '" title="' + (emp ? emp.name : '') + '">' + getInitials(emp ? emp.name : '?') + '</div></div></div>';
      }).join('');
    });
  }

  window.openTaskDetail = function(id) {
    var t = TASKS.find(function(tk) { return tk.id === id; });
    if (!t) return;
    var emp = EMPLOYEES.find(function(e) { return e.id === t.assignedTo; });
    document.getElementById('detail-title').textContent = t.title;
    document.getElementById('detail-desc').textContent = t.description;
    document.getElementById('detail-assigned').textContent = emp ? emp.name : t.assignedTo;
    document.getElementById('detail-due').textContent = formatDate(t.dueDate);
    document.getElementById('detail-created').textContent = formatDate(t.createdDate);
    document.getElementById('detail-priority').innerHTML = statusBadge(t.priority);
    document.getElementById('detail-status').innerHTML = statusBadge(t.status);
    document.getElementById('detail-progress-bar').style.width = t.progress + '%';
    document.getElementById('detail-progress-val').textContent = t.progress + '%';
    var sel = document.getElementById('update-status');
    if (sel) sel.value = t.status;
    document.getElementById('task-detail-modal').dataset.taskId = id;
    openModal('task-detail-modal');
  };

  function updateTaskStatus() {
    var id = document.getElementById('task-detail-modal').dataset.taskId;
    var status = document.getElementById('update-status').value;
    var t = TASKS.find(function(tk) { return tk.id === id; });
    if (!t || !status) return;
    t.status = status;
    if (status === 'completed') t.progress = 100;
    if (status === 'pending') t.progress = 0;
    closeModal('task-detail-modal');
    renderKanban();
    updateTaskStats();
    showToast('Task status updated', 'success');
  }

  function addTask() {
    var title = document.getElementById('new-title').value.trim();
    var desc = document.getElementById('new-desc').value.trim();
    var assignTo = document.getElementById('new-assign').value;
    var priority = document.getElementById('new-priority').value;
    var dueDate = document.getElementById('new-due').value;
    if (!title || !assignTo || !dueDate) { showToast('Please fill all required fields', 'error'); return; }
    var emp = EMPLOYEES.find(function(e) { return e.id === assignTo; });
    var newTask = {
      id: 'TSK' + String(TASKS.length + 1).padStart(3, '0'),
      title: title, description: desc,
      assignedTo: assignTo, assignedBy: currentUser.id || '',
      department: emp ? emp.department : '',
      priority: priority, status: 'pending',
      dueDate: dueDate, createdDate: new Date().toISOString().slice(0, 10),
      progress: 0
    };
    TASKS.push(newTask);
    closeModal('add-task-modal');
    document.getElementById('add-task-form').reset();
    renderKanban();
    updateTaskStats();
    showToast('Task "' + title + '" created', 'success');
  }

  function updateTaskStats() {
    var team = getTeamMembers().map(function(e) { return e.id; });
    var myT = TASKS.filter(function(t) { return team.indexOf(t.assignedTo) !== -1; });
    var pending = myT.filter(function(t) { return t.status === 'pending'; }).length;
    var inProg = myT.filter(function(t) { return t.status === 'in-progress'; }).length;
    var done = myT.filter(function(t) { return t.status === 'completed'; }).length;
    setValue('stat-pending', pending);
    setValue('stat-inprog', inProg);
    setValue('stat-done', done);
    setValue('stat-total', myT.length);
  }

  function setValue(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function populateAssignSelect() {
    var sel = document.getElementById('new-assign');
    if (!sel) return;
    var team = getTeamMembers();
    sel.innerHTML = '<option value="">Select team member</option>' + team.map(function(e) { return '<option value="' + e.id + '">' + sanitize(e.name) + '</option>'; }).join('');
  }

  function initEventListeners() {
    document.getElementById('task-search').addEventListener('input', renderKanban);
    document.getElementById('filter-priority').addEventListener('change', renderKanban);
    document.getElementById('add-task-btn').addEventListener('click', function() { populateAssignSelect(); openModal('add-task-modal'); });
    document.getElementById('save-task-btn').addEventListener('click', addTask);
    document.getElementById('update-status-btn').addEventListener('click', updateTaskStatus);

    document.querySelectorAll('.modal-close, [data-modal-close]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var overlay = btn.closest('.modal-overlay');
        if (overlay) { overlay.classList.remove('active'); document.body.style.overflow = ''; }
      });
    });
    document.querySelectorAll('.modal-overlay').forEach(function(overlay) {
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) { overlay.classList.remove('active'); document.body.style.overflow = ''; }
      });
    });
  }

  renderKanban();
  updateTaskStats();
  initEventListeners();
})();
