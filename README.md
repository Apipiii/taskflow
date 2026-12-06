# TaskFlow — Student Productivity Dashboard (GitHub Pages Ready)

Versi ini telah disamakan dengan struktur, desain, dan data dari `taskflow_web.zip`, serta diubah menjadi aplikasi web statis agar dapat dijalankan langsung tanpa server PHP/MySQL dan dipublikasikan gratis ke **GitHub Pages**.

## Struktur Folder
- `index.html` — Halaman utama dashboard (pengganti `index.php` agar kompatibel dengan GitHub Pages)
- `style.css` — Desain tema ungu `#725cf0` sesuai ZIP asli + dukungan Dark Mode, Kanban Board, dan Modal Login
- `script.js` — Logika manajemen tugas, login Admin/User, grafik analitik, Pomodoro timer, dan ekspor CSV/JSON
- `python/tasks.csv` & `python/analyze.py` — Skrip analisis CSV bawaan (tetap kompatibel dengan file `tasks.csv` yang diunduh dari web)

## Akun Login Demo
- **Admin (Full Akses):** `admin` / `admin123`
- **User (Mahasiswa):** `user` / `user123`
- **Mode Publik (Tanpa Login):** Pengunjung dapat melihat dashboard & daftar tugas secara *read-only*.

## Cara Publikasi ke GitHub Pages
1. Buat repositori baru bersifat **Public** di [GitHub](https://github.com).
2. Upload semua isi folder `taskflow_github` (`index.html`, `style.css`, `script.js`, dan folder `python`).
3. Buka **Settings** → **Pages** → pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
