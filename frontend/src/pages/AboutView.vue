<template>
  <div class="about-page container">
    <!-- EDITORIAL HEADER -->
    <header class="about-hero">
      <span class="eyebrow">Tentang SHARENA</span>
      <h1 class="hero-title">Revolusi Berbagi Barang untuk Kehidupan Berkelanjutan.</h1>
      <p class="hero-desc">
        SHARENA adalah platform Peer-to-Peer Rental Marketplace berbasis ekonomi berbagi (sharing economy) di Indonesia. Tagline kami <strong>"Share More, Own Less."</strong> mencerminkan keyakinan bahwa akses bersama lebih bernilai daripada kepemilikan yang menumpuk.
      </p>
    </header>

    <!-- CORE VALUES (Open 3-col editorial layout) -->
    <section class="values-strip">
      <div class="value-col">
        <span class="eyebrow">01 / Ekonomi</span>
        <h3>Efisiensi Ekonomi</h3>
        <p>Mengapa harus membeli kamera jutaan rupiah atau tenda mahal jika hanya dipakai sesekali? Sewa cerdas menghemat pengeluaran secara signifikan sekaligus memberi pendapatan pasif bagi pemilik.</p>
      </div>

      <div class="value-col">
        <span class="eyebrow">02 / Lingkungan</span>
        <h3>Keberlanjutan Lingkungan</h3>
        <p>Setiap barang yang disewakan berulang kali mengurangi permintaan produksi barang baru sekali pakai, menekan jejak karbon dan limbah elektronik.</p>
      </div>

      <div class="value-col">
        <span class="eyebrow">03 / Kepercayaan</span>
        <h3>Kepercayaan Komunitas</h3>
        <p>Dengan verifikasi akun, perjanjian sewa digital, dokumentasi foto kondisi sebelum & sesudah, serta simulasi deposit transparan, setiap transaksi terlindungi.</p>
      </div>
    </section>

    <!-- HOW IT WORKS DEEP DIVE -->
    <section class="how-deep">
      <div class="section-head">
        <span class="eyebrow">Alur Sistem</span>
        <h2 class="section-title">Alur Transaksi & Keamanan di SHARENA</h2>
        <p class="section-sub">Dirancang dengan pencegahan benturan jadwal di PostgreSQL dan perlindungan aset dua arah.</p>
      </div>

      <div class="flow-steps">
        <div v-for="(step, idx) in flowSteps" :key="idx" class="flow-item">
          <div class="flow-num">0{{ idx + 1 }}</div>
          <div class="flow-text">
            <strong>{{ step.title }}</strong>
            <p>{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ & POLICY SECTIONS -->
    <section id="help" class="faq-section">
      <span class="eyebrow">Informasi & Kebijakan</span>
      <h2 class="section-title">Pusat Bantuan & FAQ</h2>

      <div class="faq-list">
        <div id="rules" class="faq-item">
          <h4>Apakah sistem pembayaran dan deposit menggunakan uang sungguhan?</h4>
          <p>Dalam versi implementasi proyek akademik ini, sistem pembayaran menggunakan <strong>simulasi pembayaran virtual</strong>. Tidak ada transaksi perbankan riil yang dipotong, namun seluruh pencatatan data, deposit jaminan, dan status di database PostgreSQL berfungsi 100% secara nyata.</p>
        </div>

        <div id="dispute" class="faq-item">
          <h4>Bagaimana jika terjadi kerusakan pada barang atau sengketa?</h4>
          <p>SHARENA menyediakan fitur <strong>Pelaporan Sengketa (Dispute)</strong> dan pencatatan foto kondisi sebelum dan sesudah. Tim Administrator memiliki wewenang menengahi sengketa dan menentukan pengembalian deposit berdasarkan bukti otentik.</p>
        </div>

        <div class="faq-item">
          <h4>Apa itu program "Tarif Sosial"?</h4>
          <p>Tarif Sosial adalah inisiatif kerelawanan pemilik barang untuk menawarkan harga sewa murah bersubsidi bagi mahasiswa atau individu yang memerlukan perlengkapan untuk tugas akhir atau aksi sosial.</p>
        </div>

        <div id="privacy" class="faq-item">
          <h4>Kebijakan Privasi Data</h4>
          <p>Data akun (nama, email, nomor kontak) dilindungi dengan hashing kata sandi (bcryptjs) dan token sesi JWT. SHARENA tidak menyimpan dokumen identitas asli (KTP/SIM) untuk versi demonstrasi akademik.</p>
        </div>

        <div id="terms" class="faq-item">
          <h4>Syarat & Ketentuan Layanan</h4>
          <p>Setiap penyewa wajib menjaga kondisi barang sesuai perjanjian digital SHARENA dan mengembalikan barang sesuai jadwal. Pemilik dilarang menyewakan barang rusak atau berbahaya tanpa keterangan yang jujur.</p>
        </div>

        <div id="contact" class="faq-item">
          <h4>Kontak & Media Sosial</h4>
          <p>Email Dukungan: <strong>halo@sharena.test</strong> · Instagram: <strong>@sharena.id</strong> · Program Studi Bisnis Digital (Proyek Pengembangan Marketplace Berbagi).</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const flowSteps = [
  { title: 'Pencarian Cerdas & Cek Jadwal', desc: 'Pilih barang dan rentang tanggal. Sistem basis data PostgreSQL SHARENA langsung memeriksa ketersediaan dan mencegah benturan jadwal dengan booking aktif lain.' },
  { title: 'Persetujuan Pemilik & Perjanjian Digital', desc: 'Pemilik memeriksa profil penyewa dan menyetujui booking. Perjanjian sewa digital otomatis dicatat dalam sistem.' },
  { title: 'Simulasi Pembayaran & Deposit Terjamin', desc: 'Penyewa menyelesaikan pembayaran simulasi (sewa + deposit jaminan). Pemilik menerima notifikasi seketika.' },
  { title: 'Serah Terima dengan Bukti Foto Fisik', desc: 'Saat serah terima, foto kondisi fisik barang diunggah ke sistem untuk menghindari sengketa cacat bawaan.' },
  { title: 'Pengembalian & Pengembalian Deposit', desc: 'Setelah pemakaian, penyewa mengembalikan barang. Pemilik mengonfirmasi unit dalam kondisi baik, dan deposit disimulasikan kembali.' },
  { title: 'Ulasan & Poin Reputasi', desc: 'Penyewa memberikan ulasan bintang 1–5 untuk memperkuat reputasi pemilik di komunitas.' }
];
</script>

<style scoped>
.about-page {
  padding-top: 40px;
  padding-bottom: 88px;
}

.about-hero {
  padding: 40px 0 48px;
  border-bottom: 1px solid var(--line);
}

.hero-title {
  font-size: clamp(2rem, 3.6vw, 3rem);
  font-weight: 800;
  margin: 12px 0 18px;
  max-width: 820px;
}

.hero-desc {
  font-size: 1.04rem;
  color: var(--charcoal);
  line-height: 1.7;
  max-width: 720px;
}

.values-strip {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid var(--line);
}

.value-col {
  padding: 40px 28px;
  border-right: 1px solid var(--line);
}

.value-col:first-child {
  padding-left: 0;
}

.value-col:last-child {
  border-right: none;
}

.value-col h3 {
  font-size: 1.25rem;
  margin: 10px 0 10px;
}

.value-col p {
  font-size: 0.92rem;
  color: var(--muted);
  line-height: 1.65;
}

.how-deep,
.faq-section {
  padding: 64px 0;
  border-bottom: 1px solid var(--line);
}

.faq-section {
  border-bottom: none;
  padding-bottom: 20px;
}

.section-title {
  font-size: 1.8rem;
  margin: 8px 0 10px;
}

.section-sub {
  color: var(--muted);
  margin-bottom: 36px;
}

.flow-steps {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px 48px;
  margin-top: 32px;
}

.flow-item {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 16px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.flow-num {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1rem;
  color: var(--ink);
}

.flow-text strong {
  display: block;
  font-size: 1.02rem;
  margin-bottom: 6px;
}

.flow-text p {
  font-size: 0.9rem;
  color: var(--muted);
  line-height: 1.6;
}

.faq-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px 48px;
  margin-top: 32px;
}

.faq-item {
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.faq-item h4 {
  font-size: 1.02rem;
  margin-bottom: 8px;
}

.faq-item p {
  font-size: 0.9rem;
  color: var(--muted);
  line-height: 1.65;
}

@media (max-width: 900px) {
  .values-strip,
  .flow-steps,
  .faq-list {
    grid-template-columns: 1fr;
  }
  .value-col {
    border-right: none;
    border-bottom: 1px solid var(--line);
    padding: 28px 0;
  }
  .value-col:last-child {
    border-bottom: none;
  }
}
</style>
