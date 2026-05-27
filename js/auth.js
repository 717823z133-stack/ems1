/**
 * auth.js - Authentication (localStorage-based, no ES modules)
 */

var SESSION_KEY = 'ems_session';
var USERS_KEY = 'ems_users';

var DEMO_USERS = [
  { id: 'ADM001', name: 'James Wilson', email: 'admin@corp.com', password: 'admin123', role: 'admin', department: 'Administration', position: 'System Administrator' },
  { id: 'MGR001', name: 'Grace Kim', email: 'manager@corp.com', password: 'manager123', role: 'manager', department: 'Engineering', position: 'Engineering Manager' },
  { id: 'EMP001', name: 'Alice Johnson', email: 'employee@corp.com', password: 'employee123', role: 'employee', department: 'Engineering', position: 'Senior Developer' }
];

function seedUsers() {
  var stored = localStorage.getItem(USERS_KEY);
  if (!stored) {
    localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_USERS));
  }
}

function getUsers() {
  seedUsers();
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || DEMO_USERS;
  } catch (e) {
    return DEMO_USERS;
  }
}

function login(email, password, role) {
  var users = getUsers();
  var user = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === email.toLowerCase() && users[i].password === password) {
      user = users[i];
      break;
    }
  }
  if (!user) return { error: 'Invalid email or password.' };
  if (role && user.role !== role) return { error: 'This account is not a ' + role + '. Please use the correct login tab.' };
  var session = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    position: user.position,
    loginTime: new Date().toISOString()
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { user: session };
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  var path = window.location.pathname;
  var depth = (path.match(/\//g) || []).length - 1;
  var prefix = depth > 0 ? '../'.repeat(depth) : './';
  window.location.href = prefix + 'login.html';
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch (e) {
    return null;
  }
}

function isAuthenticated() {
  return getCurrentUser() !== null;
}

function requireAuth(requiredRole) {
  var user = getCurrentUser();
  if (!user) {
    var path = window.location.pathname;
    var depth = (path.match(/\//g) || []).length - 1;
    var prefix = depth > 0 ? '../'.repeat(depth) : './';
    window.location.href = prefix + 'login.html';
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    var roleHome = { admin: 'admin/dashboard.html', manager: 'manager/dashboard.html', employee: 'employee/dashboard.html' };
    var path = window.location.pathname;
    var depth = (path.match(/\//g) || []).length - 1;
    var prefix = depth > 0 ? '../'.repeat(depth) : './';
    window.location.href = prefix + (roleHome[user.role] || 'login.html');
    return null;
  }
  return user;
}

function redirectToDashboard() {
  var user = getCurrentUser();
  var path = window.location.pathname;
  var depth = (path.match(/\//g) || []).length - 1;
  var prefix = depth > 0 ? '../'.repeat(depth) : './';
  if (!user) { window.location.href = prefix + 'login.html'; return; }
  var map = { admin: 'admin/dashboard.html', manager: 'manager/dashboard.html', employee: 'employee/dashboard.html' };
  window.location.href = prefix + (map[user.role] || 'login.html');
}
