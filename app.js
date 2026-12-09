// Orbit Tasks — task state, rendering, and LocalStorage persistence.
"use strict";

const STORAGE_KEY = "orbitTasks";
let tasks = loadTasks();
let currentFilter = "all";
let toastTimer;

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const clearCompletedButton = document.getElementById("clearCompleted");
const toast = document.getElementById("toast");

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    // Validate saved records so unexpected/corrupt data cannot break rendering.
    return parsed
      .filter(item => item && (typeof item.id === "string" || typeof item.id === "number")
        && typeof item.text === "string" && typeof item.done === "boolean")
      .map(item => ({ id: item.id, text: item.text.slice(0, 120), done: item.done }));
  } catch (error) {
    console.warn("Orbit Tasks could not read saved data. Starting with an empty list.", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Orbit Tasks could not save data:", error);
    showToast("Couldn't save changes in this browser.");
  }
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter(task => !task.done);
  if (currentFilter === "done") return tasks.filter(task => task.done);
  return tasks;
}

function renderTasks() {
  taskList.replaceChildren();

  getVisibleTasks().forEach((task, index) => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " is-done" : ""}`;
    item.dataset.id = String(task.id);
    item.style.animationDelay = `${Math.min(index * 35, 210)}ms`;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "task-check";
    toggle.dataset.action = "toggle";
    toggle.setAttribute("aria-label", task.done ? `Mark ${task.text} active` : `Complete ${task.text}`);
    toggle.textContent = task.done ? "✓" : "";

    const label = document.createElement("span");
    label.className = "task-text";
    label.textContent = task.text; // Safe: never inject user text with innerHTML.

    const meta = document.createElement("span");
    meta.className = "task-meta";
    meta.textContent = task.done ? "COMPLETED" : "IN YOUR ORBIT";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-delete";
    remove.dataset.action = "delete";
    remove.setAttribute("aria-label", `Delete ${task.text}`);
    remove.title = "Delete task";
    remove.textContent = "×";

    item.append(toggle, label, meta, remove);
    taskList.append(item);
  });

  const total = tasks.length;
  const completed = tasks.filter(task => task.done).length;
  const remaining = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("remainingCount").textContent = remaining;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressFill").style.width = `${percent}%`;
  document.getElementById("progressFraction").textContent = `${completed} of ${total} done`;
  document.getElementById("progressMessage").textContent =
    total === 0 ? "Add a task to get your day moving." :
    percent === 100 ? "Orbit complete. You absolutely nailed it!" :
    percent >= 60 ? "You're building some serious momentum." :
    "Every completed task moves you forward.";

  document.getElementById("allCount").textContent = total;
  document.getElementById("activeCount").textContent = remaining;
  document.getElementById("doneCount").textContent = completed;
  document.getElementById("allNavCount").textContent = total;
  document.getElementById("activeNavCount").textContent = remaining;
  document.getElementById("doneNavCount").textContent = completed;
  document.getElementById("listLabel").textContent =
    currentFilter === "all" ? "ALL TASKS" : currentFilter === "active" ? "ACTIVE TASKS" : "COMPLETED TASKS";

  document.querySelectorAll("[data-filter]").forEach(button => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("selected", selected);
    button.classList.toggle("active", selected && button.classList.contains("nav-item"));
    if (button.classList.contains("filter-tab")) button.setAttribute("aria-pressed", String(selected));
  });

  const visibleCount = getVisibleTasks().length;
  emptyState.hidden = visibleCount !== 0;
  taskList.hidden = visibleCount === 0;
  if (tasks.length === 0) {
    document.getElementById("emptyTitle").textContent = "Your orbit is clear.";
    document.getElementById("emptyCopy").textContent = "Add your first task above and turn your plans into progress.";
  } else if (currentFilter === "active" && visibleCount === 0) {
    document.getElementById("emptyTitle").textContent = "Nothing left in progress.";
    document.getElementById("emptyCopy").textContent = "Everything is complete. Enjoy that feeling!";
  } else {
    document.getElementById("emptyTitle").textContent = "No completed tasks yet.";
    document.getElementById("emptyCopy").textContent = "Finish a task and it will appear here.";
  }
  clearCompletedButton.disabled = completed === 0;
  clearCompletedButton.style.opacity = completed === 0 ? ".42" : "1";
}

function addTask(text) {
  tasks.unshift({ id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, done: false });
  saveTasks();
  renderTasks();
  showToast("Task added to your orbit ✦");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2300);
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    document.getElementById("formHint").textContent = "Give your task a name before adding it.";
    document.getElementById("formHint").style.color = "#ff9bad";
    return;
  }
  addTask(text);
  taskInput.value = "";
  document.getElementById("formHint").textContent = "TIP: Press ENTER to quickly add a task.";
  document.getElementById("formHint").style.color = "";
  taskInput.focus();
});

// Event delegation: one click listener handles every task's Done and Delete actions.
taskList.addEventListener("click", event => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;
  const item = actionButton.closest("li[data-id]");
  if (!item) return;
  const id = item.dataset.id;
  const task = tasks.find(entry => String(entry.id) === id);
  if (!task) return;

  if (actionButton.dataset.action === "toggle") {
    task.done = !task.done;
    showToast(task.done ? "Nice work — task completed!" : "Task moved back to active.");
  } else if (actionButton.dataset.action === "delete") {
    tasks = tasks.filter(entry => String(entry.id) !== id);
    showToast("Task removed.");
  }
  saveTasks();
  renderTasks();
});

function changeFilter(filter) {
  currentFilter = filter;
  renderTasks();
}
document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => changeFilter(button.dataset.filter));
});

clearCompletedButton.addEventListener("click", () => {
  const completedCount = tasks.filter(task => task.done).length;
  if (!completedCount) return;
  tasks = tasks.filter(task => !task.done);
  saveTasks();
  renderTasks();
  showToast(`${completedCount} completed task${completedCount === 1 ? "" : "s"} cleared.`);
});

const today = new Date();
document.getElementById("todayLabel").textContent = today.toLocaleDateString(undefined, {
  weekday: "long", month: "long", day: "numeric"
}).toUpperCase();
document.querySelector(".footer-year").textContent = `© ${today.getFullYear()}`;

renderTasks();
