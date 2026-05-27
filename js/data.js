/**
 * data.js - Embedded data (no fetch required)
 */

const EMPLOYEES = [
  { id: "EMP001", name: "Alice Johnson", email: "alice.johnson@corp.com", phone: "+1-555-0101", department: "Engineering", position: "Senior Developer", role: "employee", managerId: "MGR001", joinDate: "2021-03-15", salary: 95000, status: "active", address: "123 Main St, San Francisco, CA 94102" },
  { id: "EMP002", name: "Bob Williams", email: "bob.williams@corp.com", phone: "+1-555-0102", department: "Engineering", position: "Frontend Developer", role: "employee", managerId: "MGR001", joinDate: "2022-01-10", salary: 78000, status: "active", address: "456 Oak Ave, San Francisco, CA 94103" },
  { id: "EMP003", name: "Carol Davis", email: "carol.davis@corp.com", phone: "+1-555-0103", department: "Marketing", position: "Marketing Specialist", role: "employee", managerId: "MGR002", joinDate: "2020-07-22", salary: 65000, status: "active", address: "789 Pine Rd, Oakland, CA 94601" },
  { id: "EMP004", name: "David Lee", email: "david.lee@corp.com", phone: "+1-555-0104", department: "Finance", position: "Financial Analyst", role: "employee", managerId: "MGR003", joinDate: "2019-11-05", salary: 82000, status: "active", address: "321 Elm St, Berkeley, CA 94710" },
  { id: "EMP005", name: "Eva Martinez", email: "eva.martinez@corp.com", phone: "+1-555-0105", department: "HR", position: "HR Coordinator", role: "employee", managerId: "MGR002", joinDate: "2023-02-14", salary: 60000, status: "active", address: "654 Maple Dr, San Jose, CA 95101" },
  { id: "EMP006", name: "Frank Thompson", email: "frank.thompson@corp.com", phone: "+1-555-0106", department: "Engineering", position: "Backend Developer", role: "employee", managerId: "MGR001", joinDate: "2022-08-30", salary: 88000, status: "inactive", address: "987 Cedar Ln, Palo Alto, CA 94301" },
  { id: "MGR001", name: "Grace Kim", email: "grace.kim@corp.com", phone: "+1-555-0201", department: "Engineering", position: "Engineering Manager", role: "manager", managerId: "ADM001", joinDate: "2018-05-01", salary: 120000, status: "active", address: "111 Tech Blvd, San Francisco, CA 94105" },
  { id: "MGR002", name: "Henry Park", email: "henry.park@corp.com", phone: "+1-555-0202", department: "Operations", position: "Operations Manager", role: "manager", managerId: "ADM001", joinDate: "2017-09-18", salary: 115000, status: "active", address: "222 Business Ave, San Francisco, CA 94107" },
  { id: "MGR003", name: "Iris Chen", email: "iris.chen@corp.com", phone: "+1-555-0203", department: "Finance", position: "Finance Manager", role: "manager", managerId: "ADM001", joinDate: "2016-03-22", salary: 125000, status: "active", address: "333 Finance St, San Francisco, CA 94108" },
  { id: "ADM001", name: "James Wilson", email: "james.wilson@corp.com", phone: "+1-555-0301", department: "Administration", position: "System Administrator", role: "admin", managerId: null, joinDate: "2015-01-10", salary: 150000, status: "active", address: "444 Admin Plaza, San Francisco, CA 94109" }
];

const ATTENDANCE = [
  { id: "ATT001", employeeId: "EMP001", date: "2026-05-27", checkIn: "09:02", checkOut: "18:05", status: "present", hoursWorked: 9.05 },
  { id: "ATT002", employeeId: "EMP002", date: "2026-05-27", checkIn: "08:55", checkOut: "17:58", status: "present", hoursWorked: 9.05 },
  { id: "ATT003", employeeId: "EMP003", date: "2026-05-27", checkIn: null, checkOut: null, status: "absent", hoursWorked: 0 },
  { id: "ATT004", employeeId: "EMP004", date: "2026-05-27", checkIn: "09:30", checkOut: "18:30", status: "late", hoursWorked: 9.0 },
  { id: "ATT005", employeeId: "EMP005", date: "2026-05-27", checkIn: "09:00", checkOut: "17:00", status: "present", hoursWorked: 8.0 },
  { id: "ATT006", employeeId: "EMP001", date: "2026-05-26", checkIn: "08:58", checkOut: "18:02", status: "present", hoursWorked: 9.07 },
  { id: "ATT007", employeeId: "EMP002", date: "2026-05-26", checkIn: "09:10", checkOut: "18:15", status: "present", hoursWorked: 9.08 },
  { id: "ATT008", employeeId: "EMP003", date: "2026-05-26", checkIn: "09:05", checkOut: "18:00", status: "present", hoursWorked: 8.92 },
  { id: "ATT009", employeeId: "EMP004", date: "2026-05-26", checkIn: "09:00", checkOut: "17:30", status: "present", hoursWorked: 8.5 },
  { id: "ATT010", employeeId: "EMP005", date: "2026-05-26", checkIn: null, checkOut: null, status: "absent", hoursWorked: 0 },
  { id: "ATT011", employeeId: "EMP001", date: "2026-05-23", checkIn: "09:00", checkOut: "18:00", status: "present", hoursWorked: 9.0 },
  { id: "ATT012", employeeId: "EMP002", date: "2026-05-23", checkIn: "10:00", checkOut: "18:00", status: "late", hoursWorked: 8.0 },
  { id: "ATT013", employeeId: "EMP003", date: "2026-05-23", checkIn: "09:00", checkOut: "18:00", status: "present", hoursWorked: 9.0 },
  { id: "ATT014", employeeId: "EMP004", date: "2026-05-23", checkIn: "09:05", checkOut: "17:45", status: "present", hoursWorked: 8.67 },
  { id: "ATT015", employeeId: "EMP005", date: "2026-05-23", checkIn: "08:50", checkOut: "17:50", status: "present", hoursWorked: 9.0 }
];

const LEAVES = [
  { id: "LVE001", employeeId: "EMP001", type: "annual", startDate: "2026-06-10", endDate: "2026-06-12", days: 3, reason: "Family vacation", status: "approved", appliedDate: "2026-05-20", approvedBy: "MGR001" },
  { id: "LVE002", employeeId: "EMP002", type: "sick", startDate: "2026-05-25", endDate: "2026-05-26", days: 2, reason: "Medical appointment", status: "approved", appliedDate: "2026-05-24", approvedBy: "MGR001" },
  { id: "LVE003", employeeId: "EMP003", type: "annual", startDate: "2026-06-20", endDate: "2026-06-24", days: 5, reason: "Personal trip", status: "pending", appliedDate: "2026-05-26", approvedBy: null },
  { id: "LVE004", employeeId: "EMP004", type: "casual", startDate: "2026-05-28", endDate: "2026-05-28", days: 1, reason: "Personal work", status: "pending", appliedDate: "2026-05-27", approvedBy: null },
  { id: "LVE005", employeeId: "EMP005", type: "sick", startDate: "2026-05-26", endDate: "2026-05-26", days: 1, reason: "Feeling unwell", status: "approved", appliedDate: "2026-05-26", approvedBy: "MGR002" },
  { id: "LVE006", employeeId: "EMP001", type: "casual", startDate: "2026-04-15", endDate: "2026-04-15", days: 1, reason: "Bank work", status: "rejected", appliedDate: "2026-04-14", approvedBy: "MGR001" }
];

const TASKS = [
  { id: "TSK001", title: "Implement user authentication module", description: "Build login/logout functionality with JWT tokens and session management.", assignedTo: "EMP001", assignedBy: "MGR001", department: "Engineering", priority: "high", status: "in-progress", dueDate: "2026-06-05", createdDate: "2026-05-15", progress: 65 },
  { id: "TSK002", title: "Design landing page mockups", description: "Create wireframes and high-fidelity designs for the new landing page.", assignedTo: "EMP002", assignedBy: "MGR001", department: "Engineering", priority: "medium", status: "completed", dueDate: "2026-05-25", createdDate: "2026-05-10", progress: 100 },
  { id: "TSK003", title: "Q2 Marketing Campaign Analysis", description: "Analyze the results of the Q2 marketing campaigns and prepare a report.", assignedTo: "EMP003", assignedBy: "MGR002", department: "Marketing", priority: "high", status: "in-progress", dueDate: "2026-06-01", createdDate: "2026-05-18", progress: 40 },
  { id: "TSK004", title: "Monthly financial reconciliation", description: "Reconcile all accounts and prepare the monthly financial statements.", assignedTo: "EMP004", assignedBy: "MGR003", department: "Finance", priority: "high", status: "pending", dueDate: "2026-05-31", createdDate: "2026-05-20", progress: 0 },
  { id: "TSK005", title: "Update employee onboarding docs", description: "Revise the onboarding documentation to reflect recent policy changes.", assignedTo: "EMP005", assignedBy: "MGR002", department: "HR", priority: "low", status: "pending", dueDate: "2026-06-10", createdDate: "2026-05-22", progress: 0 },
  { id: "TSK006", title: "API performance optimization", description: "Profile and optimize slow API endpoints in the user service.", assignedTo: "EMP001", assignedBy: "MGR001", department: "Engineering", priority: "medium", status: "pending", dueDate: "2026-06-15", createdDate: "2026-05-25", progress: 0 }
];
