// ----------------------
// Constants
// ----------------------
const STORAGE_KEY = 'todoAppTasks';
const STORAGE_ID_KEY = 'todoAppTaskIdCounter';

// ----------------------
// Basic Types & Interfaces
// ----------------------
type Priority = "low" | "medium" | "high";

interface Task {
  id: number;
  title: string;
  priority: Priority;
  completed: boolean;
}

// Tuple example: [taskId, statusMessage]
type TaskLog = [number, string];

// Array of tasks
let tasks: Task[] = [];
let taskLogs: TaskLog[] = [];

// Counter for IDs
let taskIdCounter: number = 0;

// ----------------------
// Storage Functions
// ----------------------
function saveTasksToStorage(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    localStorage.setItem(STORAGE_ID_KEY, taskIdCounter.toString());
  } catch (error) {
    console.error('Error saving tasks to local storage:', error);
  }
}

function loadTasksFromStorage(): void {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    const savedIdCounter = localStorage.getItem(STORAGE_ID_KEY);

    if (savedTasks) {
      tasks = JSON.parse(savedTasks);
    }

    if (savedIdCounter) {
      taskIdCounter = parseInt(savedIdCounter, 10) || 0;
    }
  } catch (error) {
    console.error('Error loading tasks from local storage:', error);
    tasks = [];
    taskIdCounter = 0;
  }
}

// ----------------------
// Functions & Generics
// ----------------------
function filterItems<T>(arr: T[], callback: (item: T) => boolean): T[] {
  return arr.filter(callback);
}

function addTask(title: string, priority: Priority = "low", notify?: boolean): void {
  const newTask: Task = {
    id: ++taskIdCounter,
    title,
    priority,
    completed: false,
  };
  tasks.push(newTask);
  taskLogs.push([newTask.id, "Task created"]);
  saveTasksToStorage();

  if (notify) {
    showPopup(`✅ Task added: "${title}"`, "success");
  }

  renderTasks();
  updateProgress();
}

function toggleTask(id: number): void {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    taskLogs.push([task.id, `Task marked as ${task.completed ? "done" : "todo"}`]);
    saveTasksToStorage();
    renderTasks();
    updateProgress();
  }
}

function editTask(id: number, newTitle: string, newPriority: Priority): void {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.title = newTitle;
    task.priority = newPriority;
    taskLogs.push([task.id, `Task updated`]);
    saveTasksToStorage();
    renderTasks();
    showPopup("Task updated successfully!", "success");
  }
}

function deleteTask(id: number): void {
  tasks = tasks.filter((task) => task.id !== id);
  taskLogs = taskLogs.filter(([taskId]) => taskId !== id);
  saveTasksToStorage();
  renderTasks();
  updateProgress();
}

// ----------------------
// DOM Elements
// ----------------------
const taskInput = document.getElementById("taskInput") as HTMLInputElement;
const editModal = document.getElementById("editModal") as HTMLDivElement;
const editTaskTitle = document.getElementById("editTaskTitle") as HTMLInputElement;
const editTaskPriority = document.getElementById("editTaskPriority") as HTMLSelectElement;
const saveEditBtn = document.getElementById("saveEdit") as HTMLButtonElement;
const cancelEditBtn = document.getElementById("cancelEdit") as HTMLButtonElement;

// Current task being edited
let currentEditId: number | null = null;
const priorityInput = document.getElementById("priorityInput") as HTMLSelectElement;
const addTaskBtn = document.getElementById("addTaskBtn") as HTMLButtonElement;
const searchInput = document.getElementById("searchInput") as HTMLInputElement;

const todoTasks = document.getElementById("todoTasks") as HTMLElement;
const doneTasks = document.getElementById("doneTasks") as HTMLElement;

const progressBar = document.getElementById("progressBar") as HTMLElement;
const progressText = document.getElementById("progressText") as HTMLElement;

const taskCardTemplate = document.getElementById("taskCardTemplate") as HTMLTemplateElement;

// ----------------------
// Popup Notification
// ----------------------
function showPopup(message: string, type: "success" | "error"): void {
  const popup = document.createElement("div");
  popup.textContent = message;

  popup.className = `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-3 rounded-lg text-white shadow-lg transition-opacity duration-700 z-50 transform ${
    type === "success" ? "bg-green-500" : "bg-red-500"
  }`;

  document.body.appendChild(popup);

  setTimeout(() => {
    popup.style.opacity = "0";
  }, 1500);

  setTimeout(() => {
    popup.remove();
  }, 2200);
}

// ----------------------
// Rendering Functions
// ----------------------
function renderTasks(): void {
  todoTasks.innerHTML = "";
  doneTasks.innerHTML = "";

  const query: string = searchInput.value.toLowerCase();
  const filteredTasks = filterItems(tasks, (task) =>
    task.title.toLowerCase().includes(query)
  );

  filteredTasks.forEach((task) => {
    const taskEl = taskCardTemplate.content.cloneNode(true) as HTMLElement;

    const titleEl = taskEl.querySelector(".task-title") as HTMLElement;
    const badgeEl = taskEl.querySelector(".priority-badge") as HTMLElement;
    const toggleBtn = taskEl.querySelector(".toggle-btn") as HTMLButtonElement;
    const deleteBtn = taskEl.querySelector(".delete-btn") as HTMLButtonElement;
    const editBtn = taskEl.querySelector(".edit-btn") as HTMLButtonElement;

    titleEl.textContent = task.title;
    badgeEl.textContent = task.priority;

    if (task.priority === "low") badgeEl.className = "priority-badge bg-green-500 text-white px-2";
    if (task.priority === "medium") badgeEl.className = "priority-badge bg-yellow-500 text-white px-2";
    if (task.priority === "high") badgeEl.className = "priority-badge bg-red-500 text-white px-2";

    toggleBtn.textContent = task.completed ? "Undo" : "Done";
    toggleBtn.onclick = () => toggleTask(task.id);

    deleteBtn.onclick = () => deleteTask(task.id);
    
    editBtn.onclick = () => {
      currentEditId = task.id;
      editTaskTitle.value = task.title;
      editTaskPriority.value = task.priority;
      editModal.classList.remove('hidden');
    };

    if (task.completed) {
      doneTasks.appendChild(taskEl);
    } else {
      todoTasks.appendChild(taskEl);
    }
  });
}

function updateProgress(): void {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressBar.style.width = `${percent}%`;
  progressText.textContent = `${percent}%`;
}

// Handle edit modal save
saveEditBtn.addEventListener('click', () => {
  if (!currentEditId) return;
  
  const newTitle = editTaskTitle.value.trim();
  const newPriority = editTaskPriority.value as Priority;
  
  if (newTitle) {
    editTask(currentEditId, newTitle, newPriority);
    editModal.classList.add('hidden');
    currentEditId = null;
  }
});

// Handle edit modal cancel
cancelEditBtn.addEventListener('click', () => {
  editModal.classList.add('hidden');
  currentEditId = null;
});

// Close modal when clicking outside
editModal.addEventListener('click', (e) => {
  if (e.target === editModal) {
    editModal.classList.add('hidden');
    currentEditId = null;
  }
});

// ----------------------
// Initialize the app
// ----------------------
// Load tasks from local storage when the app starts
loadTasksFromStorage();
renderTasks();
updateProgress();

// ----------------------
// Event Listeners
// ----------------------
function handleAddTask(): void {
  if (taskInput.value.trim()) {
    addTask(taskInput.value, priorityInput.value as Priority, true);
    taskInput.value = "";
  } else {
    showPopup("⚠️ Task not added. Please enter a task.", "error");
  }
}

addTaskBtn.addEventListener("click", handleAddTask);

taskInput.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Enter") {
    handleAddTask();
  }
});

searchInput.addEventListener("input", () => renderTasks());

// ----------------------
// tsParticles Falling Effect
// ----------------------
declare const tsParticles: any;

document.addEventListener("DOMContentLoaded", () => {
  if (typeof tsParticles !== "undefined") {
    tsParticles.load("tsparticles", {
      background: {
        color: "transparent",
      },
      particles: {
        number: {
          value: 60,
          density: { enable: true, area: 800 },
        },
        color: {
          value: ["#ff3c7e", "#00f5d4", "#f9c74f", "#90be6d", "#577590"],
        },
        shape: {
          type: ["circle", "square", "triangle"],
        },
        opacity: {
          value: 0.7,
        },
        size: {
          value: { min: 4, max: 10 },
          random: true,
        },
        move: {
          enable: true,
          direction: "bottom", // ⬇️ Only moves downward
          speed: { min: 1, max: 4 }, // Different speeds for variety
          straight: true,
          outModes: {
            default: "out", // Disappears when out of screen
          },
        },
      },
      interactivity: {
        events: {
          onHover: { enable: true, mode: "bubble" },
        },
        modes: {
          bubble: {
            distance: 150,
            size: 12,
            opacity: 1,
          },
        },
      },
      detectRetina: true,
    });
  }
});
