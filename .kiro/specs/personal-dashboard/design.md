# Design Document: Personal Dashboard

## Overview

Personal Dashboard adalah aplikasi web satu halaman yang berjalan sepenuhnya di sisi klien (client-side only). Aplikasi ini dibangun menggunakan HTML, CSS murni, dan Vanilla JavaScript tanpa framework atau library eksternal. Empat widget utama — Greetings, Focus Timer, To-Do List, dan Quick Links — ditampilkan dalam satu halaman dengan tata letak grid. Semua data persisten disimpan menggunakan Browser LocalStorage API.

Karena tidak ada backend, tidak ada build step, dan tidak ada dependensi eksternal, aplikasi dapat dijalankan langsung dengan membuka `index.html` di browser modern.

## Architecture

Aplikasi menggunakan arsitektur **single-file modular** dengan pemisahan tanggung jawab yang jelas:

```
personal-dashboard/
├── index.html          # Struktur HTML dan entry point
├── css/
│   └── style.css       # Semua styling
└── js/
    └── app.js          # Semua logika JavaScript
```

Setiap widget diimplementasikan sebagai modul logis di dalam `app.js` dengan fungsi-fungsi yang terisolasi. Tidak ada state global yang dibagi antar widget kecuali melalui LocalStorage.

```mermaid
graph TD
    A[index.html] --> B[css/style.css]
    A --> C[js/app.js]
    C --> D[Greetings Module]
    C --> E[Timer Module]
    C --> F[Todo Module]
    C --> G[QuickLinks Module]
    F --> H[LocalStorage]
    G --> H
```

## Components and Interfaces

### Greetings Module

Bertanggung jawab menampilkan waktu, tanggal, dan salam.

**Fungsi utama:**
- `formatTime(date)` → `string` — Menghasilkan string HH:MM dari objek Date
- `formatDate(date)` → `string` — Menghasilkan string tanggal lengkap (hari, tanggal bulan tahun)
- `getGreeting(hour)` → `string` — Mengembalikan teks salam berdasarkan jam (0–23)
- `updateGreetings()` — Memperbarui semua elemen DOM Greetings Widget
- `initGreetings()` — Menginisialisasi widget dan memulai interval 1 detik

**Logika greeting:**
| Jam | Salam |
|-----|-------|
| 05–11 | Selamat Pagi |
| 12–14 | Selamat Siang |
| 15–17 | Selamat Sore |
| 18–23, 00–04 | Selamat Malam |

### Timer Module

Bertanggung jawab mengelola Pomodoro timer 25 menit.

**State internal:**
- `timerSeconds` — Sisa waktu dalam detik (awal: 1500)
- `timerRunning` — Boolean status timer
- `timerInterval` — Referensi interval ID

**Fungsi utama:**
- `formatTimerDisplay(seconds)` → `string` — Menghasilkan string MM:SS
- `startTimer()` — Memulai countdown, menonaktifkan tombol Start, mengaktifkan Stop
- `stopTimer()` — Menghentikan countdown, mempertahankan nilai saat ini
- `resetTimer()` — Menghentikan countdown, mengembalikan ke 1500 detik (25:00)
- `tickTimer()` — Dipanggil setiap detik, mendekremen `timerSeconds`, memeriksa 00:00
- `updateTimerButtons()` — Memperbarui state disabled/enabled tombol Start dan Stop
- `initTimer()` — Menginisialisasi widget dan event listener tombol

### Todo Module

Bertanggung jawab mengelola daftar tugas.

**Data model Task:**
```javascript
{
  id: string,        // UUID atau timestamp
  text: string,      // Deskripsi tugas
  completed: boolean // Status selesai
}
```

**Fungsi utama:**
- `loadTasks()` → `Task[]` — Memuat daftar dari LocalStorage
- `saveTasks(tasks)` — Menyimpan daftar ke LocalStorage
- `addTask(text)` — Membuat Task baru jika teks valid (non-whitespace)
- `deleteTask(id)` — Menghapus Task berdasarkan ID
- `toggleTask(id)` — Mengubah status completed Task
- `editTask(id, newText)` — Memperbarui teks Task jika newText valid
- `renderTasks()` — Merender ulang seluruh daftar Task ke DOM
- `initTodo()` — Menginisialisasi widget, memuat data, dan memasang event listener

**LocalStorage key:** `dashboard_tasks`

### QuickLinks Module

Bertanggung jawab mengelola daftar tautan cepat.

**Data model Link:**
```javascript
{
  id: string,    // UUID atau timestamp
  label: string, // Teks tampilan
  url: string    // URL tujuan
}
```

**Default data:**
```javascript
[{ id: "default", label: "YouTube", url: "https://www.youtube.com" }]
```

**Fungsi utama:**
- `loadLinks()` → `Link[]` — Memuat daftar dari LocalStorage; jika kosong, kembalikan default
- `saveLinks(links)` — Menyimpan daftar ke LocalStorage
- `addLink(label, url)` — Menambahkan Link baru jika label dan URL valid (non-empty)
- `deleteLink(id)` — Menghapus Link berdasarkan ID
- `renderLinks()` — Merender ulang seluruh daftar Link ke DOM
- `initQuickLinks()` — Menginisialisasi widget, memuat data, dan memasang event listener

**LocalStorage key:** `dashboard_links`

## Data Models

### LocalStorage Schema

Semua data disimpan sebagai JSON string di LocalStorage browser.

**Tasks (`dashboard_tasks`):**
```json
[
  { "id": "1748234567890", "text": "Belajar JavaScript", "completed": false },
  { "id": "1748234567891", "text": "Review PR", "completed": true }
]
```

**Links (`dashboard_links`):**
```json
[
  { "id": "default", "label": "YouTube", "url": "https://www.youtube.com" },
  { "id": "1748234567892", "label": "GitHub", "url": "https://github.com" }
]
```

### Validation Rules

- **Task text**: Tidak boleh kosong atau hanya whitespace setelah `.trim()`
- **Link label**: Tidak boleh kosong atau hanya whitespace setelah `.trim()`
- **Link URL**: Tidak boleh kosong atau hanya whitespace setelah `.trim()`

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting correctness for all hours

*For any* hour value in [0, 23], the `getGreeting(hour)` function SHALL return exactly one of the four greeting strings, and the returned greeting SHALL correspond to the correct time range: "Selamat Pagi" for hours 5–11, "Selamat Siang" for hours 12–14, "Selamat Sore" for hours 15–17, and "Selamat Malam" for hours 0–4 and 18–23.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

### Property 2: Time format validity

*For any* Date object, `formatTime(date)` SHALL return a string matching the pattern `HH:MM` where HH is in [00, 23] and MM is in [00, 59].

**Validates: Requirements 1.1**

### Property 3: Task addition grows the list

*For any* task list and any non-empty (non-whitespace) task text, calling `addTask(text)` SHALL result in the task list length increasing by exactly 1 and the new task appearing in the list with the correct text and `completed: false`.

**Validates: Requirements 3.1**

### Property 4: Whitespace task text is rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), calling `addTask(text)` SHALL leave the task list unchanged.

**Validates: Requirements 3.2**

### Property 5: Task completion toggle is a round-trip

*For any* task in the list, calling `toggleTask(id)` twice SHALL return the task to its original `completed` state.

**Validates: Requirements 3.3, 3.4**

### Property 6: Task deletion removes exactly one task

*For any* task list with at least one task, calling `deleteTask(id)` SHALL result in the list length decreasing by exactly 1 and the deleted task no longer appearing in the list.

**Validates: Requirements 3.8**

### Property 7: Task persistence round-trip

*For any* array of Task objects, calling `saveTasks(tasks)` followed by `loadTasks()` SHALL return an array equivalent to the original (same tasks, same order, same text, same completion status).

**Validates: Requirements 3.9, 3.10**

### Property 8: Link addition grows the list

*For any* link list and any non-empty label and non-empty URL, calling `addLink(label, url)` SHALL result in the link list length increasing by exactly 1 and the new link appearing with the correct label and URL.

**Validates: Requirements 4.3**

### Property 9: Empty label or URL is rejected

*For any* link list, calling `addLink` with an empty label or an empty URL (or both) SHALL leave the link list unchanged.

**Validates: Requirements 4.4**

### Property 10: Link persistence round-trip

*For any* array of Link objects, calling `saveLinks(links)` followed by `loadLinks()` SHALL return an array equivalent to the original (same links, same order, same label and URL).

**Validates: Requirements 4.6, 4.7**

### Property 11: Timer reset always returns to 25:00

*For any* timer state (running or stopped, any remaining seconds value), calling `resetTimer()` SHALL result in `timerSeconds` being 1500 and `timerRunning` being false.

**Validates: Requirements 2.5**

### Property 12: Timer button states are mutually consistent

*For any* timer state, if `timerRunning` is true then the Start button SHALL be disabled and the Stop button SHALL be enabled; if `timerRunning` is false then the Stop button SHALL be disabled and the Start button SHALL be enabled.

**Validates: Requirements 2.8, 2.9**

## Error Handling

### Input Validation

- Semua input teks (task, link label, link URL) divalidasi dengan `.trim()` sebelum diproses
- Input yang tidak valid (kosong atau hanya whitespace) diabaikan secara diam-diam — tidak ada perubahan state, tidak ada error message yang mengganggu (opsional: bisa ditambahkan visual feedback ringan)

### LocalStorage Errors

- `loadTasks()` dan `loadLinks()` membungkus `JSON.parse` dalam try-catch
- Jika parsing gagal (data korup), fungsi mengembalikan array kosong (untuk tasks) atau default links (untuk links)
- Ini mencegah aplikasi crash akibat data LocalStorage yang rusak

### Timer Edge Cases

- Timer tidak bisa berjalan di bawah 0 detik — `tickTimer()` memeriksa `timerSeconds <= 0` sebelum mendekremen
- Jika `startTimer()` dipanggil saat timer sudah berjalan, fungsi langsung return tanpa efek

### Notification

- Ketika timer mencapai 00:00, aplikasi memanggil `alert()` atau `Notification API` (jika tersedia dan diizinkan) untuk memberi tahu pengguna

## Testing Strategy

Karena ini adalah aplikasi Vanilla JavaScript tanpa build system, pengujian dilakukan menggunakan **Jest** (dapat dijalankan via Node.js) atau dengan mengekstrak fungsi-fungsi murni ke dalam modul yang dapat diuji secara terpisah.

### Dual Testing Approach

**Unit Tests** — Menguji contoh spesifik, edge case, dan kondisi error:
- Verifikasi nilai awal timer (25:00)
- Verifikasi default link YouTube saat LocalStorage kosong
- Verifikasi notifikasi saat timer mencapai 00:00
- Verifikasi mode edit diaktifkan saat tombol edit diklik

**Property-Based Tests** — Menguji properti universal di seluruh input:
- Menggunakan library **fast-check** (JavaScript property-based testing library)
- Minimum 100 iterasi per property test
- Setiap test mereferensikan property dari dokumen desain ini

### Property-Based Testing Library

**fast-check** dipilih karena:
- Mendukung JavaScript/TypeScript murni
- Tidak memerlukan framework
- Dapat dijalankan dengan Jest atau Node.js langsung
- Memiliki generator built-in untuk string, number, array, dan object

### Property Test Configuration

```javascript
// Tag format untuk setiap property test:
// Feature: personal-dashboard, Property N: <property_text>

fc.assert(
  fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
    // Feature: personal-dashboard, Property 1: Greeting correctness for all hours
    const greeting = getGreeting(hour);
    return ['Selamat Pagi', 'Selamat Siang', 'Selamat Sore', 'Selamat Malam'].includes(greeting);
  }),
  { numRuns: 100 }
);
```

### Test Coverage Plan

| Property | Test Type | Description |
|----------|-----------|-------------|
| Property 1 | PBT | Greeting correctness for all hours |
| Property 2 | PBT | Time format validity |
| Property 3 | PBT | Task addition grows the list |
| Property 4 | PBT | Whitespace task text is rejected |
| Property 5 | PBT | Task completion toggle round-trip |
| Property 6 | PBT | Task deletion removes exactly one task |
| Property 7 | PBT | Task persistence round-trip |
| Property 8 | PBT | Link addition grows the list |
| Property 9 | PBT | Empty label or URL is rejected |
| Property 10 | PBT | Link persistence round-trip |
| Property 11 | PBT | Timer reset always returns to 25:00 |
| Property 12 | PBT | Timer button states are mutually consistent |
| Initial state | Unit | Timer shows 25:00 on load |
| Default link | Unit | YouTube link shown when LocalStorage empty |
| Timer notification | Unit | Alert triggered at 00:00 |
| Edit mode | Unit | Edit UI shown on edit button click |
