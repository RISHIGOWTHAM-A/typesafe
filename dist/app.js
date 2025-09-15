"use strict";
// ----------------------
// Constants
// ----------------------
const STORAGE_KEY = 'todoAppTasks';
const STORAGE_ID_KEY = 'todoAppTaskIdCounter';
// Array of tasks
let tasks = [];
let taskLogs = [];
// Counter for IDs
let taskIdCounter = 0;
// ----------------------
// Storage Functions
// ----------------------
function saveTasksToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        localStorage.setItem(STORAGE_ID_KEY, taskIdCounter.toString());
    }
    catch (error) {
        console.error('Error saving tasks to local storage:', error);
    }
}
function loadTasksFromStorage() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        const savedIdCounter = localStorage.getItem(STORAGE_ID_KEY);
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
        }
        if (savedIdCounter) {
            taskIdCounter = parseInt(savedIdCounter, 10) || 0;
        }
    }
    catch (error) {
        console.error('Error loading tasks from local storage:', error);
        tasks = [];
        taskIdCounter = 0;
    }
}
// ----------------------
// Functions & Generics
// ----------------------
function filterItems(arr, callback) {
    return arr.filter(callback);
}
function addTask(title, priority = "low", notify) {
    const newTask = {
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
function toggleTask(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
        task.completed = !task.completed;
        taskLogs.push([task.id, `Task marked as ${task.completed ? "done" : "todo"}`]);
        saveTasksToStorage();
        renderTasks();
        updateProgress();
    }
}
function editTask(id, newTitle, newPriority) {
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
function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    taskLogs = taskLogs.filter(([taskId]) => taskId !== id);
    saveTasksToStorage();
    renderTasks();
    updateProgress();
}
// ----------------------
// DOM Elements
// ----------------------
const taskInput = document.getElementById("taskInput");
const editModal = document.getElementById("editModal");
const editTaskTitle = document.getElementById("editTaskTitle");
const editTaskPriority = document.getElementById("editTaskPriority");
const saveEditBtn = document.getElementById("saveEdit");
const cancelEditBtn = document.getElementById("cancelEdit");
// Current task being edited
let currentEditId = null;
const priorityInput = document.getElementById("priorityInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const searchInput = document.getElementById("searchInput");
const todoTasks = document.getElementById("todoTasks");
const doneTasks = document.getElementById("doneTasks");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const taskCardTemplate = document.getElementById("taskCardTemplate");
// ----------------------
// Popup Notification
// ----------------------
function showPopup(message, type) {
    const popup = document.createElement("div");
    popup.textContent = message;
    popup.className = `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-3 rounded-lg text-white shadow-lg transition-opacity duration-700 z-50 transform ${type === "success" ? "bg-green-500" : "bg-red-500"}`;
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
function renderTasks() {
    todoTasks.innerHTML = "";
    doneTasks.innerHTML = "";
    const query = searchInput.value.toLowerCase();
    const filteredTasks = filterItems(tasks, (task) => task.title.toLowerCase().includes(query));
    filteredTasks.forEach((task) => {
        const taskEl = taskCardTemplate.content.cloneNode(true);
        const titleEl = taskEl.querySelector(".task-title");
        const badgeEl = taskEl.querySelector(".priority-badge");
        const toggleBtn = taskEl.querySelector(".toggle-btn");
        const deleteBtn = taskEl.querySelector(".delete-btn");
        const editBtn = taskEl.querySelector(".edit-btn");
        titleEl.textContent = task.title;
        badgeEl.textContent = task.priority;
        if (task.priority === "low")
            badgeEl.className = "priority-badge bg-green-500 text-white px-2";
        if (task.priority === "medium")
            badgeEl.className = "priority-badge bg-yellow-500 text-white px-2";
        if (task.priority === "high")
            badgeEl.className = "priority-badge bg-red-500 text-white px-2";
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
        }
        else {
            todoTasks.appendChild(taskEl);
        }
    });
}
function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressBar.style.width = `${percent}%`;
    progressText.textContent = `${percent}%`;
}
// Handle edit modal save
saveEditBtn.addEventListener('click', () => {
    if (!currentEditId)
        return;
    const newTitle = editTaskTitle.value.trim();
    const newPriority = editTaskPriority.value;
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
function handleAddTask() {
    if (taskInput.value.trim()) {
        addTask(taskInput.value, priorityInput.value, true);
        taskInput.value = "";
    }
    else {
        showPopup("⚠️ Task not added. Please enter a task.", "error");
    }
}
addTaskBtn.addEventListener("click", handleAddTask);
taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        handleAddTask();
    }
});
searchInput.addEventListener("input", () => renderTasks());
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
