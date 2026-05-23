// Personal Dashboard - Application Logic

// =============================================================================
// Greetings Module
// =============================================================================

/**
 * Formats a Date object into HH:MM string (24-hour format).
 * @param {Date} date
 * @returns {string} e.g. "09:05"
 */
function formatTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Formats a Date object into a full Indonesian date string.
 * @param {Date} date
 * @returns {string} e.g. "Senin, 26 Mei 2025"
 */
function formatDate(date) {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Returns the appropriate greeting based on the hour (0–23).
 * @param {number} hour - Integer in range [0, 23]
 * @returns {string}
 */
function getGreeting(hour) {
  if (hour >= 5 && hour <= 11) return 'Selamat Pagi';
  if (hour >= 12 && hour <= 14) return 'Selamat Siang';
  if (hour >= 15 && hour <= 17) return 'Selamat Sore';
  return 'Selamat Malam'; // 0–4 and 18–23
}

/**
 * Updates the Greetings Widget DOM elements with the current time, date, and greeting.
 */
function updateGreetings() {
  const now = new Date();
  const clockEl = document.getElementById('clock');
  const dateEl = document.getElementById('date');
  const greetingEl = document.getElementById('greeting');

  if (clockEl) clockEl.textContent = formatTime(now);
  if (dateEl) dateEl.textContent = formatDate(now);
  if (greetingEl) greetingEl.textContent = getGreeting(now.getHours());
}

/**
 * Initializes the Greetings Widget: updates immediately then refreshes every second.
 */
function initGreetings() {
  updateGreetings();
  setInterval(updateGreetings, 1000);
}

// =============================================================================
// Timer Module
// =============================================================================

/** @type {number} Remaining seconds on the timer (default: 25 minutes) */
let timerSeconds = 1500;

/** @type {boolean} Whether the timer is currently counting down */
let timerRunning = false;

/** @type {number|null} setInterval reference ID */
let timerInterval = null;

/**
 * Formats a number of seconds into a MM:SS string.
 * @param {number} seconds - Non-negative integer
 * @returns {string} e.g. "25:00", "04:59"
 */
function formatTimerDisplay(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Updates the disabled state of the Start and Stop buttons to reflect
 * the current running state of the timer.
 * - Start is disabled while timer is running.
 * - Stop is disabled while timer is not running.
 */
function updateTimerButtons() {
  const startBtn = document.getElementById('timer-start');
  const stopBtn = document.getElementById('timer-stop');
  if (startBtn) startBtn.disabled = timerRunning;
  if (stopBtn) stopBtn.disabled = !timerRunning;
}

/**
 * Called every second while the timer is running.
 * Decrements timerSeconds, updates the display, and stops the timer
 * with a notification when 00:00 is reached.
 */
function tickTimer() {
  if (timerSeconds <= 0) {
    // Safety guard: stop and notify if somehow called at 0
    stopTimer();
    alert('Sesi fokus selesai! Waktunya istirahat.');
    return;
  }

  timerSeconds -= 1;

  const display = document.getElementById('timer-display');
  if (display) display.textContent = formatTimerDisplay(timerSeconds);

  if (timerSeconds <= 0) {
    stopTimer();
    alert('Sesi fokus selesai! Waktunya istirahat.');
  }
}

/**
 * Starts the countdown from the current timerSeconds value.
 * Does nothing if the timer is already running.
 */
function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  updateTimerButtons();
  timerInterval = setInterval(tickTimer, 1000);
}

/**
 * Stops the countdown and preserves the current timerSeconds value.
 */
function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerRunning = false;
  updateTimerButtons();
}

/**
 * Stops the countdown and resets timerSeconds to 1500 (25:00).
 */
function resetTimer() {
  stopTimer();
  timerSeconds = 1500;
  const display = document.getElementById('timer-display');
  if (display) display.textContent = formatTimerDisplay(timerSeconds);
}

/**
 * Initializes the Timer Widget: attaches button event listeners and
 * renders the initial 25:00 display.
 */
function initTimer() {
  const display = document.getElementById('timer-display');
  if (display) display.textContent = formatTimerDisplay(timerSeconds);

  updateTimerButtons();

  const startBtn = document.getElementById('timer-start');
  const stopBtn = document.getElementById('timer-stop');
  const resetBtn = document.getElementById('timer-reset');

  if (startBtn) startBtn.addEventListener('click', startTimer);
  if (stopBtn) stopBtn.addEventListener('click', stopTimer);
  if (resetBtn) resetBtn.addEventListener('click', resetTimer);
}

// =============================================================================
// Todo Module
// =============================================================================

/** @type {Array<{id: string, text: string, completed: boolean}>} In-memory task store */
let tasks = [];

/**
 * Loads tasks from LocalStorage into the in-memory `tasks` array.
 * Parses JSON safely; returns an empty array on failure.
 * @returns {Array<{id: string, text: string, completed: boolean}>}
 */
function loadTasks() {
  try {
    const raw = localStorage.getItem('dashboard_tasks');
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
  return tasks;
}

/**
 * Persists the given tasks array to LocalStorage as a JSON string.
 * @param {Array<{id: string, text: string, completed: boolean}>} tasksToSave
 */
function saveTasks(tasksToSave) {
  localStorage.setItem('dashboard_tasks', JSON.stringify(tasksToSave));
}

/**
 * Adds a new task with the given text if the text is non-empty after trimming.
 * Generates a unique ID using Date.now() + random suffix.
 * Calls saveTasks and renderTasks after adding.
 * @param {string} text
 */
function addTask(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return; // Requirement 3.2: reject empty/whitespace
  const task = {
    id: String(Date.now()) + String(Math.random()).slice(2, 8),
    text: trimmed,
    completed: false,
  };
  tasks.push(task);
  saveTasks(tasks);
  renderTasks();
}

/**
 * Deletes the task with the given ID from the list.
 * Calls saveTasks and renderTasks after deletion.
 * @param {string} id
 */
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
  renderTasks();
}

/**
 * Toggles the `completed` status of the task with the given ID.
 * Calls saveTasks and renderTasks after toggling.
 * @param {string} id
 */
function toggleTask(id) {
  tasks = tasks.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveTasks(tasks);
  renderTasks();
}

/**
 * Updates the text of the task with the given ID if newText is non-empty after trimming.
 * If newText is empty/whitespace, the task is left unchanged (Requirement 3.7).
 * Calls saveTasks and renderTasks after a successful update.
 * @param {string} id
 * @param {string} newText
 */
function editTask(id, newText) {
  const trimmed = (newText || '').trim();
  if (!trimmed) return; // Requirement 3.7: reject empty/whitespace, keep old text
  tasks = tasks.map((t) =>
    t.id === id ? { ...t, text: trimmed } : t
  );
  saveTasks(tasks);
  renderTasks();
}

/**
 * Renders the current `tasks` array into the #todo-list DOM element.
 * Clears the list first, then creates one <li> per task containing:
 *   - A toggle (check) button
 *   - A <span> with the task text (or an inline edit input when editing)
 *   - An edit button
 *   - A delete button
 * Completed tasks receive the CSS class "completed" for visual styling.
 * Requirements: 3.1, 3.3, 3.5, 3.6
 */
function renderTasks() {
  const list = document.getElementById('todo-list');
  if (!list) return;

  // Clear existing items
  list.innerHTML = '';

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    // --- Toggle (check) button ---
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'todo-toggle';
    toggleBtn.title = task.completed ? 'Tandai belum selesai' : 'Tandai selesai';
    toggleBtn.textContent = task.completed ? '✓' : '○';
    toggleBtn.addEventListener('click', () => toggleTask(task.id));

    // --- Task text span ---
    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = task.text;

    // --- Edit button ---
    const editBtn = document.createElement('button');
    editBtn.className = 'todo-edit';
    editBtn.title = 'Edit tugas';
    editBtn.textContent = '✏️';
    editBtn.addEventListener('click', () => {
      // Switch to inline edit mode: replace span + edit/delete buttons with
      // an input field and Save/Cancel buttons.
      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'todo-edit-input';
      editInput.value = task.text;

      const saveBtn = document.createElement('button');
      saveBtn.className = 'todo-save';
      saveBtn.textContent = 'Simpan';

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'todo-cancel';
      cancelBtn.textContent = 'Batal';

      // Replace the static content with the edit UI
      li.innerHTML = '';
      li.appendChild(toggleBtn);
      li.appendChild(editInput);
      li.appendChild(saveBtn);
      li.appendChild(cancelBtn);

      editInput.focus();
      // Place cursor at end of text
      editInput.setSelectionRange(editInput.value.length, editInput.value.length);

      saveBtn.addEventListener('click', () => {
        editTask(task.id, editInput.value);
        // renderTasks() is called inside editTask, so the DOM refreshes automatically.
      });

      cancelBtn.addEventListener('click', () => {
        // Re-render to discard changes
        renderTasks();
      });

      // Allow saving with Enter key
      editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveBtn.click();
        if (e.key === 'Escape') cancelBtn.click();
      });
    });

    // --- Delete button ---
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.title = 'Hapus tugas';
    deleteBtn.textContent = '🗑️';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.appendChild(toggleBtn);
    li.appendChild(textSpan);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    list.appendChild(li);
  });
}

/**
 * Initializes the To-Do List Widget:
 *   1. Loads tasks from LocalStorage into the in-memory array.
 *   2. Renders the initial task list.
 *   3. Attaches event listeners to the #todo-add button and #todo-input field
 *      (including Enter key support).
 * Requirements: 3.1, 3.6
 */
function initTodo() {
  loadTasks();
  renderTasks();

  const input = document.getElementById('todo-input');
  const addBtn = document.getElementById('todo-add');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      if (input) {
        addTask(input.value);
        input.value = '';
        input.focus();
      }
    });
  }

  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        addTask(input.value);
        input.value = '';
      }
    });
  }
}

// =============================================================================
// QuickLinks Module
// =============================================================================

/** @type {Array<{id: string, label: string, url: string}>} In-memory link store */
let links = [];

/** Default links shown when LocalStorage is empty or unparseable */
const DEFAULT_LINKS = [{ id: 'default', label: 'YouTube', url: 'https://www.youtube.com' }];

/**
 * Loads links from LocalStorage into the in-memory `links` array.
 * Returns the default YouTube link if LocalStorage is empty or JSON parsing fails.
 * @returns {Array<{id: string, label: string, url: string}>}
 */
function loadLinks() {
  try {
    const raw = localStorage.getItem('dashboard_links');
    if (raw) {
      links = JSON.parse(raw);
      return links;
    }
  } catch (e) {
    // Fall through to default
  }
  links = DEFAULT_LINKS.map((l) => ({ ...l }));
  return links;
}

/**
 * Persists the given links array to LocalStorage as a JSON string.
 * @param {Array<{id: string, label: string, url: string}>} linksToSave
 */
function saveLinks(linksToSave) {
  localStorage.setItem('dashboard_links', JSON.stringify(linksToSave));
}

/**
 * Adds a new link with the given label and url if both are non-empty after trimming.
 * Generates a unique ID using Date.now() + random suffix.
 * Calls saveLinks and renderLinks after adding.
 * @param {string} label
 * @param {string} url
 */
function addLink(label, url) {
  const trimmedLabel = (label || '').trim();
  const trimmedUrl = (url || '').trim();
  if (!trimmedLabel || !trimmedUrl) return; // Requirements 4.4: reject empty label or URL
  const link = {
    id: String(Date.now()) + String(Math.random()).slice(2, 8),
    label: trimmedLabel,
    url: trimmedUrl,
  };
  links.push(link);
  saveLinks(links);
  renderLinks();
}

/**
 * Deletes the link with the given ID from the list.
 * Calls saveLinks and renderLinks after deletion.
 * @param {string} id
 */
function deleteLink(id) {
  links = links.filter((l) => l.id !== id);
  saveLinks(links);
  renderLinks();
}

/**
 * Renders the current `links` array into the #links-list DOM element.
 * Clears the list first, then creates one <li> per link containing:
 *   - An <a> tag that opens the URL in a new tab
 *   - A delete button
 * Requirements: 4.2, 4.3
 */
function renderLinks() {
  const list = document.getElementById('quicklinks-list');
  if (!list) return;

  list.innerHTML = '';

  links.forEach((link) => {
    const li = document.createElement('li');
    li.className = 'link-item';
    li.dataset.id = link.id;

    // --- Anchor tag ---
    const anchor = document.createElement('a');
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.className = 'link-anchor';
    anchor.textContent = link.label;

    // --- Delete button ---
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'link-delete';
    deleteBtn.title = 'Hapus tautan';
    deleteBtn.textContent = '🗑️';
    deleteBtn.addEventListener('click', () => deleteLink(link.id));

    li.appendChild(anchor);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });
}

/**
 * Initializes the Quick Links Widget:
 *   1. Loads links from LocalStorage (or default) into the in-memory array.
 *   2. Renders the initial link list.
 *   3. Attaches event listener to the add button.
 * Requirements: 4.1, 4.2, 4.3, 4.7, 4.8
 */
function initQuickLinks() {
  loadLinks();
  renderLinks();

  const labelInput = document.getElementById('quicklinks-label-input');
  const urlInput = document.getElementById('quicklinks-url-input');
  const addBtn = document.getElementById('quicklinks-add');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      if (labelInput && urlInput) {
        addLink(labelInput.value, urlInput.value);
        labelInput.value = '';
        urlInput.value = '';
        labelInput.focus();
      }
    });
  }
}

// =============================================================================
// App Initialization
// =============================================================================

document.addEventListener('DOMContentLoaded', function () {
  initGreetings();
  initTimer();
  initTodo();
  initQuickLinks();
});
