/**
 * Integration / Property-Based Tests — Personal Dashboard
 * Uses Jest + fast-check
 * Fungsi-fungsi murni di-extract langsung dari app.js via require()
 * dengan mock minimal untuk DOM dan localStorage.
 */

'use strict';

const fc = require('fast-check');

// ---------------------------------------------------------------------------
// Mock browser globals sebelum require app.js
// ---------------------------------------------------------------------------

// Minimal localStorage mock
const localStorageStore = {};
global.localStorage = {
  getItem: (key) => (key in localStorageStore ? localStorageStore[key] : null),
  setItem: (key, val) => { localStorageStore[key] = String(val); },
  removeItem: (key) => { delete localStorageStore[key]; },
  clear: () => { Object.keys(localStorageStore).forEach(k => delete localStorageStore[k]); },
};

// Minimal document mock — getElementById returns a dummy element
global.document = {
  getElementById: () => ({
    textContent: '',
    disabled: false,
    innerHTML: '',
    appendChild: () => {},
    addEventListener: () => {},
  }),
  addEventListener: (event, cb) => {
    // DOMContentLoaded — do NOT auto-call; we control init manually
  },
  createElement: (tag) => ({
    tagName: tag,
    className: '',
    textContent: '',
    href: '',
    target: '',
    rel: '',
    title: '',
    type: '',
    value: '',
    dataset: {},
    style: {},
    appendChild: () => {},
    addEventListener: () => {},
    setSelectionRange: () => {},
    focus: () => {},
    click: () => {},
  }),
};

// alert mock
global.alert = jest.fn();

// setInterval / clearInterval mock (prevent real timers)
global.setInterval = jest.fn(() => 42);
global.clearInterval = jest.fn();

// ---------------------------------------------------------------------------
// Load app.js — all functions become available on global scope
// ---------------------------------------------------------------------------
require('./js/app.js');

// Pull functions into local scope for clarity
const {
  formatTime,
  formatDate,
  getGreeting,
  formatTimerDisplay,
  loadTasks,
  saveTasks,
  addTask,
  deleteTask,
  toggleTask,
  editTask,
  loadLinks,
  saveLinks,
  addLink,
  deleteLink,
} = global;

// ---------------------------------------------------------------------------
// Helper: reset in-memory state between tests
// ---------------------------------------------------------------------------
function resetTasks() {
  global.tasks = [];
  localStorage.clear();
}

function resetLinks() {
  global.links = [];
  localStorage.clear();
}

// ===========================================================================
// GREETINGS MODULE
// ===========================================================================

describe('Greetings Module', () => {

  // -------------------------------------------------------------------------
  // Property 1: Greeting correctness for all hours
  // -------------------------------------------------------------------------
  test('Property 1 — getGreeting returns correct greeting for all hours [0,23]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
        const greeting = getGreeting(hour);
        if (hour >= 5 && hour <= 11) return greeting === 'Selamat Pagi';
        if (hour >= 12 && hour <= 14) return greeting === 'Selamat Siang';
        if (hour >= 15 && hour <= 17) return greeting === 'Selamat Sore';
        // 0–4 and 18–23
        return greeting === 'Selamat Malam';
      }),
      { numRuns: 100 }
    );
  });

  // Spot-check every boundary
  test('getGreeting boundary values', () => {
    expect(getGreeting(0)).toBe('Selamat Malam');
    expect(getGreeting(4)).toBe('Selamat Malam');
    expect(getGreeting(5)).toBe('Selamat Pagi');
    expect(getGreeting(11)).toBe('Selamat Pagi');
    expect(getGreeting(12)).toBe('Selamat Siang');
    expect(getGreeting(14)).toBe('Selamat Siang');
    expect(getGreeting(15)).toBe('Selamat Sore');
    expect(getGreeting(17)).toBe('Selamat Sore');
    expect(getGreeting(18)).toBe('Selamat Malam');
    expect(getGreeting(23)).toBe('Selamat Malam');
  });

  // -------------------------------------------------------------------------
  // Property 2: Time format validity
  // -------------------------------------------------------------------------
  test('Property 2 — formatTime returns HH:MM with valid ranges for any Date', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 }),
        (h, m) => {
          const d = new Date(2025, 0, 1, h, m, 0);
          const result = formatTime(d);
          // Must match HH:MM pattern
          expect(result).toMatch(/^\d{2}:\d{2}$/);
          const [hh, mm] = result.split(':').map(Number);
          expect(hh).toBeGreaterThanOrEqual(0);
          expect(hh).toBeLessThanOrEqual(23);
          expect(mm).toBeGreaterThanOrEqual(0);
          expect(mm).toBeLessThanOrEqual(59);
          // Must match the input
          expect(hh).toBe(h);
          expect(mm).toBe(m);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('formatDate returns Indonesian locale string', () => {
    const d = new Date(2025, 4, 26); // 26 Mei 2025
    const result = formatDate(d);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    // Should contain the year
    expect(result).toContain('2025');
  });
});

// ===========================================================================
// TIMER MODULE
// ===========================================================================

describe('Timer Module', () => {

  beforeEach(() => {
    // Reset timer state
    global.timerSeconds = 1500;
    global.timerRunning = false;
    global.timerInterval = null;
    global.alert.mockClear();
    global.clearInterval.mockClear();
    global.setInterval.mockClear();
  });

  test('formatTimerDisplay — 1500 seconds → "25:00"', () => {
    expect(formatTimerDisplay(1500)).toBe('25:00');
  });

  test('formatTimerDisplay — 0 seconds → "00:00"', () => {
    expect(formatTimerDisplay(0)).toBe('00:00');
  });

  test('formatTimerDisplay — 65 seconds → "01:05"', () => {
    expect(formatTimerDisplay(65)).toBe('01:05');
  });

  // -------------------------------------------------------------------------
  // Property 11: Timer reset always returns to 25:00
  // -------------------------------------------------------------------------
  test('Property 11 — resetTimer always sets timerSeconds=1500 and timerRunning=false', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1500 }),
        fc.boolean(),
        (seconds, running) => {
          global.timerSeconds = seconds;
          global.timerRunning = running;
          global.timerInterval = running ? 42 : null;

          global.resetTimer();

          expect(global.timerSeconds).toBe(1500);
          expect(global.timerRunning).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  // -------------------------------------------------------------------------
  // Property 12: Timer button states are mutually consistent
  // -------------------------------------------------------------------------
  test('Property 12 — updateTimerButtons: Start disabled iff running, Stop disabled iff not running', () => {
    // We need real DOM elements for this test
    const startBtn = { disabled: false };
    const stopBtn = { disabled: false };

    const origGetById = global.document.getElementById;
    global.document.getElementById = (id) => {
      if (id === 'timer-start') return startBtn;
      if (id === 'timer-stop') return stopBtn;
      return origGetById(id);
    };

    fc.assert(
      fc.property(fc.boolean(), (running) => {
        global.timerRunning = running;
        global.updateTimerButtons();
        expect(startBtn.disabled).toBe(running);
        expect(stopBtn.disabled).toBe(!running);
      }),
      { numRuns: 50 }
    );

    global.document.getElementById = origGetById;
  });
});

// ===========================================================================
// TODO MODULE
// ===========================================================================

describe('Todo Module', () => {

  beforeEach(() => {
    resetTasks();
  });

  // -------------------------------------------------------------------------
  // Property 3: Task addition grows the list
  // -------------------------------------------------------------------------
  test('Property 3 — addTask with non-empty text increases list length by 1', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (text) => {
          resetTasks();
          const before = global.tasks.length;
          addTask(text);
          expect(global.tasks.length).toBe(before + 1);
          const added = global.tasks[global.tasks.length - 1];
          expect(added.text).toBe(text.trim());
          expect(added.completed).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  // -------------------------------------------------------------------------
  // Property 4: Whitespace task text is rejected
  // -------------------------------------------------------------------------
  test('Property 4 — addTask with whitespace-only text leaves list unchanged', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(' ', '\t', '\n', '\r')).filter(s => s.length > 0),
        (text) => {
          resetTasks();
          const before = global.tasks.length;
          addTask(text);
          expect(global.tasks.length).toBe(before);
        }
      ),
      { numRuns: 50 }
    );
  });

  test('addTask with empty string is rejected', () => {
    addTask('');
    expect(global.tasks.length).toBe(0);
  });

  // -------------------------------------------------------------------------
  // Property 5: Task completion toggle is a round-trip
  // -------------------------------------------------------------------------
  test('Property 5 — toggleTask twice returns to original completed state', () => {
    fc.assert(
      fc.property(fc.boolean(), (initialCompleted) => {
        resetTasks();
        addTask('Test task');
        const id = global.tasks[0].id;
        if (initialCompleted) {
          // Set to completed first
          global.tasks[0].completed = true;
          saveTasks(global.tasks);
        }
        const original = global.tasks[0].completed;
        toggleTask(id);
        toggleTask(id);
        expect(global.tasks[0].completed).toBe(original);
      }),
      { numRuns: 50 }
    );
  });

  // -------------------------------------------------------------------------
  // Property 6: Task deletion removes exactly one task
  // -------------------------------------------------------------------------
  test('Property 6 — deleteTask removes exactly one task and the correct one', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
          { minLength: 1, maxLength: 10 }
        ),
        fc.integer({ min: 0, max: 9 }),
        (texts, indexRaw) => {
          resetTasks();
          texts.forEach(t => addTask(t));
          const total = global.tasks.length;
          const index = indexRaw % total;
          const targetId = global.tasks[index].id;

          deleteTask(targetId);

          expect(global.tasks.length).toBe(total - 1);
          expect(global.tasks.find(t => t.id === targetId)).toBeUndefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  // -------------------------------------------------------------------------
  // Property 7: Task persistence round-trip
  // -------------------------------------------------------------------------
  test('Property 7 — saveTasks then loadTasks returns equivalent array', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.string({ minLength: 1, maxLength: 20 }),
            text: fc.string({ minLength: 1, maxLength: 100 }),
            completed: fc.boolean(),
          }),
          { maxLength: 10 }
        ),
        (taskArray) => {
          localStorage.clear();
          saveTasks(taskArray);
          const loaded = loadTasks();
          expect(loaded).toEqual(taskArray);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('editTask updates text correctly', () => {
    addTask('Original text');
    const id = global.tasks[0].id;
    editTask(id, 'Updated text');
    expect(global.tasks[0].text).toBe('Updated text');
  });

  test('editTask with empty text keeps original', () => {
    addTask('Keep this');
    const id = global.tasks[0].id;
    editTask(id, '   ');
    expect(global.tasks[0].text).toBe('Keep this');
  });
});

// ===========================================================================
// QUICK LINKS MODULE
// ===========================================================================

describe('QuickLinks Module', () => {

  beforeEach(() => {
    resetLinks();
  });

  // -------------------------------------------------------------------------
  // Property 8: Link addition grows the list
  // -------------------------------------------------------------------------
  test('Property 8 — addLink with valid label and URL increases list length by 1', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (label, url) => {
          resetLinks();
          const before = global.links.length;
          addLink(label, url);
          expect(global.links.length).toBe(before + 1);
          const added = global.links[global.links.length - 1];
          expect(added.label).toBe(label.trim());
          expect(added.url).toBe(url.trim());
        }
      ),
      { numRuns: 100 }
    );
  });

  // -------------------------------------------------------------------------
  // Property 9: Empty label or URL is rejected
  // -------------------------------------------------------------------------
  test('Property 9 — addLink with empty label or empty URL leaves list unchanged', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          // empty label, valid url
          fc.tuple(
            fc.constant(''),
            fc.string({ minLength: 1 }).filter(s => s.trim().length > 0)
          ),
          // valid label, empty url
          fc.tuple(
            fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
            fc.constant('')
          ),
          // both empty
          fc.tuple(fc.constant(''), fc.constant(''))
        ),
        ([label, url]) => {
          resetLinks();
          const before = global.links.length;
          addLink(label, url);
          expect(global.links.length).toBe(before);
        }
      ),
      { numRuns: 50 }
    );
  });

  // -------------------------------------------------------------------------
  // Property 10: Link persistence round-trip
  // -------------------------------------------------------------------------
  test('Property 10 — saveLinks then loadLinks returns equivalent array', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.string({ minLength: 1, maxLength: 20 }),
            label: fc.string({ minLength: 1, maxLength: 50 }),
            url: fc.string({ minLength: 1, maxLength: 100 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (linkArray) => {
          localStorage.clear();
          saveLinks(linkArray);
          const loaded = loadLinks();
          expect(loaded).toEqual(linkArray);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('loadLinks returns default YouTube link when localStorage is empty', () => {
    localStorage.clear();
    global.links = [];
    const loaded = loadLinks();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].label).toBe('YouTube');
    expect(loaded[0].url).toBe('https://www.youtube.com');
  });

  test('deleteLink removes the correct link', () => {
    addLink('GitHub', 'https://github.com');
    addLink('Google', 'https://google.com');
    const id = global.links[0].id;
    deleteLink(id);
    expect(global.links.length).toBe(1);
    expect(global.links.find(l => l.id === id)).toBeUndefined();
  });
});

// ===========================================================================
// HTML STRUCTURE VERIFICATION
// ===========================================================================

describe('HTML Structure', () => {
  const fs = require('fs');
  const path = require('path');
  const html = fs.readFileSync(
    path.join(__dirname, 'index.html'),
    'utf-8'
  );

  test('index.html links to css/style.css', () => {
    expect(html).toContain('css/style.css');
  });

  test('index.html links to js/app.js', () => {
    expect(html).toContain('js/app.js');
  });

  test('index.html has clock element', () => {
    expect(html).toContain('id="clock"');
  });

  test('index.html has date element', () => {
    expect(html).toContain('id="date"');
  });

  test('index.html has greeting element', () => {
    expect(html).toContain('id="greeting"');
  });

  test('index.html has timer-display element', () => {
    expect(html).toContain('id="timer-display"');
  });

  test('index.html has timer-start, timer-stop, timer-reset buttons', () => {
    expect(html).toContain('id="timer-start"');
    expect(html).toContain('id="timer-stop"');
    expect(html).toContain('id="timer-reset"');
  });

  test('index.html has todo-input and todo-add', () => {
    expect(html).toContain('id="todo-input"');
    expect(html).toContain('id="todo-add"');
  });

  test('index.html has todo-list', () => {
    expect(html).toContain('id="todo-list"');
  });

  test('index.html has quicklinks inputs and list', () => {
    expect(html).toContain('id="quicklinks-label-input"');
    expect(html).toContain('id="quicklinks-url-input"');
    expect(html).toContain('id="quicklinks-add"');
    expect(html).toContain('id="quicklinks-list"');
  });

  test('index.html has no external library imports (no CDN scripts)', () => {
    // Should not contain common CDN patterns
    expect(html).not.toMatch(/cdn\.jsdelivr\.net/);
    expect(html).not.toMatch(/unpkg\.com/);
    expect(html).not.toMatch(/cdnjs\.cloudflare\.com/);
    expect(html).not.toMatch(/jquery/i);
    expect(html).not.toMatch(/bootstrap\.min/i);
    expect(html).not.toMatch(/react\.development/i);
  });
});
