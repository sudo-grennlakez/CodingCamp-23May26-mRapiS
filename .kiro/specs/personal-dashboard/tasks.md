# Implementation Plan: Personal Dashboard

## Overview

Implementasi aplikasi Personal Dashboard sebagai single-page web app menggunakan HTML, CSS, dan Vanilla JavaScript. Kode diorganisir dalam tiga file: `index.html`, `css/style.css`, dan `js/app.js`. Semua logika widget diimplementasikan sebagai modul terpisah di dalam `app.js`.

## Tasks

- [x] 1. Set up project structure and HTML skeleton
  - Buat direktori `css/` dan `js/`
  - Buat `index.html` dengan struktur dasar: `<head>` dengan link ke `css/style.css` dan `js/app.js`, dan `<body>` dengan empat section widget (greetings, timer, todo, quicklinks)
  - Tambahkan elemen DOM yang diperlukan untuk setiap widget: ID untuk clock, date, greeting, timer display, tombol timer, input todo, list todo, input quicklinks, list quicklinks
  - _Requirements: 5.1, 5.2, 6.6_

- [x] 2. Implement Greetings Widget
  - [x] 2.1 Implement greeting logic functions in `js/app.js`
    - Tulis fungsi `formatTime(date)` yang mengembalikan string HH:MM (format 24 jam)
    - Tulis fungsi `formatDate(date)` yang mengembalikan string tanggal lengkap dalam Bahasa Indonesia (hari, tanggal bulan tahun)
    - Tulis fungsi `getGreeting(hour)` yang mengembalikan salam berdasarkan jam: 5–11 → "Selamat Pagi", 12–14 → "Selamat Siang", 15–17 → "Selamat Sore", 0–4 dan 18–23 → "Selamat Malam"
    - Tulis fungsi `updateGreetings()` yang memperbarui elemen DOM dengan nilai terkini
    - Tulis fungsi `initGreetings()` yang memanggil `updateGreetings()` sekali lalu memulai `setInterval` setiap 1000ms
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [x] 2.2 Write property tests for greeting functions
    - **Property 1: Greeting correctness for all hours** — For any hour in [0,23], `getGreeting(hour)` returns the correct greeting string
    - **Property 2: Time format validity** — For any Date object, `formatTime(date)` returns a string matching HH:MM with valid ranges
    - **Validates: Requirements 1.1, 1.3, 1.4, 1.5, 1.6**

- [x] 3. Implement Focus Timer Widget
  - [x] 3.1 Implement timer state and control functions in `js/app.js`
    - Deklarasikan state: `timerSeconds = 1500`, `timerRunning = false`, `timerInterval = null`
    - Tulis fungsi `formatTimerDisplay(seconds)` yang mengembalikan string MM:SS
    - Tulis fungsi `updateTimerButtons()` yang men-disable tombol Start saat running dan men-disable tombol Stop saat tidak running
    - Tulis fungsi `tickTimer()` yang mendekremen `timerSeconds`, memperbarui display, memeriksa 00:00 (hentikan timer dan tampilkan notifikasi)
    - Tulis fungsi `startTimer()`, `stopTimer()`, `resetTimer()`
    - Tulis fungsi `initTimer()` yang memasang event listener pada tombol Start, Stop, Reset dan menampilkan nilai awal 25:00
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_

  - [x] 3.2 Write property tests for timer functions
    - **Property 11: Timer reset always returns to 25:00** — For any timer state, `resetTimer()` sets `timerSeconds` to 1500 and `timerRunning` to false
    - **Property 12: Timer button states are mutually consistent** — For any timer state, button disabled states match `timerRunning` value
    - **Validates: Requirements 2.5, 2.8, 2.9**

- [x] 4. Checkpoint — Ensure greetings and timer work correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement To-Do List Widget
  - [x] 5.1 Implement task data functions in `js/app.js`
    - Tulis fungsi `loadTasks()` yang membaca `dashboard_tasks` dari LocalStorage, parse JSON dengan try-catch, kembalikan array kosong jika gagal
    - Tulis fungsi `saveTasks(tasks)` yang stringify dan simpan ke LocalStorage
    - Tulis fungsi `addTask(text)` yang validasi teks (trim, cek non-empty), buat Task object dengan id unik, tambahkan ke array, panggil `saveTasks` dan `renderTasks`
    - Tulis fungsi `deleteTask(id)` yang filter array, panggil `saveTasks` dan `renderTasks`
    - Tulis fungsi `toggleTask(id)` yang flip `completed`, panggil `saveTasks` dan `renderTasks`
    - Tulis fungsi `editTask(id, newText)` yang validasi newText, update teks, panggil `saveTasks` dan `renderTasks`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11_

  - [x] 5.2 Implement task rendering and UI in `js/app.js`
    - Tulis fungsi `renderTasks()` yang membersihkan list DOM dan merender setiap Task sebagai list item dengan tombol centang, teks, tombol edit, dan tombol hapus
    - Tambahkan visual styling untuk task yang sudah selesai (strikethrough atau opacity)
    - Implementasikan inline edit mode: klik tombol edit mengganti teks dengan input field + tombol simpan/batal
    - Tulis fungsi `initTodo()` yang memuat tasks, merender, dan memasang event listener pada input dan tombol tambah (termasuk Enter key)
    - _Requirements: 3.1, 3.3, 3.5, 3.6_

  - [x] 5.3 Write property tests for todo functions
    - **Property 3: Task addition grows the list** — For any non-empty text, `addTask` increases list length by 1
    - **Property 4: Whitespace task text is rejected** — For any whitespace-only string, `addTask` leaves list unchanged
    - **Property 5: Task completion toggle is a round-trip** — `toggleTask` twice returns to original state
    - **Property 6: Task deletion removes exactly one task** — `deleteTask` decreases list length by 1 and removes the task
    - **Property 7: Task persistence round-trip** — `saveTasks` then `loadTasks` returns equivalent array
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.8, 3.9, 3.10**

- [x] 6. Implement Quick Links Widget
  - [x] 6.1 Implement link data functions in `js/app.js`
    - Tulis fungsi `loadLinks()` yang membaca `dashboard_links` dari LocalStorage; jika kosong atau gagal parse, kembalikan array default `[{ id: "default", label: "YouTube", url: "https://www.youtube.com" }]`
    - Tulis fungsi `saveLinks(links)` yang stringify dan simpan ke LocalStorage
    - Tulis fungsi `addLink(label, url)` yang validasi label dan url (trim, cek non-empty), buat Link object dengan id unik, tambahkan ke array, panggil `saveLinks` dan `renderLinks`
    - Tulis fungsi `deleteLink(id)` yang filter array, panggil `saveLinks` dan `renderLinks`
    - _Requirements: 4.1, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_

  - [x] 6.2 Implement link rendering and UI in `js/app.js`
    - Tulis fungsi `renderLinks()` yang membersihkan list DOM dan merender setiap Link sebagai tombol/anchor yang membuka URL di tab baru (`target="_blank"`) beserta tombol hapus
    - Tulis fungsi `initQuickLinks()` yang memuat links, merender, dan memasang event listener pada input label, input URL, dan tombol tambah
    - _Requirements: 4.2, 4.3_

  - [x] 6.3 Write property tests for quick links functions
    - **Property 8: Link addition grows the list** — For any valid label and URL, `addLink` increases list length by 1
    - **Property 9: Empty label or URL is rejected** — For any empty label or URL, `addLink` leaves list unchanged
    - **Property 10: Link persistence round-trip** — `saveLinks` then `loadLinks` returns equivalent array
    - **Validates: Requirements 4.3, 4.4, 4.6, 4.7**

- [x] 7. Checkpoint — Ensure all widget logic works correctly
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement CSS styling in `css/style.css`
  - [x] 8.1 Implement base styles and layout
    - Tulis CSS reset/base styles (box-sizing, font-family, margin/padding)
    - Implementasikan grid layout untuk empat widget menggunakan CSS Grid (`grid-template-columns: repeat(2, 1fr)` atau serupa)
    - Styling card/widget container dengan background, border-radius, padding, dan shadow ringan
    - _Requirements: 6.1, 6.3_

  - [x] 8.2 Implement widget-specific styles
    - Styling Greetings Widget: ukuran font besar untuk jam, hierarki tipografi untuk tanggal dan salam
    - Styling Timer Widget: display timer besar, tombol dengan warna berbeda (Start=hijau, Stop=merah, Reset=abu)
    - Styling Todo Widget: list items dengan checkbox visual, strikethrough untuk completed tasks, tombol edit dan hapus
    - Styling Quick Links Widget: tombol link dengan hover effect, tombol hapus
    - _Requirements: 6.3, 6.4_

  - [x] 8.3 Implement interactive states and visual feedback
    - Tambahkan `:hover` styles untuk semua tombol dan link
    - Tambahkan `:disabled` styles untuk tombol timer yang dinonaktifkan
    - Tambahkan `:focus` styles untuk input fields
    - Pastikan transisi CSS ringan (transition: 0.2s) untuk feedback visual
    - _Requirements: 6.4, 6.5_

- [x] 9. Wire everything together and initialize app
  - Di bagian bawah `js/app.js`, tambahkan event listener `DOMContentLoaded` yang memanggil `initGreetings()`, `initTimer()`, `initTodo()`, dan `initQuickLinks()`
  - Verifikasi semua widget berfungsi bersama tanpa konflik state atau ID
  - Pastikan tidak ada library eksternal yang di-import di `index.html` atau `app.js`
  - _Requirements: 5.2, 5.3, 5.4, 5.6_

- [x] 10. Final checkpoint — Full integration verification
  - Ensure all tests pass, ask the user if questions arise.
  - Buka `index.html` langsung di browser (file://) dan verifikasi semua widget berfungsi
  - Verifikasi data Task dan Link tersimpan dan dimuat ulang setelah refresh halaman

## Notes

- Tasks bertanda `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Setiap task mereferensikan requirements spesifik untuk keterlacakan
- Property tests menggunakan library **fast-check** — install via `npm install fast-check` jika menggunakan Node.js untuk testing
- Fungsi-fungsi murni (formatTime, formatDate, getGreeting, formatTimerDisplay, addTask, dll.) harus diekspor atau dapat diakses untuk pengujian
- Semua data disimpan di LocalStorage dengan key `dashboard_tasks` dan `dashboard_links`

## Task Dependency Graph

```json
{
  "waves": [
    { "wave": 1, "tasks": ["1"] },
    { "wave": 2, "tasks": ["2", "3", "5", "6"] },
    { "wave": 3, "tasks": ["4", "7"] },
    { "wave": 4, "tasks": ["8"] },
    { "wave": 5, "tasks": ["9"] },
    { "wave": 6, "tasks": ["10"] }
  ]
}
```

Tasks 2, 3, 5, 6 dapat dikerjakan secara paralel setelah task 1 selesai. Task 8 (CSS) dan task 9 (wiring) bergantung pada semua widget selesai diimplementasikan.
