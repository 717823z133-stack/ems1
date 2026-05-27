/**
 * admin/reports.js - Reports (no ES modules)
 */

(function() {
  var user = initApp('admin');
  if (!user) return;

  renderSidebar(user.role, '../');
  renderNavbar('Reports', 'Admin');

  function renderHeadcountReport() {
    var container = document.getElementById('headcount-chart');
    if (!container) return;
    var depts = {};
    EMPLOYEES.filter(function(e) { return e.role === 'employee'; }).forEach(function(e) {
      depts[e.department] = (depts[e.department] || 0) + 1;
    });
    var entries = Object.entries(depts).sort(function(a, b) { return b[1] - a[1]; });
    var max = Math.max.apply(null, Object.values(depts));
    container.innerHTML = entries.map(function(pair) {
      var dept = pair[0], count = pair[1];
      var pct = max ? Math.round((count / max) * 100) : 0;
      return '<div class="bar-chart-row"><span class="bar-chart-label">' + dept + '</span><div class="bar-chart-track"><div class="bar-chart-fill" style="width:' + pct + '%">' + count + '</div></div></div>';
    }).join('');
  }

  function renderAttendanceReport() {
    var container = document.getElementById('attendance-report');
    if (!container) return;
    var byDate = {};
    ATTENDANCE.forEach(function(a) {
      if (!byDate[a.date]) byDate[a.date] = { present: 0, absent: 0, late: 0 };
      byDate[a.date][a.status] = (byDate[a.date][a.status] || 0) + 1;
    });
    var dates = Object.keys(byDate).sort().slice(-7);
    var total = EMPLOYEES.filter(function(e) { return e.role === 'employee' && e.status === 'active'; }).length || 1;
    container.innerHTML = dates.map(function(date) {
      var d = byDate[date];
      var pct = Math.round(((d.present + d.late) / total) * 100);
      return '<div class="bar-chart-row"><span class="bar-chart-label">' + new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</span><div class="bar-chart-track"><div class="bar-chart-fill green" style="width:' + pct + '%">' + pct + '%</div></div></div>';
    }).join('');
  }

  function renderSalaryReport() {
    var container = document.getElementById('salary-report');
    if (!container) return;
    var depts = {};
    EMPLOYEES.filter(function(e) { return e.role === 'employee'; }).forEach(function(e) {
      if (!depts[e.department]) depts[e.department] = [];
      depts[e.department].push(e.salary);
    });
    var avgByDept = Object.entries(depts).map(function(pair) {
      var dept = pair[0], salaries = pair[1];
      return { dept: dept, avg: Math.round(salaries.reduce(function(s, n) { return s + n; }, 0) / salaries.length) };
    }).sort(function(a, b) { return b.avg - a.avg; });
    var maxAvg = avgByDept[0] ? avgByDept[0].avg : 1;
    container.innerHTML = avgByDept.map(function(item) {
      var pct = Math.round((item.avg / maxAvg) * 100);
      return '<div class="bar-chart-row"><span class="bar-chart-label">' + item.dept + '</span><div class="bar-chart-track"><div class="bar-chart-fill amber" style="width:' + pct + '%">' + formatCurrency(item.avg) + '</div></div></div>';
    }).join('');

    var allSalaries = EMPLOYEES.filter(function(e) { return e.role === 'employee'; }).map(function(e) { return e.salary; });
    var totalBudget = allSalaries.reduce(function(s, n) { return s + n; }, 0);
    var avg = Math.round(totalBudget / (allSalaries.length || 1));
    var minS = Math.min.apply(null, allSalaries);
    var maxS = Math.max.apply(null, allSalaries);
    var sumEl = document.getElementById('salary-summary');
    if (sumEl) {
      sumEl.innerHTML = '<div class="report-summary-box"><div class="value">' + formatCurrency(totalBudget) + '</div><div class="label">Total Payroll</div></div><div class="report-summary-box"><div class="value">' + formatCurrency(avg) + '</div><div class="label">Average Salary</div></div><div class="report-summary-box"><div class="value">' + formatCurrency(minS) + '</div><div class="label">Minimum</div></div><div class="report-summary-box"><div class="value">' + formatCurrency(maxS) + '</div><div class="label">Maximum</div></div>';
    }
  }

  function renderTaskReport() {
    var container = document.getElementById('task-report');
    if (!container) return;
    var statuses = { pending: 0, 'in-progress': 0, completed: 0 };
    TASKS.forEach(function(t) { statuses[t.status] = (statuses[t.status] || 0) + 1; });
    var total = TASKS.length || 1;
    container.innerHTML = Object.entries(statuses).map(function(pair) {
      var status = pair[0], count = pair[1];
      var pct = Math.round((count / total) * 100);
      var cls = status === 'completed' ? 'green' : status === 'in-progress' ? '' : 'amber';
      return '<div class="bar-chart-row"><span class="bar-chart-label" style="text-transform:capitalize">' + status.replace('-', ' ') + '</span><div class="bar-chart-track"><div class="bar-chart-fill ' + cls + '" style="width:' + pct + '%">' + count + ' (' + pct + '%)</div></div></div>';
    }).join('');
  }

  function initTabs() {
    var tabs = document.querySelectorAll('.report-tab');
    var panels = document.querySelectorAll('.report-panel');
    tabs.forEach(function(tab) {
      tab.addEventListener('click', function() {
        tabs.forEach(function(t) { t.classList.remove('active'); });
        panels.forEach(function(p) { p.style.display = 'none'; });
        tab.classList.add('active');
        var target = document.getElementById(tab.dataset.panel);
        if (target) target.style.display = 'block';
      });
    });
    if (panels.length) panels[0].style.display = 'block';
    if (tabs.length) tabs[0].classList.add('active');
  }

  function initExport() {
    document.querySelectorAll('[data-export]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        showToast('Exporting ' + btn.dataset.export + ' report...', 'info');
      });
    });
  }

  renderHeadcountReport();
  renderAttendanceReport();
  renderSalaryReport();
  renderTaskReport();
  initTabs();
  initExport();
})();
