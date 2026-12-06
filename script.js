// ===== Данные =====
let tasks = [];
let currentFilter = 'all';

// ===== DOM-элементы =====
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCounter = document.getElementById('taskCounter');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterAll = document.getElementById('filterAll');
const filterCompleted = document.getElementById('filterCompleted');
const filterUncompleted = document.getElementById('filterUncompleted');
const burgerBtn = document.getElementById('burgerBtn');
const navMenu = document.getElementById('navMenu');

// Статистика
const statTotal = document.getElementById('statTotal');
const statActive = document.getElementById('statActive');
const statDone = document.getElementById('statDone');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

// ===== Инициализация =====
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  renderTasks();
  updateStats();
  setupEventListeners();
});

// ===== Загрузка / сохранение =====
function loadTasks() {
  const saved = localStorage.getItem('cuteTodoTasks');
  if (saved) {
    try {
      tasks = JSON.parse(saved);
    } catch (e) {
      tasks = [];
    }
  }
}

function saveTasks() {
  localStorage.setItem('cuteTodoTasks', JSON.stringify(tasks));
}

// ===== Создание элемента задачи (DOM) =====
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.completed ? ' completed' : '');
  li.dataset.id = task.id;

  // Чекбокс
  const checkbox = document.createElement('div');
  checkbox.className = 'task-checkbox';
  checkbox.setAttribute('role', 'checkbox');
  checkbox.setAttribute('aria-checked', task.completed);
  checkbox.title = task.completed ? 'Снять отметку' : 'Отметить выполненным';

  // Текст
  const text = document.createElement('span');
  text.className = 'task-text';
  text.textContent = task.text;

  // Кнопка удаления
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-delete';
  deleteBtn.innerHTML = '🗑️';
  deleteBtn.title = 'Удалить';
  deleteBtn.setAttribute('aria-label', 'Удалить задачу');

  // Сборка
  li.appendChild(checkbox);
  li.appendChild(text);
  li.appendChild(deleteBtn);

  // Обработчики
  checkbox.addEventListener('click', () => toggleTask(task.id));
  text.addEventListener('click', () => toggleTask(task.id));
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeTask(task.id, li);
  });

  return li;
}

// ===== Рендер списка =====
function renderTasks() {
  taskList.innerHTML = '';

  const filtered = tasks.filter(task => {
    if (currentFilter === 'completed') return task.completed;
    if (currentFilter === 'uncompleted') return !task.completed;
    return true;
  });

  if (filtered.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');
    filtered.forEach(task => {
      const el = createTaskElement(task);
      taskList.appendChild(el);
    });
  }

  updateCounter();
  updateStats();
}

// ===== Добавление задачи =====
function addTask() {
  const text = taskInput.value.trim();

  if (!text) {
    // Анимация "тряски", если пусто
    addTaskBtn.classList.add('shake');
    taskInput.focus();
    setTimeout(() => addTaskBtn.classList.remove('shake'), 400);
    return;
  }

  const newTask = {
    id: Date.now().toString(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask); // новые сверху
  saveTasks();
  taskInput.value = '';
  taskInput.focus();
  renderTasks();
}

// ===== Переключение статуса =====
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

// ===== Удаление =====
function removeTask(id, element) {
  element.classList.add('removing');
  setTimeout(() => {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }, 280);
}

// ===== Очистка выполненных =====
function clearCompleted() {
  const hasCompleted = tasks.some(t => t.completed);
  if (!hasCompleted) return;

  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
}

// ===== Счётчик =====
function updateCounter() {
  const total = tasks.length;
  const word = getTaskWord(total);
  taskCounter.textContent = `${total} ${word}`;

  const hasCompleted = tasks.some(t => t.completed);
  clearCompletedBtn.disabled = !hasCompleted;
}

function getTaskWord(n) {
  const last = n % 10;
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return 'задач';
  if (last === 1) return 'задача';
  if (last >= 2 && last <= 4) return 'задачи';
  return 'задач';
}

// ===== Статистика =====
function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const active = total - done;

  statTotal.textContent = total;
  statActive.textContent = active;
  statDone.textContent = done;

  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  progressFill.style.width = percent + '%';
  progressText.textContent = percent + '%';
}

// ===== Фильтры =====
function setFilter(filter) {
  currentFilter = filter;

  // Активная кнопка
  [filterAll, filterCompleted, filterUncompleted].forEach(btn => {
    btn.classList.remove('active');
  });

  if (filter === 'all') filterAll.classList.add('active');
  if (filter === 'completed') filterCompleted.classList.add('active');
  if (filter === 'uncompleted') filterUncompleted.classList.add('active');

  renderTasks();
}

// ===== Бургер-меню =====
function toggleMenu() {
  burgerBtn.classList.toggle('active');
  navMenu.classList.toggle('open');
}

// ===== Навигация =====
function setupNavLinks() {
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Закрываем меню на мобильном
      if (navMenu.classList.contains('open')) {
        toggleMenu();
      }
    });
  });
}

// ===== Все обработчики =====
function setupEventListeners() {
  // Добавление
  addTaskBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
  });

  // Фильтры
  filterAll.addEventListener('click', () => setFilter('all'));
  filterCompleted.addEventListener('click', () => setFilter('completed'));
  filterUncompleted.addEventListener('click', () => setFilter('uncompleted'));

  // Очистка
  clearCompletedBtn.addEventListener('click', clearCompleted);

  // Бургер
  burgerBtn.addEventListener('click', toggleMenu);

  // Навигация
  setupNavLinks();

  // Закрытие меню при клике вне
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') &&
        !navMenu.contains(e.target) &&
        !burgerBtn.contains(e.target)) {
      toggleMenu();
    }
  });
}
