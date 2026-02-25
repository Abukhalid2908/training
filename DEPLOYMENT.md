# Panduan Deployment ke PC Server (XAMPP)

Panduan ini akan membantu Anda menginstal dan menjalankan aplikasi **Befa Training** di server Windows menggunakan XAMPP.

## 1. Persiapan Server
Pastikan PC Server sudah terinstall **XAMPP** (Apache & MySQL).
- Download XAMPP: [apachefriends.org](https://www.apachefriends.org/)
- Install dan jalankan **Apache** dan **MySQL** dari XAMPP Control Panel.

## 2. Persiapan Database
1. Buka browser dan akses **phpMyAdmin**: `http://localhost/phpmyadmin`
2. Buat database baru dengan nama: `befa_training_db`
3. Pilih database tersebut, lalu klik menu **Import**.
4. Upload file `database.sql` yang ada di project ini.
5. Klik **Go** / **Kirim**.

## 3. Setup Backend (API)
1. Buka folder instalasi XAMPP, biasanya di `C:\xampp\htdocs`.
2. Buat folder baru dengan nama `training`.
3. Copy folder `api` dari project ini ke dalam folder `training` tersebut.
   - Hasilnya: `C:\xampp\htdocs\training\api`
4. Buat folder `uploads` di dalam `C:\xampp\htdocs\training`.
   - Hasilnya: `C:\xampp\htdocs\training\uploads`
5. Pastikan konfigurasi database di `api/config.php` sudah sesuai (default user `root`, tanpa password).

## 4. Build Frontend (React)
Anda perlu mengubah kode React menjadi file statis (HTML/CSS/JS) agar bisa dijalankan tanpa `npm run dev`.

1. Buka Terminal di VS Code (pastikan di folder `frontend`).
2. Jalankan perintah build:
   ```bash
   npm run build
   ```
3. Tunggu sampai selesai. Akan muncul folder baru bernama `dist` di dalam folder `frontend`.
4. Copy **semua isi** dari folder `dist` tersebut.
5. Paste ke dalam folder server: `C:\xampp\htdocs\training\`.

## 5. Struktur Akhir Server
Pastikan struktur file di `C:\xampp\htdocs\training` terlihat seperti ini:

```
training/
├── api/                <-- Folder Backend PHP
├── assets/             <-- Folder dari dist/assets
├── uploads/            <-- Folder untuk simpan file (pastikan permission writeable)
├── index.html          <-- File dari dist
├── vite.svg            <-- File dari dist
└── ... file lainnya
```

## 6. Testing
1. Buka browser di PC lain yang satu jaringan.
2. Akses alamat IP server, contoh:
   `http://192.168.1.100/training`
   *(Ganti 192.168.1.100 dengan IP Address PC Server)*

## 7. Troubleshooting & API Paths

### Jika Halaman Blank
Aplikasi ini menggunakan Client-Side Routing. Jika dijalankan di Apache, pastikan file `.htaccess` ada di folder `training/`. File ini akan me-redirect semua request ke `index.html`.

### Konfigurasi Base URL
Di file `frontend/vite.config.js`, `base` harus diset ke `'/training/'` agar asset dimuat dengan benar.

### Konfigurasi API
Di file `frontend/src/api.js`, `baseURL` diset ke `'/training'` agar request API mengarah ke `http://localhost/training/api/...`.

---

# A. Deployment ke Hosting (cPanel)

Jika Anda menggunakan Shared Hosting (Niagahoster, Rumahweb, dll) dengan cPanel:

## 1. Persiapan Database
1. Login ke **cPanel**.
2. Masuk menu **MySQL Databases**.
3. Buat Database baru (misal: `u12345_training_db`).
4. Buat User Database baru (misal: `u12345_admin`) dan Password.
5. **Add User to Database**: Centang "All Privileges".
6. Buka **phpMyAdmin** dari cPanel.
7. Pilih database yang baru dibuat, lalu **Import** file `database.sql`.

## 2. Upload File
1. Buka **File Manager** di cPanel.
2. Masuk ke folder `public_html`.
3. Buat folder baru bernama `training`.
4. Upload file-file berikut ke dalam folder `training`:
    - Folder `api` (beserta isinya)
    - File `index.html` (dari hasil build dist)
    - File `vite.svg` (dari hasil build dist)
    - Folder `assets` (dari hasil build dist)
    - File `.htaccess`
5. Buat folder kosong bernama `uploads` di dalam `training`.
    - Klik kanan folder `uploads` -> **Change Permissions** -> Set ke **755** atau **777** (agar bisa upload foto).

## 3. Konfigurasi Backend
1. Edit file `api/config.php` di File Manager (Klik kanan -> Edit).
2. Sesuaikan konfigurasi database:
   ```php
   $host = "localhost";
   $user = "u12345_admin";     // User database dari cPanel
   $password = "password_anda"; // Password user database
   $dbname = "u12345_training_db"; // Nama database dari cPanel
   ```

## 4. Konfigurasi Frontend (PENTING)
Jika Anda menaruh aplikasi di `namadomain.com/training`:
- Pastikan saat build (`npm run build`), file `vite.config.js` sudah: `base: '/training/'`.
- Pastikan `src/api.js` sudah: `baseURL: '/training'`.
- Pastikan `.htaccess` sudah: `RewriteBase /training/`.

Jika Anda menaruh aplikasi di **Subdomain** (misal: `training.namadomain.com`):
- Ubah `vite.config.js` menjadi: `base: '/'`.
- Ubah `src/api.js` menjadi: `baseURL: ''` (kosong) atau URL lengkap `https://training.namadomain.com`.
- Ubah `.htaccess`: `RewriteBase /`.
- Hapus folder `training` di File Manager, taruh semua file langsung di dalam folder subdomain (biasanya di luar public_html atau di `public_html/training` tapi diakses via subdomain).

---

# B. Deployment ke VPS (Ubuntu + Nginx)

Jika menggunakan VPS (DigitalOcean, AWS, Google Cloud) dengan OS Ubuntu:

## 1. Install Web Server (LEMP Stack)
```bash
sudo apt update
sudo apt install nginx mysql-server php-fpm php-mysql unzip
```

## 2. Setup Database
```bash
sudo mysql
```
```sql
CREATE DATABASE befa_training_db;
CREATE USER 'admin'@'localhost' IDENTIFIED BY 'password_kuat';
GRANT ALL PRIVILEGES ON befa_training_db.* TO 'admin'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```
Import database:
```bash
mysql -u admin -p befa_training_db < database.sql
```

## 3. Upload File
Gunakan **FileZilla** atau **SCP** untuk upload file project ke `/var/www/html/training`.
Pastikan permission benar:
```bash
sudo chown -R www-data:www-data /var/www/html/training
sudo chmod -R 755 /var/www/html/training
sudo chmod -R 777 /var/www/html/training/uploads
```

## 4. Konfigurasi Nginx
Buat file config: `sudo nano /etc/nginx/sites-available/training`

```nginx
server {
    listen 80;
    server_name domainanda.com; # Atau IP Address
    root /var/www/html/training;
    index index.html index.php;

    # Handle React Router (SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Handle PHP API
    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php8.1-fpm.sock; # Sesuaikan versi PHP
    }

    # Deny access to .htaccess or hidden files
    location ~ /\. {
        deny all;
    }
}
```
Aktifkan site:
```bash
sudo ln -s /etc/nginx/sites-available/training /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---
**Catatan File V2:**
File `database_v2.sql` dan `api/setup_db_v2.php` adalah script migrasi lama. Jika aplikasi sudah berjalan, file ini boleh dihapus.
