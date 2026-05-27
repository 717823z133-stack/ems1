/**
 * admin/dashboard.js - Admin Dashboard (no ES modules)
 */

(function() {
  var user = initApp('admin');
  if (!user) return;

  renderSidebar(user.role, '../');
  renderNavbar('Dashboard', 'Admin');

  function renderStats() {
    var total = EMPLOYEES.filter(function(e) { return e.role !== 'admin'; }).length;
    var active = EMPLOYEES.filter(function(e) { return e.status === 'active' && e.role !== 'admin'; }).length;
    var today = new Date().toISOString().slice(0, 10);
    var todayAtt = ATTENDANCE.filter(function(a) { return a.date === today; });
    var present = todayAtt.filter(function(a) { return a.status === 'present' || a.status === 'late'; }).length;
    var pending = LEAVES.filter(function(l) { return l.status === 'pending'; }).length;
    var inProg = TASKS.filter(function(t) { return t.status === 'in-progress'; }).length;

    setValue('stat-total', total);
    setValue('stat-active', active);
    setValue('stat-present', present);
    setValue('stat-leaves', pending);
    setValue('stat-tasks', inProg);
  }

  function setValue(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderDeptDistribution() {
    var container = document.getElementById('dept-list');
    if (!container) return;
    var depts = {};
    EMPLOYEES.filter(function(e) { return e.role === 'employee'; }).forEach(function(e) {
      depts[e.department] = (depts[e.department] || 0) + 1;
    });
    var total = Object.values(depts).reduce(function(s, n) { return s + n; }, 0);
    var entries = Object.entries(depts).sort(function(a, b) { return b[1] - a[1]; });
    container.innerHTML = entries.map(function(pair) {
      var dept = pair[0], count = pair[1];
      var pct = total ? Math.round((count / total) * 100) : 0;
      return '<div class="dept-item"><div class="dept-item-header"><span class="dept-item-name">' + sanitize(dept) + '</span><span class="dept-item-count">' + count + ' (' + pct + '%)</span></div><div class="progress"><div class="progress-bar" style="width:' + pct + '%"></div></div></div>';
    }).join('');
  }

  function renderAttendanceOverview() {
    var container = document.getElementById('attendance-overview');
    if (!container) return;
    var today = new Date().toISOString().slice(0, 10);
    var att = ATTENDANCE.filter(function(a) { return a.date === today; });
    var total = EMPLOYEES.filter(function(e) { return e.role === 'employee' && e.status === 'active'; }).length;
    var present = att.filter(function(a) { return a.status === 'present'; }).length;
    var late = att.filter(function(a) { return a.status === 'late'; }).length;
    var absent = Math.max(total - present - late, 0);
    var rows = [
      { label: 'Present', count: present, cls: 'present' },
      { label: 'Late', count: late, cls: 'late' },
      { label: 'Absent', count: absent, cls: 'absent' }
    ];
    container.innerHTML = rows.map(function(r) {
      var pct = total ? Math.round((r.count / total) * 100) : 0;
      return '<div class="attendance-bar-row"><span class="attendance-bar-label">' + r.label + '</span><div class="attendance-bar-track"><div class="attendance-bar-fill ' + r.cls + '" style="width:' + pct + '%"></div></div><span class="attendance-bar-pct">' + pct + '%</span></div>';
    }).join('');
  }

  function renderRecentLeaves() {
    var tbody = document.getElementById('leave-requests-body');
    if (!tbody) return;
    var pending = LEAVES.filter(function(l) { return l.status === 'pending'; }).slice(0, 5);
    if (!pending.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted" style="padding:32px">No pending leave requests</td></tr>';
      return;
    }
    tbody.innerHTML = pending.map(function(l) {
      var emp = EMPLOYEES.find(function(e) { return e.id === l.employeeId; });
      var name = emp ? emp.name : l.employeeId;
      return '<tr><td><strong>' + sanitize(name) + '</strong></td><td>' + (l.type.charAt(0).toUpperCase() + l.type.slice(1)) + '</td><td>' + formatDate(l.startDate) + ' – ' + formatDate(l.endDate) + '</td><td>' + l.days + ' day' + (l.days > 1 ? 's' : '') + '</td><td><div class="action-group"><button class="btn btn-sm btn-success" onclick="approveLeave(\x27' + l.id + '\x27)">Approve</button><button class="btn btn-sm btn-danger" onclick="rejectLeave(\x27' + l.id + '\x27)">Reject</button></div></td></tr>';
    }).join('');
  }

  function renderActivityFeed() {
    var container = document.getElementById('activity-feed');
    if (!container) return;
    var activities = [
      { dot: 'green', text: 'Alice Johnson checked in at 09:02 AM', time: '2 hours ago' },
      { dot: 'blue', text: 'New leave request from Carol Davis (Annual — 5 days)', time: '3 hours ago' },
      { dot: 'amber', text: 'Task "API Optimization" assigned to Frank Thompson', time: '4 hours ago' },
      { dot: 'red', text: 'Bob Williams marked absent today', time: '5 hours ago' },
      { dot: 'blue', text: 'Grace Kim approved David Lee\'s leave request', time: 'Yesterday' },
      { dot: 'green', text: 'Eva Martinez completed onboarding docs update', time: 'Yesterday' }
    ];
    container.innerHTML = activities.map(function(a) {
      return '<div class="activity-item"><div class="activity-dot ' + a.dot + '"></div><div class="activity-content"><p>' + a.text + '</p><span class="activity-meta">' + a.time + '</span></div></div>';
    }).join('');
  }

  function renderMiniBarChart() {
    var container = document.getElementById('mini-chart');
    if (!container) return;
    var data = [82, 91, 78, 95, 88, 73, 86];
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var max = Math.max.apply(null, data);
    container.innerHTML = data.map(function(v, i) {
      return '<div class="flex flex-col items-center gap-1"><div class="mini-bar ' + (i === 4 ? 'active' : '') + '" style="height:' + ((v / max) * 36) + 'px" title="' + days[i] + ': ' + v + '%"></div><span style="font-size:.625rem;color:var(--text-muted)">' + days[i] + '</span></div>';
    }).join('');
  }

  function renderQuickStats() {
    var container = document.getElementById('quick-stats-row');
    if (!container) return;
    var managers = EMPLOYEES.filter(function(e) { return e.role === 'manager'; }).length;
    var deptsCount = (function() { var s = {}; EMPLOYEES.forEach(function(e) { s[e.department] = true; }); return Object.keys(s).length; })();
    var completed = TASKS.filter(function(t) { return t.status === 'completed'; }).length;
    container.innerHTML = '<div class="stat-card"><div class="stat-icon blue">👔</div><div class="stat-info"><div class="stat-value">' + managers + '</div><div class="stat-label">Managers</div></div></div><div class="stat-card"><div class="stat-icon green">🏢</div><div class="stat-info"><div class="stat-value">' + deptsCount + '</div><div class="stat-label">Departments</div></div></div><div class="stat-card"><div class="stat-icon amber">✓</div><div class="stat-info"><div class="stat-value">' + completed + '</div><div class="stat-label">Tasks Done</div></div></div>';
  }

  window.approveLeave = function(id) {
    var leave = LEAVES.find(function(l) { return l.id === id; });
    if (leave) { leave.status = 'approved'; renderRecentLeaves(); showToast('Leave approved', 'success'); }
  };

  window.rejectLeave = function(id) {
    var leave = LEAVES.find(function(l) { return l.id === id; });
    if (leave) { leave.status = 'rejected'; renderRecentLeaves(); showToast('Leave rejected', 'error'); }
  };

  renderStats();
  renderDeptDistribution();
  renderAttendanceOverview();
  renderRecentLeaves();
  renderActivityFeed();
  renderMiniBarChart();
  renderQuickStats();
})();
