# Technical Summary - Training Management System

## 1. Overview (Ringkasan Aplikasi)
Aplikasi ini adalah **Sistem Pencatatan Training (Training Tracker)** yang memungkinkan karyawan untuk menginput data pelatihan yang telah diikuti, mengunggah sertifikat, dan memungkinkan administrator untuk memonitor KPI perusahaan terkait pengembangan SDM.

---

## 2. Engine & Tech Stack (Teknologi)

Aplikasi dibangun dengan arsitektur **Modern Web App (Single Page Application)**:

### Frontend (Tampilan & Interaksi)
- **Framework**: [React.js](https://react.dev/) (dengan build tool Vite).
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (untuk desain responsif dan modern).
- **Icons**: [Lucide React](https://lucide.dev/).
- **Charts**: [Recharts](https://recharts.org/) (untuk visualisasi data grafik KPI).
- **HTTP Client**: [Axios](https://axios-http.com/) (untuk komunikasi ke backend).
- **Export**: [SheetJS (XLSX)](https://sheetjs.com/) (untuk download laporan Excel).

### Backend (Server Logic)
- **Language**: **Native PHP 8.x** (Tanpa framework berat, ringan dan cepat).
- **Architecture**: REST API (menerima request JSON/Form Data, merespon JSON).
- **Database**: **MySQL / MariaDB** (Menyimpan data user dan submisi).
- **File Storage**: Folder lokal `uploads/` untuk menyimpan file sertifikat peserta.

### Infrastructure (Environment)
- **Web Server**: **Apache** (XAMPP).
- **Config**: `.htaccess` (untuk menangani routing SPA React).
- **OS**: Windows (Localhost).
- **API Base URL**: `/training/api` (dikonfigurasi pusat di `frontend/src/api.js`).

---

## 3. Application Flow (Alur Aplikasi)

### A. Authentication Flow
1. **Login**: User memasukkan Username & Password.
2. **Limitasi Akses**: 
    - **Admin**: Bisa melihat *semua* data, menghapus data, mengelola user, dan melihat menu Reports (KPI).
    - **User Biasa**: Hanya bisa melihat dan mengelola data training *milik sendiri*.
3. **Session**: Menggunakan `localStorage` di browser untuk menyimpan status login (stateless session ID).

### B. Input Data Flow (Peserta)
1. User masuk ke menu **"Add New"**.
2. Mengisi Form: Nama Peserta, Judul Training, Tanggal, Durasi, dsb.
3. **Upload Sertifikat**: User dapat mengupload file bukti (PDF/Image).
4. **Submit**: Data dikirim ke API `submit.php` -> Disimpan ke MySQL -> File disimpan ke folder `uploads/`.

### C. Monitoring Flow (Admin Dashboards)
1. **Dashboard Utama**: Menampilkan tabel list training terbaru.
    - Admin bisa filter data.
    - Admin bisa download sertifikat peserta.
    - Menampilkan **Nama Peserta** (bukan penginput).
2. **KPI Reports**: Halaman khusus analitik.
    - **Gauge Chart**: Menampilkan rata-rata jam training vs Target (40 jam).
    - **Bar Charts**: Top Employee & Top Department by Hours.
    - **Export Excel**: Admin bisa download rekap data ke file XLSX.

---

## 4. Database Structure (Skema Data)

Aplikasi menggunakan database `befa_training_db` dengan 2 tabel utama:

### Tabel `users`
Menyimpan data akun login.
- `id`, `username`, `password` (hashed bcrypt), `full_name`, `role` ('admin'/'user'), `department`.

### Tabel `training_submissions`
Menyimpan data transaksi training.
- `id`: Primary Key.
- `user_id`: ID user yang menginput (Foreign Key).
- `full_name`: **Nama Peserta Training** (Diinput manual di form).
- `training_title`, `organizer`, `training_type`: Detail acara.
- `duration_hours`: Durasi jam (untuk kalkulasi KPI).
- `certificate_path`: Lokasi file upload.
- `start_date`, `end_date`: Waktu pelaksanaan.

---

## 5. Folder Structure (Struktur File)

```
training/
├── api/                    # Kumpulan file PHP Backend (Logic utama)
│   ├── config.php          # Koneksi Database
│   ├── submit.php          # Logic Input Data
│   ├── list.php            # Logic Ambil Data (Admin/User)
│   └── auth/               # Logic Login/Register/Reset Password
├── frontend/               # Source Code React (UI)
│   ├── src/
│   │   ├── pages/          # Halaman (Dashboard, Login, Form, Reports)
│   │   └── api.js          # Konfigurasi Axios Base URL
│   └── dist/               # Hasil Build (Production Ready)
├── uploads/                # Tempat file sertifikat tersimpan
├── database.sql            # Script instalasi database awal
└── .htaccess               # Konfigurasi Apache Routing (Rewrite Rule)
```
