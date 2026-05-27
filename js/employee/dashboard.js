/**
 * employee/dashboard.js - Employee Dashboard (no ES modules)
 */

(function() {
  var currentUser = initApp('employee');
  if (!currentUser) return;

  renderSidebar(currentUser.role, '../');
  renderNavbar('Dashboard', 'Employee');

  function setValue(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderStats() {
    var myAtt = ATTENDANCE.filter(function(a) { return a.employeeId === currentUser.id; });
    var myLeaves = LEAVES.filter(function(l) { return l.employeeId === currentUser.id && l.status === 'approved'; });
    var myTasks = TASKS.filter(function(t) { return t.assignedTo === currentUser.id; });
    var done = myTasks.filter(function(t) { return t.status === 'completed'; }).length;
    var thisMonth = myAtt.filter(function(a) { return a.date.startsWith(new Date().toISOString().slice(0, 7)); });
    var present = thisMonth.filter(function(a) { return a.status === 'present' || a.status === 'late'; }).length;
    setValue('stat-attendance', present);
    setValue('stat-leaves', myLeaves.reduce(function(s, l) { return s + l.days; }, 0));
    setValue('stat-tasks', myTasks.length);
    setValue('stat-done', done);
  }

  function renderWelcomeBanner() {
    var nameEl = document.getElementById('welcome-name');
    if (nameEl) nameEl.textContent = currentUser.name.split(' ')[0];
    var dateEl = document.getElementById('today-date');
    if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  function renderMyTasks() {
    var container = document.getElementById('my-tasks');
    if (!container) return;
    var tasks = TASKS.filter(function(t) { return t.assignedTo === currentUser.id && t.status !== 'completed'; }).slice(0, 5);
    if (!tasks.length) {
      container.innerHTML = '<div class="empty-state" style="padding:var(--space-6)"><div class="empty-state-icon">✓</div><h3>All done!</h3><p>No pending tasks</p></div>';
      return;
    }
    container.innerHTML = tasks.map(function(t) {
      return '<div class="my-task-item"><div class="my-task-info"><div class="my-task-title">' + sanitize(t.title) + '</div><div class="my-task-meta"><span>' + statusBadge(t.status) + '</span><span>Due: ' + formatDate(t.dueDate) + '</span></div></div>' + (t.status === 'in-progress' ? '<div style="width:60px"><div class="progress"><div class="progress-bar" style="width:' + t.progress + '%"></div></div><div style="font-size:.75rem;text-align:right;margin-top:2px;color:var(--text-muted)">' + t.progress + '%</div></div>' : '') + '</div>';
    }).join('');
  }

  function renderRecentAttendance() {
    var container = document.getElementById('attendance-timeline');
    if (!container) return;
    var recent = ATTENDANCE.filter(function(a) { return a.employeeId === currentUser.id; }).sort(function(a, b) { return b.date.localeCompare(a.date); }).slice(0, 5);
    if (!recent.length) {
      container.innerHTML = '<div class="text-muted text-sm" style="padding:var(--space-4)">No attendance records</div>';
      return;
    }
    container.innerHTML = recent.map(function(a, i) {
      var dotColor = a.status === 'present' ? 'var(--success-500)' : a.status === 'late' ? 'var(--warning-500)' : 'var(--error-500)';
      return '<div class="timeline-item"><div class="timeline-indicator"><div class="timeline-dot" style="background:' + dotColor + '"></div>' + (i < recent.length - 1 ? '<div class="timeline-line"></div>' : '') + '</div><div class="timeline-content"><div class="timeline-date">' + formatDate(a.date, { weekday: 'short', month: 'short', day: 'numeric' }) + '</div><div class="timeline-hours">' + (a.checkIn ? a.checkIn + ' – ' + (a.checkOut || 'In progress') + ' · ' + a.hoursWorked + 'h' : 'Absent') + '&nbsp;' + statusBadge(a.status) + '</div></div></div>';
    }).join('');
  }

  function renderLeaveBalance() {
    var container = document.getElementById('leave-balance');
    if (!container) return;
    var leaves = LEAVES.filter(function(l) { return l.employeeId === currentUser.id && l.status === 'approved'; });
    var used = { annual: 0, sick: 0, casual: 0 };
    leaves.forEach(function(l) { used[l.type] = (used[l.type] || 0) + l.days; });
    var limits = { annual: 20, sick: 12, casual: 6 };
    container.innerHTML = Object.entries(limits).map(function(pair) {
      var type = pair[0], limit = pair[1];
      var u = used[type] || 0;
      var rem = limit - u;
      var pct = Math.round((u / limit) * 100);
      return '<div class="dept-item"><div class="dept-item-header"><span class="dept-item-name" style="text-transform:capitalize">' + type + ' Leave</span><span class="dept-item-count">' + rem + ' / ' + limit + ' remaining</span></div><div class="progress"><div class="progress-bar ' + (pct > 80 ? 'red' : pct > 50 ? 'amber' : 'green') + '" style="width:' + pct + '%"></div></div></div>';
    }).join('');
  }

  function initAttendanceBtn() {
    var btn = document.getElementById('checkin-btn');
    if (!btn) return;
    var today = new Date().toISOString().slice(0, 10);
    var todayRec = ATTENDANCE.find(function(a) { return a.employeeId === currentUser.id && a.date === today; });
    if (todayRec && todayRec.checkIn && todayRec.checkOut) {
      btn.textContent = 'Checked Out ✓';
      btn.disabled = true;
      btn.className = 'welcome-btn welcome-btn-outline';
    } else if (todayRec && todayRec.checkIn) {
      btn.textContent = 'Check Out';
      btn.addEventListener('click', function() {
        todayRec.checkOut = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        btn.textContent = 'Checked Out ✓';
        btn.disabled = true;
        showToast('Checked out successfully', 'success');
        renderRecentAttendance();
      });
    } else {
      btn.textContent = 'Check In';
      btn.addEventListener('click', function() {
        var now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        ATTENDANCE.push({
          id: 'ATT_' + Date.now(), employeeId: currentUser.id,
          date: today, checkIn: now, checkOut: null,
          status: now > '09:15' ? 'late' : 'present', hoursWorked: 0
        });
        btn.textContent = 'Check Out';
        showToast('Checked in at ' + now, 'success');
        renderRecentAttendance();
        renderStats();
      });
    }
  }

  renderWelcomeBanner();
  renderStats();
  renderMyTasks();
  renderRecentAttendance();
  renderLeaveBalance();
  initAttendanceBtn();
})();
