# Requirements Document

## Introduction

Personal Dashboard adalah aplikasi web satu halaman (single-page) yang berjalan sepenuhnya di sisi klien menggunakan HTML, CSS, dan Vanilla JavaScript. Aplikasi ini menyediakan empat widget utama: Greetings (salam dan waktu), Focus Timer (timer Pomodoro), To Do List (daftar tugas), dan Quick Links (tautan cepat). Semua data pengguna disimpan secara persisten menggunakan Browser LocalStorage API tanpa memerlukan backend server.

## Glossary

- **Dashboard**: Halaman utama aplikasi yang menampilkan semua widget sekaligus.
- **Widget**: Komponen UI mandiri yang menjalankan satu fungsi spesifik.
- **Greetings_Widget**: Widget yang menampilkan waktu, tanggal, dan salam berdasarkan waktu hari.
- **Timer_Widget**: Widget yang mengimplementasikan sesi fokus bergaya Pomodoro selama 25 menit.
- **Todo_Widget**: Widget yang mengelola daftar tugas pengguna.
- **QuickLinks_Widget**: Widget yang mengelola dan menampilkan tautan URL yang dapat diklik.
- **LocalStorage**: Browser LocalStorage API yang digunakan untuk menyimpan data secara persisten di sisi klien.
- **Task**: Satu item pekerjaan dalam daftar tugas, memiliki teks deskripsi dan status selesai/belum.
- **Link**: Satu entri tautan cepat yang memiliki label teks dan URL tujuan.
- **Pomodoro**: Teknik manajemen waktu dengan sesi fokus 25 menit.
- **App**: Keseluruhan aplikasi Personal Dashboard.

---

## Requirements

### Requirement 1: Greetings Widget

**User Story:** Sebagai pengguna, saya ingin melihat waktu saat ini, tanggal lengkap, dan salam yang sesuai dengan waktu hari, agar saya dapat langsung mengetahui konteks waktu saat membuka dashboard.

#### Acceptance Criteria

1. THE Greetings_Widget SHALL menampilkan jam dan menit saat ini dalam format 24 jam (HH:MM).
2. THE Greetings_Widget SHALL menampilkan tanggal lengkap saat ini dalam format hari, tanggal bulan tahun (contoh: Senin, 26 Mei 2025).
3. WHEN waktu saat ini berada antara pukul 05:00 dan 11:59, THE Greetings_Widget SHALL menampilkan teks salam "Selamat Pagi".
4. WHEN waktu saat ini berada antara pukul 12:00 dan 14:59, THE Greetings_Widget SHALL menampilkan teks salam "Selamat Siang".
5. WHEN waktu saat ini berada antara pukul 15:00 dan 17:59, THE Greetings_Widget SHALL menampilkan teks salam "Selamat Sore".
6. WHEN waktu saat ini berada antara pukul 18:00 dan 04:59 (hari berikutnya), THE Greetings_Widget SHALL menampilkan teks salam "Selamat Malam".
7. WHEN halaman Dashboard dimuat, THE Greetings_Widget SHALL memperbarui tampilan waktu setiap detik secara otomatis.

---

### Requirement 2: Focus Timer

**User Story:** Sebagai pengguna, saya ingin menjalankan timer 25 menit bergaya Pomodoro dengan kontrol Start, Stop, dan Reset, agar saya dapat mengelola sesi fokus kerja saya.

#### Acceptance Criteria

1. WHEN halaman Dashboard dimuat, THE Timer_Widget SHALL menampilkan hitungan mundur awal sebesar 25:00 (dua puluh lima menit nol detik).
2. WHEN pengguna menekan tombol Start, THE Timer_Widget SHALL memulai hitungan mundur dari nilai waktu yang sedang ditampilkan.
3. WHILE timer sedang berjalan, THE Timer_Widget SHALL memperbarui tampilan hitungan mundur setiap detik.
4. WHEN pengguna menekan tombol Stop, THE Timer_Widget SHALL menghentikan hitungan mundur dan mempertahankan nilai waktu saat ini.
5. WHEN pengguna menekan tombol Reset, THE Timer_Widget SHALL menghentikan hitungan mundur dan mengembalikan tampilan ke 25:00.
6. WHEN hitungan mundur mencapai 00:00, THE Timer_Widget SHALL menghentikan timer secara otomatis.
7. IF hitungan mundur mencapai 00:00, THEN THE Timer_Widget SHALL memberikan notifikasi kepada pengguna bahwa sesi fokus telah selesai.
8. WHILE timer sedang berjalan, THE Timer_Widget SHALL menonaktifkan tombol Start.
9. WHILE timer tidak sedang berjalan, THE Timer_Widget SHALL menonaktifkan tombol Stop.

---

### Requirement 3: To-Do List

**User Story:** Sebagai pengguna, saya ingin menambah, mengedit, menandai selesai, dan menghapus tugas dalam daftar, serta menyimpannya secara persisten, agar saya dapat melacak pekerjaan saya antar sesi.

#### Acceptance Criteria

1. WHEN pengguna memasukkan teks tugas yang tidak kosong dan menekan tombol tambah atau menekan tombol Enter, THE Todo_Widget SHALL membuat Task baru dan menambahkannya ke daftar.
2. WHEN pengguna mencoba menambahkan Task dengan teks yang hanya terdiri dari spasi atau kosong, THE Todo_Widget SHALL mencegah penambahan dan mempertahankan kondisi daftar saat ini.
3. WHEN pengguna menekan tombol centang pada sebuah Task, THE Todo_Widget SHALL mengubah status Task tersebut menjadi selesai dan menampilkan tanda visual yang membedakannya dari tugas yang belum selesai.
4. WHEN pengguna menekan tombol centang pada sebuah Task yang sudah selesai, THE Todo_Widget SHALL mengubah status Task tersebut kembali menjadi belum selesai.
5. WHEN pengguna menekan tombol edit pada sebuah Task, THE Todo_Widget SHALL menampilkan antarmuka pengeditan yang memungkinkan pengguna mengubah teks Task tersebut.
6. WHEN pengguna menyimpan hasil edit Task, THE Todo_Widget SHALL memperbarui teks Task dengan teks baru yang tidak kosong.
7. IF pengguna menyimpan hasil edit Task dengan teks yang hanya terdiri dari spasi atau kosong, THEN THE Todo_Widget SHALL membatalkan perubahan dan mempertahankan teks Task yang lama.
8. WHEN pengguna menekan tombol hapus pada sebuah Task, THE Todo_Widget SHALL menghapus Task tersebut dari daftar secara permanen.
9. WHEN daftar Task dimodifikasi (ditambah, diubah, dihapus, atau status diubah), THE Todo_Widget SHALL menyimpan seluruh daftar Task ke LocalStorage secara langsung.
10. WHEN halaman Dashboard dimuat, THE Todo_Widget SHALL memuat dan menampilkan daftar Task yang tersimpan di LocalStorage.
11. IF tidak ada data Task di LocalStorage, THEN THE Todo_Widget SHALL menampilkan daftar kosong tanpa pesan error.

---

### Requirement 4: Quick Links

**User Story:** Sebagai pengguna, saya ingin mengelola daftar tautan cepat yang dapat saya klik untuk membuka URL di tab baru, serta menyimpannya secara persisten, agar saya dapat mengakses situs favorit dengan cepat.

#### Acceptance Criteria

1. WHEN halaman Dashboard dimuat untuk pertama kali dan tidak ada data Link di LocalStorage, THE QuickLinks_Widget SHALL menampilkan satu Link default dengan label "YouTube" dan URL "https://www.youtube.com".
2. WHEN pengguna menekan sebuah Link, THE QuickLinks_Widget SHALL membuka URL Link tersebut di tab browser baru.
3. WHEN pengguna menambahkan Link baru dengan label dan URL yang valid, THE QuickLinks_Widget SHALL menambahkan Link tersebut ke daftar.
4. WHEN pengguna mencoba menambahkan Link dengan label kosong atau URL kosong, THE QuickLinks_Widget SHALL mencegah penambahan dan mempertahankan kondisi daftar saat ini.
5. WHEN pengguna menekan tombol hapus pada sebuah Link, THE QuickLinks_Widget SHALL menghapus Link tersebut dari daftar secara permanen.
6. WHEN daftar Link dimodifikasi (ditambah atau dihapus), THE QuickLinks_Widget SHALL menyimpan seluruh daftar Link ke LocalStorage secara langsung.
7. WHEN halaman Dashboard dimuat, THE QuickLinks_Widget SHALL memuat dan menampilkan daftar Link yang tersimpan di LocalStorage.
8. IF tidak ada data Link di LocalStorage, THEN THE QuickLinks_Widget SHALL menampilkan Link default YouTube sebagaimana disebutkan dalam kriteria 4.1.

---

### Requirement 5: Technical Constraints

**User Story:** Sebagai pengembang, saya ingin aplikasi mengikuti struktur file yang bersih dan batasan teknis yang ditetapkan, agar kode mudah dipelihara dan dijalankan tanpa dependensi eksternal.

#### Acceptance Criteria

1. THE App SHALL terdiri dari tepat satu file HTML (`index.html`), tepat satu file CSS di dalam direktori `css/`, dan tepat satu file JavaScript di dalam direktori `js/`.
2. THE App SHALL dapat dijalankan langsung di browser modern dengan membuka file `index.html` tanpa memerlukan server backend atau proses build.
3. THE App SHALL tidak menggunakan library atau framework JavaScript eksternal (seperti React, Vue, jQuery).
4. THE App SHALL tidak menggunakan CSS framework eksternal (seperti Bootstrap, Tailwind).
5. THE App SHALL menyimpan semua data pengguna (Task dan Link) menggunakan Browser LocalStorage API.
6. THE App SHALL menampilkan semua widget dalam satu halaman tanpa navigasi antar halaman.

---

### Requirement 6: UI and Performance

**User Story:** Sebagai pengguna, saya ingin antarmuka yang bersih, minimal, dan responsif, agar pengalaman menggunakan dashboard terasa nyaman dan tidak lambat.

#### Acceptance Criteria

1. THE App SHALL menampilkan semua widget dalam tata letak grid yang terorganisir pada layar desktop.
2. THE App SHALL merender seluruh halaman awal dalam waktu kurang dari 2 detik pada koneksi lokal (file://).
3. THE App SHALL menggunakan palet warna yang konsisten dan hierarki tipografi yang jelas di seluruh widget.
4. THE App SHALL memberikan umpan balik visual (seperti perubahan warna atau efek hover) pada elemen interaktif seperti tombol dan tautan.
5. WHEN pengguna berinteraksi dengan elemen UI (klik tombol, input teks), THE App SHALL merespons tanpa jeda yang terasa (di bawah 100ms untuk operasi UI).
