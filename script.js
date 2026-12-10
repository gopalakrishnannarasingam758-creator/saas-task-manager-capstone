
// SaaS Task Manager - JavaScript

const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const logoutBtn = document.getElementById("logoutBtn");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const welcomeMessage = document.getElementById("welcomeMessage");
const emptyMessage = document.getElementById("emptyMessage");
const submitBtn = document.getElementById("submitBtn");

// Load saved data
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentUser = localStorage.getItem("currentUser") || "";
let editingId = null;

// Save tasks
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Login
loginForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();

  if (!username) return;

  currentUser = username;
  localStorage.setItem("currentUser", currentUser);

  showDashboard();
});

// Show dashboard
function showDashboard() {
  loginSection.hidden = true;
  dashboard.hidden = false;
  logoutBtn.hidden = false;

  welcomeMessage.textContent = "Welcome, " + currentUser + "!";

  renderTasks();
}

// Logout
logoutBtn.addEventListener("click", function() {
  localStorage.removeItem("currentUser");
  currentUser = "";

  dashboard.hidden = true;
  loginSection.hidden = false;
  logoutBtn.hidden = true;
});

// Add or update task
taskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const taskName = taskInput.value.trim();

  if (!taskName) return;

  if (editingId !== null) {
    const task = tasks.find(item => item.id === editingId);

    if (task) {
      task.name = taskName;
      task.priority = priorityInput.value;
    }

    editingId = null;
    submitBtn.textContent = "Add Task";

  } else {
    const newTask = {
      id: Date.now(),
      name: taskName,
      priority: priorityInput.value,
      completed: false
    };

    tasks.push(newTask);
  }

  saveTasks();
  taskForm.reset();
  renderTasks();
});

// Render tasks
function renderTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();
  const status = filterStatus.value;

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.name.toLowerCase().includes(searchText);

    const matchesStatus =
      status === "All" ||
      (status === "Completed" && task.completed) ||
      (status === "Pending" && !task.completed);

    return matchesSearch && matchesStatus;
  });

  filteredTasks.forEach(task => {
    const item = document.createElement("div");
    item.className = "task-item";

    if (task.completed) {
      item.classList.add("completed");
    }

    const details = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = task.name;

    const info = document.createElement("p");
    info.textContent = "Priority: " + task.priority;

    details.append(name, info);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const completeBtn = document.createElement("button");
    completeBtn.textContent = task.completed ? "Undo" : "Complete";

    completeBtn.addEventListener("click", () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";

    editBtn.addEventListener("click", () => {
      taskInput.value = task.name;
      priorityInput.value = task.priority;
      editingId = task.id;
      submitBtn.textContent = "Update Task";
      taskInput.focus();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";

    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    actions.append(completeBtn, editBtn, deleteBtn);
    item.append(details, actions);
    taskList.appendChild(item);
  });

  // Update statistics
  totalTasks.textContent = tasks.length;

  completedTasks.textContent =
    tasks.filter(task => task.completed).length;

  pendingTasks.textContent =
    tasks.filter(task => !task.completed).length;

  emptyMessage.hidden = filteredTasks.length !== 0;
}

// Search and filter
searchInput.addEventListener("input", renderTasks);
filterStatus.addEventListener("change", renderTasks);

// Restore login session
if (currentUser) {
  showDashboard();
} else {
  loginSection.hidden = false;
  dashboard.hidden = true;
  logoutBtn.hidden = true;
}
