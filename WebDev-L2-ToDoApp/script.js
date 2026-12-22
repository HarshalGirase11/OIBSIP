
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");

const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const pendingEmpty = document.getElementById("pendingEmpty");
const completedEmpty = document.getElementById("completedEmpty");

let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    tasks.push(task);

    taskInput.value = "";

    saveTasks();
    displayTasks();
}

function displayTasks() {
    pendingTasks.replaceChildren();
    completedTasks.replaceChildren();

    const pending = tasks.filter(task => !task.completed);
    const completed = tasks.filter(task => task.completed);

    pendingCount.textContent = pending.length;
    completedCount.textContent = completed.length;

    pendingEmpty.style.display = pending.length === 0 ? "block" : "none";
    completedEmpty.style.display = completed.length === 0 ? "block" : "none";

    pending.forEach(task => {
        createTaskElement(task, pendingTasks);
    });

    completed.forEach(task => {
        createTaskElement(task, completedTasks);
    });
}

function createTaskElement(task, list) {
    const li = document.createElement("li");

    if (task.completed) {
        li.classList.add("completed");
    }

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const completeBtn = document.createElement("button");
    completeBtn.className = "complete-btn";
    completeBtn.textContent = task.completed ? "Undo" : "Complete";

    completeBtn.addEventListener("click", () => {
        task.completed = !task.completed;
        saveTasks();
        displayTasks();
    });

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";

    editBtn.addEventListener("click", () => {
        const updatedText = prompt("Edit your task:", task.text);

        if (updatedText === null) return;

        if (updatedText.trim() === "") {
            alert("Task cannot be empty!");
            return;
        }

        task.text = updatedText.trim();
        saveTasks();
        displayTasks();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", () => {
        const confirmDelete = confirm("Are you sure you want to delete this task?");

        if (confirmDelete) {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            displayTasks();
        }
    });

    actions.append(completeBtn, editBtn, deleteBtn);
    li.append(span, actions);
    list.appendChild(li);
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

displayTasks();
