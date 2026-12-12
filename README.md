# 🌿 SHARENA — Peer-to-Peer Rental Marketplace

> **"Share More, Own Less."**

Platform digital penyewaan barang antar-individu (*peer-to-peer rental marketplace*) berbasis konsep **Sharing Economy** (ekonomi berbagi). SHARENA mempertemukan individu yang memiliki aset barang menganggur (*idle assets*) dengan individu yang membutuhkan barang tersebut untuk disewa dalam jangka waktu tertentu tanpa harus membeli baru.

---

## 📌 Daftar Isi
- [Tentang SHARENA](#-tentang-sharena)
- [Tim Pengembang SHARENA](#-tim-pengembang-sharena)
- [Nilai Ekonomi & Sosial](#-nilai-ekonomi--sosial)
- [Fitur Utama](#-fitur-utama)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Struktur Folder](#-struktur-folder)
- [Persyaratan Sistem](#-persyaratan-sistem)
- [Akun Demo untuk Pengujian](#-akun-demo-untuk-pengujian)
- [Panduan Instalasi & Menjalankan Website (Windows)](#-panduan-instalasi--menjalankan-website-windows)
- [Sistem Transaksi & Status Booking](#-sistem-transaksi--status-booking)
- [Dokumentasi REST API](#-dokumentasi-rest-api)
- [Pengujian Sistem (Testing)](#-pengujian-sistem-testing)
- [Troubleshooting](#-troubleshooting)

---

## 📖 Tentang SHARENA
SHARENA dikembangkan sebagai solusi cerdas mengatasi pemborosan finansial dan penumpukan barang konsumtif sekali pakai. Seringkali mahasiswa, pekerja, atau kreator konten membutuhkan peralatan mahal—seperti kamera sinema, drone, proyektor, tenda gunung, hingga mesin pembersih karpet—hanya untuk 2-3 hari. Melalui SHARENA, penyewa dapat menghemat hingga 90% pengeluaran, sementara pemilik barang memperoleh penghasilan tambahan pasif dari aset mereka.

### Nilai Ekonomi & Sosial
1. **Nilai Ekonomi:**
   - Membantu pemilik memperoleh penghasilan tambahan (*passive income*).
   - Membuka peluang usaha mikro dan komunitas persewaan lokal.
   - Menghemat pengeluaran penyewa dibanding membeli unit baru.
   - Mengoptimalkan utilisasi aset yang jarang digunakan.
2. **Nilai Sosial & Lingkungan:**
   - Mendorong budaya berbagi (*circular economy*).
   - Menekan jejak karbon manufaktur dan timbulan limbah elektronik.
   - **Tarif Sosial:** Pemilik dapat menawarkan subsidi harga sewa murah untuk keperluan tugas akademik mahasiswa, riset, atau kegiatan sosial kemanusiaan.

---

## 👥 Tim Pengembang SHARENA

Website SHARENA dikembangkan oleh lima mahasiswa Program Studi Bisnis Digital:

| Nama | NIM | Peran | Tanggung Jawab |
|---|---|---|---|
| **Sri Bintang Pamungkas** | `24367028` | Project Manager & Business Analyst | Menentukan konsep, tujuan, alur penggunaan, kebutuhan pengguna, pembagian tugas, dan koordinasi tim. |
| **Ilda Hidayati** | `23367028` | UI/UX Designer & Frontend Developer | Merancang tampilan visual, warna, layout responsif, Landing Page, Explore, dan Detail Produk. |
| **Fajar Kurnia** | `23367020` | Backend Developer | Mengembangkan autentikasi, RBAC, sistem penyewaan, transaksi, pembayaran simulasi, dan notifikasi. |
| **Jullyanda Fajar Pratama** | `23367031` | Database Engineer & System Integration | Merancang dan mengelola skema PostgreSQL, relasi tabel, migrasi, seed data, dan integrasi sistem. |
| **Yusma Diana** | `23367055` | QA Engineer & Frontend Developer | Membangun Dashboard (Renter, Owner, Admin), halaman Impact & Notifications, serta pengujian dan perbaikan bug. |

---

## ✨ Fitur Utama

### 1. 🏠 Landing Page (`/`)
- **Hero Section:** Headline *"Barang yang Kamu Butuhkan, Tanpa Harus Membeli"*, subheadline, call-to-action, dan search bar interaktif dengan pemilih kategori.
- **Kategori Unggulan:** 7 kategori barang (Kamera & Fotografi, Outdoor & Camping, Elektronik, Olahraga, Rumah Tangga, Event & Party, Produktivitas).
- **Barang Populer:** Katalog produk dinamis langsung dari basis data PostgreSQL dengan filter instan (Semua, Tarif Sosial, Kamera, Outdoor).
- **Cara Kerja:** Panduan 6 langkah transaksi yang transparan.
- **Dampak Nyata:** Metrik ringkas penghematan penyewa dan pendapatan pemilik.
- **Footer:** Navigasi lengkap, tautan bantuan, dan informasi lisensi.

### 2. 🔍 Halaman Jelajah Barang (`/explore`)
- Menampilkan seluruh katalog barang aktif dari database PostgreSQL.
- **Pencarian Real-Time:** Berdasarkan nama barang atau deskripsi.
- **Filter Multi-Kriteria:** Filter kategori, rentang harga min-max, lokasi/kota, rating bintang minimal, dan checkbox khusus *Tarif Sosial*.
- **Sorting:** Harga terendah, harga tertinggi, terbaru, dan rating tertinggi.
- **Pagination:** Pembagian halaman dinamis.
- **Card Produk:** Menampilkan foto resolusi tinggi, nama, harga sewa per hari, deposit jaminan, lokasi, rating bintang, dan pemilik.

### 3. 📦 Detail Produk & Form Booking (`/product/:id`)
- Galeri foto interaktif dengan thumbnail strip.
- Rincian kondisi barang (*Seperti Baru, Sangat Baik, Baik, Cukup*), aturan sewa, dan informasi pemilik terverifikasi.
- Ulasan dan rating bintang dari transaksi sebelumnya.
- **Form Booking Cerdas:**
  - Pemilihan tanggal mulai dan selesai.
  - Perhitungan otomatis durasi sewa, biaya sewa harian, deposit jaminan, dan total biaya.
  - **Pencegahan Benturan Jadwal (*Collision Prevention*):** Sistem otomatis mendeteksi jika rentang tanggal yang dipilih bertabrakan dengan booking aktif lain dan menolaknya demi mencegah *double booking*.
  - Perjanjian Sewa Digital SHARENA.

### 4. 🎒 Dashboard Penyewa (`/dashboard/renter`)
- Ringkasan statistik aktivitas (Total Transaksi, Menunggu Persetujuan, Rental Berjalan, Selesai).
- Tab Transaksi Sewa dengan filter status lengkap (*Pending, Awaiting Payment, Paid, Ongoing, Completed*).
- Tab Barang Favorit (*Wishlist*) yang terhubung ke database.
- Akses cepat untuk melakukan pembayaran simulasi dan mengajukan pengembalian.

### 5. 🏪 Dashboard Pemilik Barang (`/dashboard/owner`)
- Ringkasan pendapatan sewa (simulasi), jumlah barang aktif, booking masuk (*pending*), dan rating toko pemilik.
- **Manajemen Booking Masuk:** Pemilik dapat langsung menyetujui (*Approve*) atau menolak (*Reject*) permohonan sewa.
- **Manajemen Inventaris Barang:** Tambah barang baru (`/dashboard/owner/add-product`), edit informasi barang, ubah status aktif/nonaktif, dan hapus barang.
- **Konfirmasi Transaksi:** Konfirmasi serah terima fisik unit (*Handover*) dan konfirmasi pengembalian (*Return Confirmation*).
- **Riwayat Pendapatan:** Rincian transaksi nominal sewa masuk dan pencatatan deposit.

### 6. 📄 Halaman Detail Booking & Transaksi (`/booking/:id`)
- Stepper status visual (*Pengajuan &rarr; Disetujui &rarr; Dibayar &rarr; Sewa Berjalan &rarr; Pengembalian &rarr; Selesai*).
- Informasi lengkap identitas penyewa dan pemilik barang.
- Rincian finansial (biaya sewa, deposit jaminan, status pengembalian deposit).
- **Dokumentasi Foto Fisik:** Form upload/URL foto kondisi barang sebelum diserahkan dan saat dikembalikan untuk menjamin transparansi.
- **Fitur Pengaduan Sengketa (*Dispute Resolution*):** Fasilitas bagi pengguna untuk melaporkan kendala ke admin.
- **Ulasan & Rating:** Form penilaian bintang 1-5 dan testimoni setelah rental selesai.

### 7. 🛡️ Dashboard Administrator (`/admin`)
- Ringkasan metrik platform: Total pengguna, pemilik, penyewa, total barang, total transaksi, GMV (*Gross Merchandise Value*), dan sengketa aktif.
- **Manajemen Pengguna:** Pencarian akun, aktivasi/deaktivasi, dan verifikasi identitas akun (*Verified Badge*).
- **Moderasi Barang:** Pengaturan status barang (*active*, *inactive*, *maintenance*).
- **Pengawasan Booking:** Pemantauan seluruh transaksi di platform.
- **Penyelesaian Sengketa (*Dispute Center*):** Evaluasi laporan kendala pengguna dengan input putusan resmi admin.
- **Audit Logs:** Pencatatan otomatis setiap tindakan administratif sistem.

### 8. 🌿 Halaman Dampak Sosial & Ekonomi (`/impact`)
- Metrik nyata dari database: Total barang tersedia, transaksi berhasil, total pengguna aktif, estimasi pendapatan pemilik, dan estimasi penghematan penyewa.
- **Kalkulator Interaktif Penghematan:** Pengguna dapat memilih jenis barang, menentukan durasi sewa, dan melihat perbandingan biaya beli baru vs sewa di SHARENA.
- Spotlight produk bertarif sosial.

### 9. 🔔 Notifikasi Internal Database (`/notifications`)
- Notifikasi otomatis saat booking diajukan, disetujui, dibayar, diserahkan, dikembalikan, ulasan diterima, maupun pengaduan sengketa diperbarui.
- Badge jumlah notifikasi belum dibaca (*unread count*) pada navbar.
- Fitur *Tandai Semua Sudah Dibaca*.

---

## 🛠️ Teknologi yang Digunakan

| Komponen | Teknologi | Deskripsi |
|---|---|---|
| **Frontend Framework** | Vue.js 3 | Composition API (`<script setup>`) responsif |
| **Build Tool** | Vite 6 | Bundling super cepat dengan Hot Module Replacement |
| **Routing** | Vue Router 4 | Client-side routing dengan navigation guards & RBAC |
| **State Management** | Pinia 2 | Manajemen sesi otentikasi, toast, dan favorit |
| **Backend Framework** | Node.js + Express.js | Arsitektur REST API modular |
| **Database** | PostgreSQL 18 | Relational database dengan ACID transactions |
| **Database Driver** | `pg` (node-postgres) | Connection pooling berkinerja tinggi |
| **Autentikasi** | JSON Web Token (JWT) | Sesi aman berbasis token terenkripsi |
| **Enkripsi Password** | `bcryptjs` | Salting dan hashing password 10 rounds |
| **Styling** | Modern CSS | Standar desain startup, tema Emerald Green (#15966B) |

---

## 📁 Struktur Folder

```text
sharena/
├── frontend/                     # Frontend Aplikasi Vue.js 3 + Vite
│   ├── src/
│   │   ├── assets/              # Desain sistem & style global (main.css)
│   │   ├── components/          # TheNavbar, TheFooter, ProductCard, ToastContainer
│   │   ├── pages/               # Landing, Explore, ProductDetail, Login, Register,
│   │   │                        # RenterDashboard, OwnerDashboard, OwnerAddEditProduct,
│   │   │                        # BookingDetail, AdminDashboard, Impact, Notifications, About
│   │   ├── router/              # Konfigurasi Vue Router & route guards
│   │   ├── services/            # Client API (api.js)
│   │   ├── stores/              # Pinia Stores (auth, toast, favorites)
│   │   ├── App.vue              # Root Vue Component
│   │   └── main.js              # Entry Point Frontend
│   ├── dist/                    # Production bundle hasil build
│   ├── index.html
│   ├── package.json
│   └── vite.config.js           # Konfigurasi Vite & proxy ke port 5000
│
├── backend/                      # Backend REST API Node.js + Express
│   ├── src/
│   │   ├── config/              # db.js (PostgreSQL Pool Connection)
│   │   ├── controllers/         # Auth, User, Product, Category, Booking,
│   │   │                        # Payment, Review, Favorite, Notification,
│   │   │                        # Owner, Admin, Impact Controllers
│   │   ├── middleware/          # auth.js (JWT & RBAC), errorHandler.js
│   │   ├── routes/              # Modular Express Routes
│   │   ├── services/            # notificationService.js
│   │   └── app.js               # Express application setup & static serving
│   ├── database/
│   │   ├── migrations/          # 001_initial_schema.sql & run.js
│   │   └── seeds/               # run.js (Data awal realistis & demo akun)
│   ├── tests/                   # integration.test.js (Automated Test Suite)
│   ├── package.json
│   └── server.js                # Server entry point (port 5000)
│
├── .env.example                 # Contoh variabel konfigurasi environment
├── .env                         # Konfigurasi aktif lokal
├── .gitignore
├── package.json                 # Root script runner
└── README.md                    # Dokumentasi lengkap proyek
```

---

## 💻 Persyaratan Sistem
Untuk menjalankan website ini pada komputer Windows 10/11, pastikan telah terpasang:
1. **Node.js** versi 18 ke atas (Direkomendasikan Node.js v20 atau v24).
2. **PostgreSQL** versi 14 ke atas (Terpasang PostgreSQL 18 pada port default atau port 5433).
3. Web browser modern (Google Chrome, Microsoft Edge, Mozilla Firefox).

---

## 🔑 Akun Demo untuk Pengujian
Sistem basis data telah di-seed dengan 3 jenis akun demo siap pakai:

| Peran (Role) | Email | Password | Kegunaan |
|---|---|---|---|
| 🛡️ **ADMIN** | `admin@sharena.test` | `Admin123!` | Akses dashboard admin (`/admin`), kelola pengguna, verifikasi, moderasi barang, audit log, putusan sengketa |
| 💼 **OWNER** | `owner@sharena.test` | `Owner123!` | Akses dashboard pemilik (`/dashboard/owner`), setujui booking, kelola barang, serah terima unit, pantau pendapatan |
| 🎓 **RENTER** | `renter@sharena.test` | `Renter123!` | Akses dashboard penyewa (`/dashboard/renter`), sewa barang, bayar simulasi, ajukan pengembalian, ulasan bintang |

> 💡 *Pada halaman login (`/login`), terdapat tombol klik satu kali (**⚡ Akses Cepat Akun Demo**) untuk memudahkan penguji mengisi email dan password tanpa perlu mengetik manual.*

---

## 🚀 Panduan Instalasi & Menjalankan Website (Windows)

### 1. Masuk ke Direktori Proyek
Buka PowerShell atau Command Prompt pada folder proyek:
```powershell
cd c:\Users\fajar\Downloads\sharena
```

### 2. Konfigurasi Database PostgreSQL & `.env`
Pastikan file `.env` di direktori root dan direktori `backend/` telah sesuai:
```env
PORT=5000
DATABASE_URL=postgresql://postgres@127.0.0.1:5433/sharena
JWT_SECRET=sharena_super_secret_jwt_key_2026_dev_academic
NODE_ENV=development
```
*(Catatan: Sesuaikan port dan username PostgreSQL jika komputer Anda menggunakan konfigurasi berbeda).*

### 3. Jalankan Database Migration & Seed Data
Untuk membuat 13 tabel PostgreSQL dan mengisi data awal realistis (21 barang, 11 pengguna, 7 kategori, transaksi berbagai status, ulasan, notifikasi):
```powershell
# Dari direktori root:
npm run db:reset
```
*Atau secara individual:*
```powershell
cd backend
npm run db:migrate
npm run db:seed
```

### 4. Menjalankan Website

#### Opsi A — Mode Full-Stack Terpadu (Production / Demo)
Menjalankan server backend Express pada port `5000` yang sekaligus menyajikan frontend hasil build:
```powershell
# Jalankan backend
cd backend
node server.js
```
Buka browser pada alamat:
👉 **`http://localhost:5000`**

#### Opsi B — Mode Pengembang (*Vite Dev Server*)
Jika ingin mengedit kode frontend secara langsung dengan HMR (*Hot Module Replacement*):
```powershell
# Terminal 1: Backend API
cd backend
node server.js

# Terminal 2: Frontend Vite
cd frontend
npm run dev
```
Buka browser pada alamat:
👉 **`http://localhost:5173`** *(Vite otomatis me-redirect panggilan `/api` ke backend port 5000).*

---

## 🔄 Sistem Transaksi & Status Booking

Alur transaksi sewa SHARENA dirancang dengan mesin status (*State Machine*) yang disiplin:

```
[ PENDING ] (Penyewa mengajukan sewa)
    │
    ├── (Pemilik Menolak) ──────────> [ REJECTED ]
    │
    ▼ (Pemilik Menyetujui)
[ APPROVED / AWAITING_PAYMENT ]
    │
    ▼ (Penyewa menyelesaikan pembayaran simulasi)
[ PAID ]
    │
    ▼ (Pemilik menyerahkan barang + foto kondisi sebelum sewa)
[ ONGOING ] (Masa sewa berjalan)
    │
    ▼ (Penyewa mengembalikan barang + foto kondisi sesudah sewa)
[ RETURN_REQUESTED ]
    │
    ▼ (Pemilik konfirmasi barang baik + deposit refund simulasi)
[ COMPLETED ] (Selesai ──> Penyewa dapat memberikan rating bintang & ulasan)
```

*Jika terjadi kendala pada tahap `ongoing` atau `return_requested`, pengguna dapat mengalihkan status ke `DISPUTED` untuk ditangani oleh Administrator SHARENA.*

---

## 📡 Dokumentasi REST API

### Health Check
- `GET /api/health` — Status kesehatan server dan koneksi PostgreSQL.

### Autentikasi (`/api/auth`)
- `POST /api/auth/register` — Pendaftaran akun baru (Penyewa / Pemilik).
- `POST /api/auth/login` — Login dengan email & password, mengembalikan token JWT.
- `POST /api/auth/logout` — Mengakhiri sesi pengguna.
- `GET /api/auth/me` — Mengambil data akun yang sedang login (Protected).

### Produk (`/api/products`)
- `GET /api/products` — Mengambil katalog barang (Mendukung parameter `search`, `category`, `min_price`, `max_price`, `location`, `social_price`, `min_rating`, `sort`, `page`, `limit`).
- `GET /api/products/:id` — Detail barang, galeri foto, ulasan, dan tanggal booking aktif.
- `POST /api/products` — Menambahkan barang sewaan baru (Khusus Pemilik & Admin).
- `PUT /api/products/:id` — Memperbarui data barang (Pemilik atau Admin).
- `DELETE /api/products/:id` — Menghapus / menonaktifkan barang.

### Booking & Transaksi (`/api/bookings`)
- `GET /api/bookings` — Daftar booking pengguna sesuai peran.
- `GET /api/bookings/:id` — Detail booking, dokumen perjanjian digital, pembayaran, dan laporan fisik.
- `POST /api/bookings` — Mengajukan permohonan sewa baru (Memvalidasi benturan tanggal).
- `PATCH /api/bookings/:id/status` — Memperbarui status booking sesuai aturan alur transaksi.
- `POST /api/bookings/:id/condition-report` — Mengunggah bukti foto kondisi fisik sebelum/sesudah sewa.
- `POST /api/bookings/:id/dispute` — Mengajukan pengaduan sengketa.

### Pembayaran Simulasi (`/api/payments`)
- `POST /api/payments/simulate` — Melakukan simulasi pembayaran booking (*BCA, Mandiri, QRIS, GoPay*).
- `GET /api/payments/history` — Riwayat transaksi pembayaran pengguna.

### Ulasan (`/api/reviews`)
- `POST /api/reviews` — Memberikan rating bintang (1-5) dan ulasan untuk transaksi berstatus `completed`.
- `GET /api/products/:id/reviews` — Mengambil daftar ulasan untuk suatu barang.

### Favorit (`/api/favorites`)
- `GET /api/favorites` — Mengambil daftar barang yang disukai pengguna.
- `POST /api/favorites` — Menambahkan barang ke daftar favorit.
- `DELETE /api/favorites/:id` — Menghapus barang dari favorit.

### Notifikasi (`/api/notifications`)
- `GET /api/notifications` — Mengambil daftar notifikasi dan jumlah yang belum dibaca.
- `PATCH /api/notifications/:id/read` — Menandai notifikasi telah dibaca.
- `PATCH /api/notifications/read-all` — Menandai seluruh notifikasi telah dibaca.

### Panel Pemilik (`/api/owner`)
- `GET /api/owner/dashboard` — Ringkasan metrik pemilik (pendapatan, jumlah barang, booking masuk).
- `GET /api/owner/products` — Inventaris barang milik pemilik.
- `GET /api/owner/bookings` — Booking sewa yang masuk untuk barang pemilik.
- `GET /api/owner/revenue` — Rincian mutasi nominal sewa masuk.

### Panel Admin (`/api/admin`)
- `GET /api/admin/dashboard` — Statistik keseluruhan platform.
- `GET /api/admin/users` — Daftar seluruh akun pengguna platform.
- `PATCH /api/admin/users/:id/status` — Memperbarui peran dan status verifikasi akun.
- `GET /api/admin/products` — Moderasi seluruh inventaris barang.
- `PATCH /api/admin/products/:id/status` — Memperbarui status barang (*active/inactive*).
- `GET /api/admin/bookings` — Daftar seluruh transaksi booking platform.
- `GET /api/admin/disputes` — Daftar sengketa aktif.
- `PATCH /api/admin/disputes/:id` — Memberikan keputusan resmi penyelesaian sengketa.

### Dampak Sosial & Ekonomi (`/api/impact`)
- `GET /api/impact` — Mengambil metrik estimasi penghematan penyewa, pendapatan pemilik, sirkularitas barang, dan katalog barang tarif sosial.

---

## 🧪 Pengujian Sistem (Testing)

Proyek ini dilengkapi suite pengujian otomatis menyeluruh (*Automated Test Suite*):

```powershell
cd backend
node tests/integration.test.js
```

### Hasil Pengujian:
```text
🧪 Starting Comprehensive SHARENA Backend Test Suite...

1. Testing System Health...
  ✅ PASS: GET /api/health returns 200 OK
  ✅ PASS: PostgreSQL Database is connected
  ✅ PASS: Connected database is "sharena"

2. Testing Categories API...
  ✅ PASS: GET /api/categories returns 200
  ✅ PASS: Has at least 7 categories

3. Testing Products Catalog & Filters...
  ✅ PASS: GET /api/products returns 200
  ✅ PASS: Products list is non-empty
  ✅ PASS: Has at least 20 seeded products in database
  ✅ PASS: Search by keyword "Sony" works
  ✅ PASS: Filter by social_price=true works

4. Testing Product Detail...
  ✅ PASS: GET /api/products/20 returns 200
  ✅ PASS: Product name matches
  ✅ PASS: Returns booked_dates array for calendar collision check

5. Testing Public Impact Metrics...
  ✅ PASS: GET /api/impact returns 200
  ✅ PASS: Impact reports total_products >= 20
  ✅ PASS: Impact reports positive renter savings

6. Testing Authentication & JWT...
  ✅ PASS: Renter login successful with token
  ✅ PASS: Owner login successful with token
  ✅ PASS: Admin login successful with token
  ✅ PASS: GET /api/auth/me returns valid user

7. Testing Security & Role-Based Access Control...
  ✅ PASS: Renter is blocked from /api/admin/dashboard (403 Forbidden)
  ✅ PASS: Renter is blocked from /api/owner/dashboard (403 Forbidden)
  ✅ PASS: Admin can access /api/admin/dashboard

8. Testing Booking Creation & Collision Prevention...
  ✅ PASS: Found product owned by owner@sharena.test
  ✅ PASS: Renter successfully created new booking
  ✅ PASS: Owner approved the booking (status: approved)
  ✅ PASS: Collision detected: Conflicting date booking correctly rejected (409 Conflict)

9. Testing Full Lifecycle State Machine...
  ✅ PASS: Simulated payment succeeded -> status becomes paid
  ✅ PASS: Owner handover confirmed -> status becomes ongoing
  ✅ PASS: Renter return requested -> status becomes return_requested
  ✅ PASS: Owner confirmed return -> status becomes completed & deposit refunded

10. Testing Review Creation after Completion...
  ✅ PASS: Renter submitted review for completed booking

11. Testing Notifications...
  ✅ PASS: Notifications created and retrieved

========================================
🎉 TEST SUMMARY: 33 PASSED, 0 FAILED
========================================
```

---

## 🔧 Troubleshooting

1. **Port PostgreSQL Konflik di Windows:**
   - Secara default SHARENA disetel terhubung ke port `5433` (atau `5432`). Jika PostgreSQL Anda berjalan pada port lain, cukup sesuaikan nilai `DATABASE_URL` di file `.env`.
2. **Error `File npm.ps1 cannot be loaded`:**
   - Di Windows PowerShell, gunakan `npm.cmd` sebagai pengganti `npm` langsung jika eksekusi skrip PowerShell dibatasi oleh sistem.
3. **Penyewa tidak bisa menyewa barang miliknya sendiri:**
   - Sistem SHARENA secara otomatis memblokir pemilik yang mencoba memesan barang yang ia miliki sendiri (*Self-Renting Prevention*). Gunakan akun `renter@sharena.test` untuk menyewa barang milik `owner@sharena.test`.
4. **Jadwal Benturan (*Date Collision*):**
   - Jika tombol booking dinonaktifkan atau muncul peringatan "Jadwal Tidak Tersedia", periksa kalender detail produk dan pilih rentang tanggal yang belum memiliki booking aktif.

---

**SHARENA — Share More, Own Less.**
*Dikembangkan dengan penuh dedikasi sebagai platform Peer-to-Peer Rental Marketplace modern berbasis Sharing Economy.*
"# SHARENA" 
"# SHARENA" 
