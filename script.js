// Select DOM Elements
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('theme-toggle');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressText = document.getElementById('progress-text');
const totalTasksElem = document.getElementById('total-tasks');
const exportBtn = document.getElementById('export-csv-btn');

// Modal Elements
const modal = document.getElementById('confirmation-modal');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const cancelDeleteBtn = document.getElementById('cancel-delete');

let tasks = [];
let taskToDeleteId = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadTheme();
    renderTasks();
});

// Event Listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});
searchInput.addEventListener('input', (e) => filterTasks(e.target.value));
themeToggle.addEventListener('click', toggleTheme);
exportBtn.addEventListener('click', exportToCSV);

// Modal Listeners
cancelDeleteBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
    taskToDeleteId = null;
});

confirmDeleteBtn.addEventListener('click', () => {
    if (taskToDeleteId) {
        tasks = tasks.filter(t => t.id !== taskToDeleteId);
        saveTasks();
        renderTasks();
        modal.classList.add('hidden');
        taskToDeleteId = null;
    }
});

// Functions

function addTask() {
    const text = taskInput.value.trim();
    if (text === '') return;

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask); // Add to top
    saveTasks();
    renderTasks();
    taskInput.value = '';
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
}

function loadTasks() {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    updateStats();
}

function renderTasks(filterText = '') {
    taskList.innerHTML = '';
    
    // Filter logic
    const filteredTasks = tasks.filter(task => 
        task.text.toLowerCase().includes(filterText.toLowerCase())
    );

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<li style="text-align: center; color: var(--text-secondary); margin-top: 20px;">No tasks found</li>';
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="task-content">
                <div class="custom-checkbox" onclick="toggleComplete(${task.id})">
                    <i class="fas fa-check"></i>
                </div>
                <!-- Use contenteditable for instant inline editing -->
                <span class="task-text" contenteditable="true" onblur="updateTaskText(${task.id}, this)">${escapeHtml(task.text)}</span>
            </div>
            <div class="task-actions">
                <button class="action-btn delete-btn" onclick="initiateDelete(${task.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        taskList.appendChild(li);
    });
}

function toggleComplete(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveTasks();
    renderTasks(searchInput.value);
}

function updateTaskText(id, element) {
    const newText = element.innerText.trim();
    if (newText === '') {
        // Revert if empty, or delete? Let's just revert logic for now or reload
        renderTasks(); 
        return;
    }

    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, text: newText };
        }
        return task;
    });
    saveTasks();
}

function initiateDelete(id) {
    taskToDeleteId = id;
    modal.classList.remove('hidden');
}

function filterTasks(text) {
    renderTasks(text);
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    
    totalTasksElem.innerText = total;

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressText.innerText = `${percentage}%`;
    progressBarFill.style.width = `${percentage}%`;
}

// Theme Handling
function toggleTheme() {
    const body = document.body;
    const isDark = body.getAttribute('data-theme') === 'dark';
    
    if (isDark) {
        body.removeAttribute('data-theme');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', 'light');
    } else {
        body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('theme', 'dark');
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    // Check local storage or system preference
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
}

function exportToCSV() {
    if (tasks.length === 0) {
        alert("No tasks to export!");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Task,Status,Created At\n";

    tasks.forEach(task => {
        const status = task.completed ? "Completed" : "Pending";
        // Escape quotes
        const safeText = task.text.replace(/"/g, '""'); 
        csvContent += `${task.id},"${safeText}",${status},${task.createdAt}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "my_tasks.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Utility
function escapeHtml(text) {
    if (!text) return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
