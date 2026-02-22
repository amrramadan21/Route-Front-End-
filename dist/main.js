"use strict";
// ===== DOM Elements =====
const modal = document.getElementById("modal");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");
const addTaskBtn = document.getElementById("addTaskBtn");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const charCount = document.getElementById("charCount");
const todoContainer = document.getElementById("todoTasks");
const progressContainer = document.getElementById("progressTasks");
const doneContainer = document.getElementById("doneTasks");
const todoCount = document.getElementById("todoCount");
const progressCount = document.getElementById("progressCount");
const doneCount = document.getElementById("doneCount");
// ===== State =====
let tasks = loadTasks();
// ===== Character Counter =====
descriptionInput.addEventListener("input", () => {
    charCount.textContent = descriptionInput.value.length.toString();
});
// ===== Modal Logic =====
openModalBtn.addEventListener("click", () => {
    modal.classList.remove("hidden");
});
const closeModal = () => {
    modal.classList.add("hidden");
    clearForm();
};
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
// Close modal when clicking outside
modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeModal();
    }
});
// ===== Add Task (WITH Priority & Due Date) =====
addTaskBtn.addEventListener("click", () => {
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const priority = priorityInput.value;
    const dueDate = dueDateInput.value;
    if (!title) {
        alert("Task title is required!");
        return;
    }
    const newTask = {
        id: Date.now().toString(),
        title,
        description,
        priority,
        dueDate,
        status: "todo",
    };
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    closeModal();
});
// ===== Render Tasks =====
function renderTasks() {
    todoContainer.innerHTML = "";
    progressContainer.innerHTML = "";
    doneContainer.innerHTML = "";
    let todo = 0;
    let progress = 0;
    let done = 0;
    tasks.forEach((task) => {
        const taskCard = createTaskCard(task);
        if (task.status === "todo") {
            todoContainer.appendChild(taskCard);
            todo++;
        }
        else if (task.status === "progress") {
            progressContainer.appendChild(taskCard);
            progress++;
        }
        else {
            doneContainer.appendChild(taskCard);
            done++;
        }
    });
    todoCount.textContent = `${todo} task${todo !== 1 ? "s" : ""}`;
    progressCount.textContent = `${progress} task${progress !== 1 ? "s" : ""}`;
    doneCount.textContent = `${done} task${done !== 1 ? "s" : ""}`;
}
// ===== Priority Badge Color =====
function getPriorityBadge(priority) {
    if (priority === "high")
        return `<span class="badge bg-danger">High</span>`;
    if (priority === "medium")
        return `<span class="badge bg-warning text-dark">Medium</span>`;
    return `<span class="badge bg-primary">Low</span>`;
}
// ===== Create Task Card (UPDATED DESIGN) =====
function createTaskCard(task) {
    const card = document.createElement("div");
    card.className = "task-card";
    const dueDateHtml = task.dueDate
        ? `<div class="text-muted small mt-1">
         <i class="bi bi-calendar3"></i> ${task.dueDate}
       </div>`
        : "";
    card.innerHTML = `
    <div class="d-flex justify-content-between align-items-center">
      <small class="text-muted">#${task.id.slice(-3)}</small>
      ${getPriorityBadge(task.priority)}
    </div>

    <h4 class="mt-2">${task.title}</h4>
    <p>${task.description || ""}</p>

    ${dueDateHtml}

    <div class="task-footer">
      ${task.status === "todo"
        ? `<button class="start-btn" data-id="${task.id}">
               <i class="bi bi-play-fill"></i> Start
             </button>`
        : ""}

      ${task.status !== "done"
        ? `<button class="complete-btn" data-id="${task.id}">
               <i class="bi bi-check-lg"></i> Complete
             </button>`
        : ""}

      <button class="delete-btn btn btn-sm btn-outline-danger" data-id="${task.id}">
        <i class="bi bi-trash"></i>
      </button>
    </div>
  `;
    const startBtn = card.querySelector(".start-btn");
    if (startBtn) {
        startBtn.addEventListener("click", () => moveToProgress(task.id));
    }
    const completeBtn = card.querySelector(".complete-btn");
    if (completeBtn) {
        completeBtn.addEventListener("click", () => moveToDone(task.id));
    }
    const deleteBtn = card.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", () => deleteTask(task.id));
    return card;
}
// ===== Task Actions =====
function moveToProgress(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
        task.status = "progress";
        saveTasks();
        renderTasks();
    }
}
function moveToDone(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) {
        task.status = "done";
        saveTasks();
        renderTasks();
    }
}
function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
}
// ===== LocalStorage =====
function saveTasks() {
    localStorage.setItem("kanban_tasks", JSON.stringify(tasks));
}
function loadTasks() {
    const data = localStorage.getItem("kanban_tasks");
    return data ? JSON.parse(data) : [];
}
// ===== Helpers =====
function clearForm() {
    titleInput.value = "";
    descriptionInput.value = "";
    priorityInput.value = "medium";
    dueDateInput.value = "";
    charCount.textContent = "0";
}
// Initial Render
renderTasks();
//# sourceMappingURL=main.js.map