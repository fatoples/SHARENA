
# 🌿 SHARENA — Peer-to-Peer Rental Marketplace

> **"Share More, Own Less."**

SHARENA merupakan platform digital penyewaan barang antarindividu (*Peer-to-Peer Rental Marketplace*) berbasis konsep **Sharing Economy (Ekonomi Berbagi)**. Platform ini mempertemukan individu yang memiliki aset atau barang yang jarang digunakan (*idle assets*) dengan individu yang membutuhkan barang tersebut untuk disewa dalam jangka waktu tertentu tanpa harus membeli barang baru.

Melalui SHARENA, pemilik barang dapat memperoleh penghasilan tambahan dari aset yang dimiliki, sementara penyewa dapat menghemat pengeluaran dengan mengakses barang sesuai kebutuhan.

---

## 📌 Daftar Isi

1. [Tentang SHARENA](#-tentang-sharena)
2. [Latar Belakang](#-latar-belakang)
3. [Tujuan dan Manfaat](#-tujuan-dan-manfaat)
4. [Tim Pengembang](#-tim-pengembang-sharena)
5. [Pembagian Tugas dan Kontribusi](#-pembagian-tugas-dan-kontribusi-tim)
6. [Fitur Utama](#-fitur-utama)
7. [Teknologi](#-teknologi-yang-digunakan)
8. [Arsitektur Sistem](#-arsitektur-sistem)
9. [Struktur Folder](#-struktur-folder)
10. [Persyaratan Sistem](#-persyaratan-sistem)
11. [Instalasi dan Konfigurasi](#-instalasi-dan-konfigurasi)
12. [Menjalankan Aplikasi](#-menjalankan-aplikasi)
13. [Alur Transaksi](#-alur-transaksi-dan-status-booking)
14. [Dokumentasi REST API](#-dokumentasi-rest-api)
15. [Keamanan Sistem](#-keamanan-sistem)
16. [Pengujian Sistem](#-pengujian-sistem)
17. [Deployment](#-deployment)
18. [Kontribusi Pengembangan](#-kontribusi-pengembangan)
19. [Keterbatasan Sistem](#-keterbatasan-sistem)
20. [Pengembangan Selanjutnya](#-pengembangan-selanjutnya)

---

## 📖 Tentang SHARENA

SHARENA dikembangkan sebagai solusi digital untuk mengatasi pemborosan finansial dan penumpukan barang konsumtif yang hanya digunakan sesekali.

Mahasiswa, pekerja, maupun kreator konten sering membutuhkan barang dengan harga relatif mahal, seperti kamera, drone, proyektor, tenda gunung, peralatan olahraga, dan mesin pembersih, hanya untuk penggunaan dalam waktu singkat.

Melalui SHARENA, pengguna dapat menyewa barang sesuai kebutuhan tanpa harus membeli barang baru.

Platform ini memiliki dua peran utama:

- **Owner (Pemilik):** Individu yang menawarkan barang miliknya untuk disewakan.
- **Renter (Penyewa):** Individu yang mencari dan menyewa barang dari pemilik.

Selain kedua peran tersebut, terdapat **Administrator** yang bertugas mengawasi aktivitas dan pengelolaan platform.

## 🎯 Latar Belakang

Perkembangan teknologi digital membuka peluang baru dalam pemanfaatan aset melalui model bisnis ekonomi berbagi. Barang yang sebelumnya hanya digunakan oleh pemiliknya dapat dimanfaatkan oleh orang lain melalui sistem penyewaan berbasis platform digital.

SHARENA hadir untuk memfasilitasi proses tersebut melalui sistem yang menyediakan katalog barang, pencarian, pemesanan, pembayaran simulasi, pengelolaan transaksi, serta pengawasan aktivitas pengguna.

## 💡 Tujuan dan Manfaat

### Nilai Ekonomi

1. Membantu pemilik mendapatkan penghasilan tambahan dari barang yang dimiliki.
2. Membuka peluang usaha mikro dan komunitas persewaan lokal.
3. Membantu penyewa menghemat pengeluaran dibandingkan membeli barang baru.
4. Meningkatkan pemanfaatan aset yang jarang digunakan.

### Nilai Sosial dan Lingkungan

1. Mendorong budaya berbagi dan penggunaan aset secara bersama.
2. Mendukung konsep *Sharing Economy* dan *Circular Economy*.
3. Membantu mengurangi kebutuhan pembelian barang baru secara berlebihan.
4. Menyediakan konsep tarif sosial untuk mendukung kebutuhan akademik, penelitian, dan kegiatan sosial.

---

## 👥 Tim Pengembang SHARENA

SHARENA dikembangkan oleh lima mahasiswa Program Studi Bisnis Digital.

| Nama | NIM | Posisi |
|---|---|---|
| Sri Bintang Pamungkas | 24367028 | Project Manager & Business Analyst |
| Ilda Hidayati | 23367028 | UI/UX Designer & Frontend Developer |
| Fajar Kurnia | 23367020 | Backend Developer |
| Jullyanda Fajar Pratama | 23367031 | Database Engineer & System Integration |
| Yusma Diana | 23367055 | QA Engineer & Frontend Developer |

## 🧩 Pembagian Tugas dan Kontribusi Tim

### 1. Sri Bintang Pamungkas
**Project Manager & Business Analyst**

Tanggung jawab:
- Menentukan konsep dan tujuan pengembangan SHARENA.
- Menganalisis kebutuhan pengguna dan kebutuhan sistem.
- Menyusun alur penggunaan platform.
- Mengatur pembagian tugas dan koordinasi tim.
- Mendokumentasikan kebutuhan bisnis dan sistem.
- Memantau perkembangan proyek.

### 2. Ilda Hidayati
**UI/UX Designer & Frontend Developer**

Tanggung jawab:
- Merancang tampilan visual dan pengalaman pengguna.
- Menentukan layout, warna, dan konsistensi antarmuka.
- Mengembangkan Landing Page.
- Mengembangkan halaman Explore.
- Mengembangkan halaman Detail Produk.
- Memastikan tampilan responsif pada berbagai perangkat.

### 3. Fajar Kurnia
**Backend Developer**

Tanggung jawab:
- Mengembangkan REST API menggunakan Express.js.
- Mengembangkan autentikasi dan otorisasi menggunakan JWT.
- Mengimplementasikan Role-Based Access Control (RBAC).
- Mengembangkan sistem booking dan transaksi.
- Mengembangkan pembayaran simulasi.
- Mengembangkan sistem notifikasi.
- Menangani logika bisnis pada backend.

### 4. Jullyanda Fajar Pratama
**Database Engineer & System Integration**

Tanggung jawab:
- Merancang struktur database PostgreSQL.
- Mengelola tabel dan relasi antartabel.
- Mengembangkan dan mengelola database migration.
- Menyiapkan seed data untuk kebutuhan pengujian.
- Mengintegrasikan database dengan backend.
- Mendukung integrasi frontend dan backend.
- Memastikan konsistensi data sistem.

### 5. Yusma Diana
**QA Engineer & Frontend Developer**

Tanggung jawab:
- Mengembangkan Dashboard Renter.
- Mengembangkan Dashboard Owner.
- Mengembangkan Dashboard Admin.
- Mengembangkan halaman Impact.
- Mengembangkan halaman Notifications.
- Melakukan pengujian fungsional sistem.
- Mengidentifikasi dan memperbaiki bug.
- Memastikan fitur berjalan sesuai kebutuhan.

---

## ✨ Fitur Utama

### 1. Landing Page (`/`)

- Hero Section dengan headline dan pencarian barang.
- Kategori unggulan.
- Katalog barang populer dari database.
- Informasi cara kerja SHARENA.
- Informasi dampak ekonomi.
- Footer dan navigasi.

### 2. Explore (`/explore`)

- Menampilkan katalog barang aktif.
- Pencarian berdasarkan nama dan deskripsi.
- Filter kategori.
- Filter rentang harga.
- Filter lokasi.
- Filter rating.
- Filter tarif sosial.
- Pengurutan berdasarkan harga, tanggal, dan rating.
- Pagination.
- Informasi pemilik dan detail barang.

### 3. Detail Produk (`/product/:id`)

- Galeri foto barang.
- Informasi kondisi barang.
- Aturan penyewaan.
- Informasi pemilik.
- Rating dan ulasan.
- Form booking dengan pemilihan tanggal.
- Perhitungan biaya sewa dan deposit.
- Pencegahan benturan jadwal (*Collision Prevention*).
- Perjanjian sewa digital.

### 4. Dashboard Renter (`/dashboard/renter`)

- Ringkasan aktivitas penyewaan.
- Daftar transaksi.
- Filter status transaksi.
- Daftar barang favorit (*Wishlist*).
- Pembayaran simulasi.
- Pengajuan pengembalian barang.

### 5. Dashboard Owner (`/dashboard/owner`)

- Ringkasan pendapatan.
- Statistik barang aktif.
- Booking masuk.
- Persetujuan atau penolakan booking.
- Tambah dan edit barang.
- Aktivasi dan penonaktifan barang.
- Konfirmasi serah terima barang.
- Konfirmasi pengembalian.
- Riwayat pendapatan.

### 6. Detail Booking (`/booking/:id`)

- Status dan tahapan transaksi.
- Informasi penyewa dan pemilik.
- Rincian biaya sewa.
- Informasi deposit.
- Dokumentasi kondisi barang sebelum dan sesudah sewa.
- Pengajuan sengketa.
- Rating dan ulasan setelah transaksi selesai.

### 7. Dashboard Admin (`/admin`)

- Statistik pengguna dan transaksi.
- Informasi GMV.
- Manajemen pengguna.
- Verifikasi akun.
- Moderasi barang.
- Pengawasan booking.
- Pengelolaan sengketa.
- Audit Logs.

### 8. Impact (`/impact`)

- Statistik barang tersedia.
- Statistik transaksi berhasil.
- Jumlah pengguna.
- Estimasi pendapatan pemilik.
- Estimasi penghematan penyewa.
- Kalkulator penghematan interaktif.
- Informasi produk bertarif sosial.

### 9. Notifications (`/notifications`)

- Notifikasi aktivitas booking.
- Notifikasi pembayaran.
- Notifikasi serah terima.
- Notifikasi pengembalian.
- Notifikasi ulasan.
- Notifikasi sengketa.
- Jumlah notifikasi belum dibaca.
- Fitur tandai semua sudah dibaca.

---

## 🛠️ Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Frontend Framework | Vue.js 3 |
| Build Tool | Vite 6 |
| Routing | Vue Router 4 |
| State Management | Pinia 2 |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| Database Driver | pg (node-postgres) |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| Styling | Modern CSS |
| Version Control | Git & GitHub |

### Penjelasan Teknologi

- **Vue.js 3:** Membangun antarmuka pengguna berbasis komponen.
- **Vite:** Menjalankan server pengembangan dan membangun aplikasi frontend.
- **Vue Router:** Mengatur navigasi antarhalaman.
- **Pinia:** Mengelola state aplikasi seperti autentikasi dan favorit.
- **Node.js:** Menjalankan lingkungan backend JavaScript.
- **Express.js:** Menyediakan REST API.
- **PostgreSQL:** Menyimpan data pengguna, produk, booking, pembayaran, dan informasi lainnya.
- **JWT:** Mengelola autentikasi pengguna.
- **bcryptjs:** Melakukan hashing password.
- **Git dan GitHub:** Mengelola versi kode dan kolaborasi pengembangan.

---

## 🏗️ Arsitektur Sistem

SHARENA menggunakan arsitektur Full-Stack Web Application yang terdiri dari tiga komponen utama:

### 1. Frontend

Frontend dibangun menggunakan Vue.js 3 dan Vite. Komponen ini bertanggung jawab menampilkan halaman dan menerima interaksi pengguna.

### 2. Backend

Backend menggunakan Node.js dan Express.js untuk memproses permintaan dari frontend, menjalankan logika bisnis, autentikasi, otorisasi, dan komunikasi database.

### 3. Database

PostgreSQL digunakan untuk menyimpan dan mengelola seluruh data aplikasi secara terstruktur.

### Alur Komunikasi

```text
USER
  |
  v
FRONTEND (Vue.js 3)
  |
  | HTTP Request / REST API
  v
BACKEND (Node.js + Express)
  |
  | SQL Query
  v
DATABASE (PostgreSQL)
  |
  | Query Result
  v
BACKEND
  |
  | JSON Response
  v
FRONTEND
  |
  v
USER
```

---

## 📁 Struktur Folder

```text
sharena/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── router/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── App.vue
│   │   └── main.js
│   ├── dist/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── app.js
│   ├── database/
│   │   ├── migrations/
│   │   └── seeds/
│   ├── tests/
│   ├── package.json
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

**Catatan:** Struktur di atas merupakan gambaran dokumentasi. Sesuaikan dengan struktur file yang benar-benar tersedia di repositori.

---

## 💻 Persyaratan Sistem

Untuk menjalankan SHARENA, siapkan:

1. Windows 10/11 atau sistem operasi yang mendukung Node.js.
2. Node.js versi 18 atau lebih baru.
3. PostgreSQL versi 14 atau lebih baru.
4. npm.
5. Browser modern seperti Google Chrome, Mozilla Firefox, atau Microsoft Edge.
6. Git untuk pengelolaan repositori.

---

## 🚀 Instalasi dan Konfigurasi

### 1. Clone Repository

```bash
git clone https://github.com/fatoples/SHARENA.git
cd SHARENA
```

### 2. Instalasi Dependencies

```bash
npm install
```

Jika frontend dan backend memiliki dependencies masing-masing, jalankan:

```bash
cd frontend
npm install

cd ../backend
npm install
```

### 3. Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

Contoh konfigurasi:

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
JWT_SECRET=YOUR_SECRET_KEY
NODE_ENV=development
```

Sesuaikan konfigurasi database dengan PostgreSQL lokal yang digunakan.

**Penting:** Jangan mengunggah file `.env` atau credential asli ke GitHub.

### 4. Database

Pastikan database PostgreSQL sudah tersedia dan konfigurasi koneksi telah sesuai.

Jika ingin membuat database baru untuk pengembangan lokal, gunakan perintah migration dan seed yang tersedia pada proyek.

```bash
npm run db:migrate
npm run db:seed
```

Jangan menjalankan reset database pada database produksi atau database yang berisi data penting.

---

## ▶️ Menjalankan Aplikasi

### Mode Full-Stack

Jalankan backend:

```bash
cd backend
node server.js
```

Jika konfigurasi server mendukung penyajian frontend hasil build, aplikasi dapat diakses melalui:

```text
http://localhost:5000
```

### Mode Development

Terminal pertama untuk backend:

```bash
cd backend
node server.js
```

Terminal kedua untuk frontend:

```bash
cd frontend
npm run dev
```

Frontend biasanya dapat diakses melalui:

```text
http://localhost:5173
```

Pastikan konfigurasi proxy Vite mengarah ke backend pada port 5000.

---

## 🔄 Alur Transaksi dan Status Booking

SHARENA menggunakan alur status transaksi untuk mengatur proses penyewaan.

```text
PENDING
   |
   | Pemilik menyetujui
   v
APPROVED / AWAITING_PAYMENT
   |
   | Penyewa melakukan pembayaran simulasi
   v
PAID
   |
   | Pemilik melakukan serah terima
   v
ONGOING
   |
   | Penyewa mengajukan pengembalian
   v
RETURN_REQUESTED
   |
   | Pemilik mengonfirmasi pengembalian
   v
COMPLETED
```

### Status Tambahan

- **REJECTED:** Permohonan penyewaan ditolak pemilik.
- **DISPUTED:** Transaksi memiliki sengketa yang membutuhkan penanganan administrator.

### Penjelasan Alur

1. Penyewa memilih barang dan tanggal sewa.
2. Sistem memeriksa ketersediaan jadwal.
3. Penyewa mengajukan booking.
4. Pemilik menerima atau menolak booking.
5. Jika disetujui, penyewa melakukan pembayaran simulasi.
6. Pemilik menyerahkan barang dan mencatat kondisi awal.
7. Status berubah menjadi ongoing.
8. Penyewa mengajukan pengembalian.
9. Pemilik memeriksa kondisi barang.
10. Pemilik mengonfirmasi pengembalian dan proses pengembalian deposit simulasi.
11. Transaksi selesai dan penyewa dapat memberikan ulasan.

---

## 📡 Dokumentasi REST API

Endpoint berikut merupakan daftar endpoint yang didokumentasikan pada proyek SHARENA.

### Health Check

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Memeriksa kesehatan server dan koneksi database |

### Authentication

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Registrasi akun |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Mengambil data pengguna aktif |

### Products

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/products` | Mengambil katalog produk |
| GET | `/api/products/:id` | Detail produk |
| POST | `/api/products` | Menambahkan produk |
| PUT | `/api/products/:id` | Memperbarui produk |
| DELETE | `/api/products/:id` | Menghapus atau menonaktifkan produk |

### Bookings

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/bookings` | Daftar booking |
| GET | `/api/bookings/:id` | Detail booking |
| POST | `/api/bookings` | Membuat booking |
| PATCH | `/api/bookings/:id/status` | Memperbarui status booking |
| POST | `/api/bookings/:id/condition-report` | Dokumentasi kondisi barang |
| POST | `/api/bookings/:id/dispute` | Mengajukan sengketa |

### Payments

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/payments/simulate` | Simulasi pembayaran |
| GET | `/api/payments/history` | Riwayat pembayaran |

### Reviews

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/reviews` | Membuat ulasan |
| GET | `/api/products/:id/reviews` | Mengambil ulasan produk |

### Favorites

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/favorites` | Daftar favorit |
| POST | `/api/favorites` | Menambahkan favorit |
| DELETE | `/api/favorites/:id` | Menghapus favorit |

### Notifications

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/notifications` | Mengambil notifikasi |
| PATCH | `/api/notifications/:id/read` | Menandai notifikasi dibaca |
| PATCH | `/api/notifications/read-all` | Menandai seluruh notifikasi dibaca |

### Owner

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/owner/dashboard` | Statistik pemilik |
| GET | `/api/owner/products` | Inventaris pemilik |
| GET | `/api/owner/bookings` | Booking masuk |
| GET | `/api/owner/revenue` | Riwayat pendapatan |

### Admin

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/admin/dashboard` | Statistik platform |
| GET | `/api/admin/users` | Daftar pengguna |
| PATCH | `/api/admin/users/:id/status` | Memperbarui status pengguna |
| GET | `/api/admin/products` | Daftar produk |
| PATCH | `/api/admin/products/:id/status` | Memperbarui status produk |
| GET | `/api/admin/bookings` | Daftar transaksi |
| GET | `/api/admin/disputes` | Daftar sengketa |
| PATCH | `/api/admin/disputes/:id` | Memperbarui keputusan sengketa |

### Impact

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/impact` | Mengambil statistik dampak ekonomi dan sosial |

---

## 🔐 Keamanan Sistem

SHARENA menerapkan beberapa mekanisme keamanan:

1. **JWT Authentication:** Memastikan pengguna memiliki sesi autentikasi.
2. **Role-Based Access Control:** Membatasi akses berdasarkan peran pengguna.
3. **Password Hashing:** Password disimpan dalam bentuk hash menggunakan bcryptjs.
4. **Protected Routes:** Halaman tertentu hanya dapat diakses pengguna yang memiliki hak.
5. **Backend Authorization:** Pemeriksaan hak akses dilakukan pada sisi backend.
6. **Environment Variables:** Informasi sensitif disimpan dalam konfigurasi environment.
7. **Validasi Data:** Input pengguna diperiksa sebelum diproses oleh sistem.

---

## 🧪 Pengujian Sistem

SHARENA memiliki automated integration test suite untuk memeriksa fungsi backend.

Jalankan pengujian menggunakan:

```bash
cd backend
node tests/integration.test.js
```

### Area Pengujian

1. System Health.
2. Categories API.
3. Product Catalog dan Filter.
4. Product Detail.
5. Impact Metrics.
6. Authentication dan JWT.
7. Role-Based Access Control.
8. Booking Creation.
9. Collision Prevention.
10. Full Transaction Lifecycle.
11. Review Creation.
12. Notifications.

### Hasil Pengujian

Berdasarkan hasil pengujian yang tercatat pada dokumentasi proyek, diperoleh:

| Hasil | Jumlah |
|---|---:|
| Passed | 33 |
| Failed | 0 |

**Catatan:** Angka tersebut merupakan hasil pengujian yang tercatat dalam dokumentasi. Jalankan kembali test suite untuk memastikan kondisi kode terbaru.

---

## 🌐 Deployment

Proses deployment SHARENA dapat menggunakan layanan berikut sesuai konfigurasi proyek:

| Komponen | Layanan |
|---|---|
| Repository | GitHub |
| Backend Hosting | Render |
| Database Hosting | Neon PostgreSQL |
| Image Hosting | Cloudinary |

Alamat aplikasi:

https://sharena.onrender.com

Pastikan seluruh environment variables sudah dikonfigurasi pada layanan hosting sebelum aplikasi dijalankan.

---

## 🤝 Kontribusi Pengembangan

SHARENA dikembangkan secara kolaboratif menggunakan Git dan GitHub.

Alur kolaborasi:

1. Setiap anggota mengerjakan tugas sesuai pembagian tanggung jawab.
2. Perubahan kode dilakukan pada branch masing-masing.
3. Setiap perubahan diperiksa sebelum commit.
4. Commit dibuat sesuai pekerjaan yang benar-benar dilakukan.
5. Perubahan diajukan melalui Pull Request.
6. Anggota lain melakukan review.
7. Perubahan yang disetujui digabungkan ke branch utama.

### Rekomendasi Branch

```text
main
├── feature/bintang-documentation
├── feature/ilda-frontend
├── feature/fajar-backend
├── feature/jullyanda-database
└── feature/yusma-qa
```

Nama branch tersebut merupakan rekomendasi penamaan. Branch dibuat sesuai kebutuhan pekerjaan aktual.

### Standar Commit

Contoh format pesan commit:

```text
feat: add product filtering
fix: resolve booking validation
docs: update project documentation
test: improve booking integration tests
refactor: organize API controllers
```

Setiap commit harus mencerminkan perubahan yang benar-benar dilakukan oleh pembuatnya.

---

## ⚠️ Keterbatasan Sistem

Beberapa hal yang perlu diperhatikan dalam penggunaan SHARENA:

1. Pembayaran masih berupa simulasi dan belum terhubung ke payment gateway sungguhan.
2. Pengembalian deposit masih berupa simulasi sistem.
3. Pengujian otomatis perlu dijalankan kembali setiap ada perubahan penting.
4. Penggunaan di lingkungan produksi membutuhkan pengamanan dan pemantauan tambahan.
5. Keberhasilan pengujian lokal tidak otomatis menjamin seluruh kondisi deployment berjalan tanpa masalah.

---

## 🚀 Pengembangan Selanjutnya

Beberapa pengembangan yang dapat dipertimbangkan:

1. Integrasi payment gateway.
2. Peningkatan sistem verifikasi identitas pengguna.
3. Peningkatan keamanan transaksi.
4. Pengembangan sistem chat antara pemilik dan penyewa.
5. Peningkatan sistem rating dan reputasi pengguna.
6. Pengembangan fitur analitik bisnis.
7. Optimalisasi performa aplikasi.
8. Pengembangan sistem notifikasi real-time.

---

## 📄 Lisensi dan Penutup

SHARENA merupakan proyek pengembangan aplikasi web dalam rangka pembelajaran dan penerapan ilmu pada bidang Bisnis Digital.

Platform ini mengimplementasikan konsep Sharing Economy melalui pemanfaatan teknologi digital untuk mempertemukan pemilik aset dengan pihak yang membutuhkan barang secara sementara.

**SHARENA — Share More, Own Less.**

Dikembangkan oleh Tim SHARENA  
Program Studi Bisnis Digital
