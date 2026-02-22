interface Task {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  dueDate: string;
  status: "todo" | "progress" | "done";
}

// ===== DOM Elements =====
const modal = document.getElementById("modal") as HTMLDivElement;
const openModalBtn = document.getElementById("openModalBtn") as HTMLButtonElement;
const closeModalBtn = document.getElementById("closeModalBtn") as HTMLButtonElement;
const cancelBtn = document.getElementById("cancelBtn") as HTMLButtonElement;
const addTaskBtn = document.getElementById("addTaskBtn") as HTMLButtonElement;

const titleInput = document.getElementById("title") as HTMLInputElement;
const descriptionInput = document.getElementById("description") as HTMLTextAreaElement;
const priorityInput = document.getElementById("priority") as HTMLSelectElement;
const dueDateInput = document.getElementById("dueDate") as HTMLInputElement;
const charCount = document.getElementById("charCount") as HTMLSpanElement;

const todoContainer = document.getElementById("todoTasks") as HTMLDivElement;
const progressContainer = document.getElementById("progressTasks") as HTMLDivElement;
const doneContainer = document.getElementById("doneTasks") as HTMLDivElement;

const todoCount = document.getElementById("todoCount") as HTMLSpanElement;
const progressCount = document.getElementById("progressCount") as HTMLSpanElement;
const doneCount = document.getElementById("doneCount") as HTMLSpanElement;

// ===== State =====
let tasks: Task[] = loadTasks();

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
modal.addEventListener("click", (e: MouseEvent) => {
  if (e.target === modal) {
    closeModal();
  }
});

// ===== Add Task (WITH Priority & Due Date) =====
addTaskBtn.addEventListener("click", () => {
  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const priority = priorityInput.value as "low" | "medium" | "high";
  const dueDate = dueDateInput.value;

  if (!title) {
    alert("Task title is required!");
    return;
  }

  const newTask: Task = {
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
function renderTasks(): void {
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
    } else if (task.status === "progress") {
      progressContainer.appendChild(taskCard);
      progress++;
    } else {
      doneContainer.appendChild(taskCard);
      done++;
    }
  });

  todoCount.textContent = `${todo} task${todo !== 1 ? "s" : ""}`;
  progressCount.textContent = `${progress} task${progress !== 1 ? "s" : ""}`;
  doneCount.textContent = `${done} task${done !== 1 ? "s" : ""}`;
}

// ===== Priority Badge Color =====
function getPriorityBadge(priority: string): string {
  if (priority === "high") return `<span class="badge bg-danger">High</span>`;
  if (priority === "medium") return `<span class="badge bg-warning text-dark">Medium</span>`;
  return `<span class="badge bg-primary">Low</span>`;
}

// ===== Create Task Card (UPDATED DESIGN) =====
function createTaskCard(task: Task): HTMLDivElement {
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
      ${
        task.status === "todo"
          ? `<button class="start-btn" data-id="${task.id}">
               <i class="bi bi-play-fill"></i> Start
             </button>`
          : ""
      }

      ${
        task.status !== "done"
          ? `<button class="complete-btn" data-id="${task.id}">
               <i class="bi bi-check-lg"></i> Complete
             </button>`
          : ""
      }

      <button class="delete-btn btn btn-sm btn-outline-danger" data-id="${task.id}">
        <i class="bi bi-trash"></i>
      </button>
    </div>
  `;

  const startBtn = card.querySelector(".start-btn") as HTMLButtonElement | null;
  if (startBtn) {
    startBtn.addEventListener("click", () => moveToProgress(task.id));
  }

  const completeBtn = card.querySelector(".complete-btn") as HTMLButtonElement | null;
  if (completeBtn) {
    completeBtn.addEventListener("click", () => moveToDone(task.id));
  }

  const deleteBtn = card.querySelector(".delete-btn") as HTMLButtonElement;
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  return card;
}

// ===== Task Actions =====
function moveToProgress(id: string): void {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.status = "progress";
    saveTasks();
    renderTasks();
  }
}

function moveToDone(id: string): void {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.status = "done";
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id: string): void {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

// ===== LocalStorage =====
function saveTasks(): void {
  localStorage.setItem("kanban_tasks", JSON.stringify(tasks));
}

function loadTasks(): Task[] {
  const data = localStorage.getItem("kanban_tasks");
  return data ? JSON.parse(data) : [];
}

// ===== Helpers =====
function clearForm(): void {
  titleInput.value = "";
  descriptionInput.value = "";
  priorityInput.value = "medium";
  dueDateInput.value = "";
  charCount.textContent = "0";
}

// Initial Render
renderTasks();