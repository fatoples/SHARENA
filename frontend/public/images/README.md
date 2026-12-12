# Aset Gambar Lokal SHARENA

Seluruh gambar pada aplikasi **SHARENA** kini dimuat secara internal dari folder ini (`frontend/public/images/`) sehingga Anda dapat mengganti gambar secara manual **tanpa mengubah kode Vue atau JavaScript**.

Cukup timpa file dengan **nama file yang sama** (atau perbarui URL pada tabel database / file konfigurasi terkait bila menambah item baru).

---

## Struktur Folder

### 1. `team/` — Foto Profil Tim Pengembang (Meet Our Team)
Digunakan pada section **Meet Our Team** di Landing Page publik (kartu anggota dan modal detail profil):
- `sri-bintang-pamungkas.jpg` — Sri Bintang Pamungkas (Project Manager & Business Analyst)
- `ilda-hidayati.jpg` — Ilda Hidayati (UI/UX Designer & Frontend Developer)
- `fajar-kurnia.jpg` — Fajar Kurnia (Backend Developer)
- `jullyanda-fajar-pratama.jpg` — Jullyanda Fajar Pratama (Database Engineer & System Integration)
- `yusma-diana.jpg` — Yusma Diana (QA Engineer & Frontend Developer)

### 2. `avatars/` — Foto Avatar Pengguna & Default per Role
Avatar default otomatis (digunakan jika pengguna belum mengunggah/mengatur foto profil):
- `renter-default.png` — Avatar default untuk role **RENTER** (Penyewa)
- `owner-default.png` — Avatar default untuk role **OWNER** (Pemilik)
- `admin-default.png` — Avatar default untuk role **ADMIN** (Administrator)

Foto profil akun demo bawaan (dapat langsung ditimpa dengan foto pilihan):
- `admin-utama.jpg`
- `owner-reza.jpg`, `owner-budi.jpg`, `owner-citra.jpg`, `owner-dimas.jpg`, `owner-eka.jpg`
- `renter-rian.jpg`, `renter-nadia.jpg`, `renter-agus.jpg`, `renter-siti.jpg`, `renter-faris.jpg`

### 3. `products/` — Foto Katalog Barang Sewaan
- `product-placeholder.png` — Placeholder lokal otomatis jika gambar produk belum tersedia atau gagal dimuat.
- Foto produk bawaan sesuai slug produk (`sony-alpha-a7-iii-kit-1.jpg`, `sony-alpha-a7-iii-kit-2.jpg`, `dji-rs-3-pro-gimbal.jpg`, `dji-mini-3-pro-drone-combo.jpg`, `canon-eos-80d-kit-social.jpg`, `tenda-eiger-guardian-4p.jpg`, `tas-carrier-osprey-atmos-65l.jpg`, `paket-cooking-set-camping.jpg`, `sleeping-bag-naturehike-cwm400.jpg`, `jbl-eon-one-compact.jpg`, `shure-blx288-dual-mic.png`, `godox-tl60-rgb-tube-light-kit.jpg`, `proyektor-epson-eb-e500.jpg`, `sony-playstation-5-disc-edition.jpg`, `ipad-pro-11-m2-apple-pencil.jpg`, `karcher-k2-pressure-washer.jpg`, `deerma-by200-carpet-cleaner.jpg`, `tangga-teleskopik-4-4m.jpg`, `brompton-m6l-racing-green.jpg`, `yonex-astrox-88d-pro.jpg`, `wacom-intuos-pro-medium.jpg`, `bosch-cordless-drill-gsb185.jpg`).
- **Catatan Upload Produk Baru**: Saat pemilik mengunggah foto barang melalui aplikasi, backend menyimpan file ke folder `backend/uploads/` dan menyajikannya lewat `/uploads/<nama-file>`.

### 4. `banners/` — Gambar Hero & Visual Landing Page
- `hero-primary.jpg` — Visual produk utama pada Hero section Landing Page
- `hero-secondary.jpg` — Visual produk pendukung pada Hero section Landing Page

---

## Format & Rekomendasi
- Gunakan format **JPG/JPEG**, **PNG**, atau **WebP** agar optimal di semua browser modern.
- Disarankan menjaga ukuran file di bawah **500 KB** agar halaman tetap ringan saat dimuat.
