/**
 * manager/dashboard.js - Manager Dashboard (no ES modules)
 */

(function() {
  var currentUser = initApp('manager');
  if (!currentUser) return;

  renderSidebar(currentUser.role, '../');
  renderNavbar('Dashboard', 'Manager');

  function getTeamMembers() {
    return EMPLOYEES.filter(function(e) { return e.role === 'employee' && e.managerId === currentUser.id; });
  }

  function setValue(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderStats() {
    var team = getTeamMembers();
    var teamIds = team.map(function(e) { return e.id; });
    var today = new Date().toISOString().slice(0, 10);
    var todayAtt = ATTENDANCE.filter(function(a) { return teamIds.indexOf(a.employeeId) !== -1 && a.date === today; });
    var present = todayAtt.filter(function(a) { return a.status === 'present' || a.status === 'late'; }).length;
    var pending = LEAVES.filter(function(l) { return teamIds.indexOf(l.employeeId) !== -1 && l.status === 'pending'; }).length;
    var myTasks = TASKS.filter(function(t) { return teamIds.indexOf(t.assignedTo) !== -1; });
    var inProg = myTasks.filter(function(t) { return t.status === 'in-progress'; }).length;
    setValue('stat-team', team.length);
    setValue('stat-present', present);
    setValue('stat-leaves', pending);
    setValue('stat-tasks', inProg);
  }

  function renderTeamGrid() {
    var container = document.getElementById('team-mini-grid');
    if (!container) return;
    var team = getTeamMembers();
    if (!team.length) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">👥</div><h3>No team members assigned</h3></div>';
      return;
    }
    var today = new Date().toISOString().slice(0, 10);
    container.innerHTML = team.map(function(e) {
      var color = getAvatarColor(e.name);
      var att = ATTENDANCE.find(function(a) { return a.employeeId === e.id && a.date === today; });
      var attStatus = att ? att.status : 'absent';
      return '<div class="team-mini-card"><div class="avatar avatar-md" style="background:' + color + '22;color:' + color + '">' + getInitials(e.name) + '</div><div class="team-mini-info"><div class="team-mini-name">' + sanitize(e.name) + '</div><div class="team-mini-role">' + sanitize(e.position) + '</div></div>' + statusBadge(attStatus) + '</div>';
    }).join('');
  }

  function renderPendingLeaves() {
    var tbody = document.getElementById('leave-table-body');
    if (!tbody) return;
    var teamIds = getTeamMembers().map(function(e) { return e.id; });
    var pending = LEAVES.filter(function(l) { return teamIds.indexOf(l.employeeId) !== -1 && l.status === 'pending'; });
    if (!pending.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted" style="padding:24px">No pending requests</td></tr>';
      return;
    }
    tbody.innerHTML = pending.slice(0, 6).map(function(l) {
      var emp = EMPLOYEES.find(function(e) { return e.id === l.employeeId; });
      return '<tr><td>' + sanitize(emp ? emp.name : l.employeeId) + '</td><td>' + (l.type.charAt(0).toUpperCase() + l.type.slice(1)) + '</td><td>' + formatDate(l.startDate) + ' – ' + formatDate(l.endDate) + '</td><td>' + l.days + 'd</td><td><div class="action-group"><button class="btn btn-sm btn-success" onclick="approveLeave(\x27' + l.id + '\x27)">✓</button><button class="btn btn-sm btn-danger" onclick="rejectLeave(\x27' + l.id + '\x27)">✕</button></div></td></tr>';
    }).join('');
  }

  function renderPriorityTasks() {
    var container = document.getElementById('priority-tasks');
    if (!container) return;
    var teamIds = getTeamMembers().map(function(e) { return e.id; });
    var tasks = TASKS.filter(function(t) { return teamIds.indexOf(t.assignedTo) !== -1 && t.status !== 'completed'; }).sort(function(a, b) {
      var p = { high: 0, medium: 1, low: 2 };
      return (p[a.priority] || 3) - (p[b.priority] || 3);
    }).slice(0, 5);
    if (!tasks.length) {
      container.innerHTML = '<div class="empty-state" style="padding:var(--space-8) 0"><div class="empty-state-icon">✓</div><h3>All tasks completed</h3></div>';
      return;
    }
    container.innerHTML = tasks.map(function(t) {
      var emp = EMPLOYEES.find(function(e) { return e.id === t.assignedTo; });
      return '<div class="task-priority-item ' + t.priority + '"><div class="task-priority-info"><div class="task-priority-title">' + sanitize(t.title) + '</div><div class="task-priority-assignee">' + sanitize(emp ? emp.name : t.assignedTo) + ' · Due ' + formatDate(t.dueDate) + '</div></div><span class="badge ' + (t.priority === 'high' ? 'badge-red' : t.priority === 'medium' ? 'badge-amber' : 'badge-green') + '">' + t.priority + '</span></div>';
    }).join('');
  }

  function renderPerformanceTable() {
    var tbody = document.getElementById('perf-tbody');
    if (!tbody) return;
    var team = getTeamMembers();
    tbody.innerHTML = team.map(function(e) {
      var myTasks = TASKS.filter(function(t) { return t.assignedTo === e.id; });
      var completed = myTasks.filter(function(t) { return t.status === 'completed'; }).length;
      var total = myTasks.length;
      var rate = total ? Math.round((completed / total) * 100) : 0;
      var color = getAvatarColor(e.name);
      return '<tr><td><div class="employee-cell"><div class="avatar avatar-sm" style="background:' + color + '22;color:' + color + '">' + getInitials(e.name) + '</div><span class="font-medium">' + sanitize(e.name) + '</span></div></td><td>' + sanitize(e.position) + '</td><td>' + total + '</td><td>' + completed + '</td><td><div class="flex items-center gap-2"><div class="progress" style="flex:1;min-width:60px"><div class="progress-bar ' + (rate >= 80 ? 'green' : rate >= 50 ? '' : 'red') + '" style="width:' + rate + '%"></div></div><span class="text-sm font-medium">' + rate + '%</span></div></td></tr>';
    }).join('');
  }

  window.approveLeave = function(id) {
    var l = LEAVES.find(function(lv) { return lv.id === id; });
    if (l) { l.status = 'approved'; renderPendingLeaves(); renderStats(); }
  };

  window.rejectLeave = function(id) {
    var l = LEAVES.find(function(lv) { return lv.id === id; });
    if (l) { l.status = 'rejected'; renderPendingLeaves(); renderStats(); }
  };

  renderStats();
  renderTeamGrid();
  renderPendingLeaves();
  renderPriorityTasks();
  renderPerformanceTable();
})();
