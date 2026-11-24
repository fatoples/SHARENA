<template>
  <div class="about-page container">
    <div class="about-hero card">
      <div class="hero-inner">
        <span class="badge badge-category mb-2">Tentang Kami</span>
        <h1 class="hero-title">Revolusi Berbagi Barang untuk Kehidupan Berkelanjutan</h1>
        <p class="hero-desc">
          SHARENA adalah platform Peer-to-Peer Rental Marketplace yang didirikan dengan semangat ekonomi berbagi (sharing economy) di Indonesia. Tagline kami <strong>"Share More, Own Less."</strong> mencerminkan keyakinan bahwa akses lebih berharga daripada beban kepemilikan.
        </p>
      </div>
    </div>

    <!-- CORE VALUES -->
    <div class="values-grid">
      <div class="value-card card">
        <div class="value-icon">💡</div>
        <h3>Efisiensi Ekonomi</h3>
        <p>Mengapa harus membeli kamera jutaan rupiah atau tenda mahal jika hanya dipakai dua kali setahun? Sewa cerdas menghemat pengeluaran Anda hingga 90%.</p>
      </div>

      <div class="value-card card">
        <div class="value-icon">🌱</div>
        <h3>Keberlanjutan Lingkungan</h3>
        <p>Setiap barang yang disewakan berulang kali berarti berkurangnya permintaan produksi barang sekali pakai, menekan jejak karbon dan tumpukan limbah elektronik.</p>
      </div>

      <div class="value-card card">
        <div class="value-icon">🤝</div>
        <h3>Kepercayaan Komunitas</h3>
        <p>Dengan sistem verifikasi identitas, perjanjian digital, dokumentasi foto fisik sebelum & sesudah, serta deposit aman, setiap transaksi terlindungi.</p>
      </div>
    </div>

    <!-- HOW IT WORKS DEEP DIVE -->
    <section class="how-deep card">
      <h2 class="section-title text-center">Alur Transaksi & Keamanan di SHARENA</h2>
      <p class="section-sub text-center">Dirancang dengan arsitektur pencegahan benturan jadwal dan perlindungan aset dua arah.</p>

      <div class="flow-steps">
        <div class="flow-item">
          <div class="flow-num">1</div>
          <div class="flow-text">
            <strong>Pencarian Cerdas & Cek Jadwal</strong>
            <p>Pilih barang dan rentang tanggal. Sistem basis data PostgreSQL SHARENA langsung memeriksa ketersediaan dan mencegah benturan jadwal dengan booking aktif lain.</p>
          </div>
        </div>

        <div class="flow-item">
          <div class="flow-num">2</div>
          <div class="flow-text">
            <strong>Persetujuan Pemilik & Perjanjian Digital</strong>
            <p>Pemilik memeriksa profil penyewa dan menyetujui booking. Perjanjian sewa digital otomatis dicatat dalam sistem.</p>
          </div>
        </div>

        <div class="flow-item">
          <div class="flow-num">3</div>
          <div class="flow-text">
            <strong>Simulasi Pembayaran & Deposit Terjamin</strong>
            <p>Penyewa menyelesaikan pembayaran simulasi (sewa + deposit jaminan). Pemilik menerima notifikasi seketika.</p>
          </div>
        </div>

        <div class="flow-item">
          <div class="flow-num">4</div>
          <div class="flow-text">
            <strong>Serah Terima dengan Bukti Foto Fisik</strong>
            <p>Saat serah terima, foto kondisi fisik barang diunggah ke sistem untuk menghindari sengketa cacat bawaan.</p>
          </div>
        </div>

        <div class="flow-item">
          <div class="flow-num">5</div>
          <div class="flow-text">
            <strong>Pengembalian & Pengembalian Deposit</strong>
            <p>Setelah pemakaian, penyewa mengembalikan barang. Pemilik mengonfirmasi unit dalam kondisi baik, dan deposit otomatis disimulasikan kembali ke akun penyewa.</p>
          </div>
        </div>

        <div class="flow-item">
          <div class="flow-num">6</div>
          <div class="flow-text">
            <strong>Ulasan & Poin Reputasi</strong>
            <p>Penyewa memberikan ulasan bintang 1-5 untuk memperkuat reputasi pemilik di komunitas.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="faq-section card">
      <h2 class="section-title">Pertanyaan yang Sering Diajukan (FAQ)</h2>
      <div class="faq-list">
        <div class="faq-item">
          <h4>Apakah sistem pembayaran menggunakan uang sungguhan?</h4>
          <p>Dalam versi implementasi proyek akademik ini, sistem pembayaran menggunakan <strong>simulasi pembayaran virtual</strong>. Tidak ada transaksi perbankan riil yang dipotong, namun seluruh pencatatan data dan status di database PostgreSQL berfungsi 100% secara nyata.</p>
        </div>

        <div class="faq-item">
          <h4>Bagaimana jika terjadi kerusakan pada barang?</h4>
          <p>SHARENA menyediakan fitur <strong>Pelaporan Sengketa (Dispute)</strong> dan pencatatan foto kondisi sebelum dan sesudah. Tim Administrator memiliki wewenang menengahi sengketa dan menentukan pengembalian deposit berdasarkan bukti otentik.</p>
        </div>

        <div class="faq-item">
          <h4>Apa itu program "Tarif Sosial"?</h4>
          <p>Tarif Sosial adalah inisiatif kerelawanan pemilik barang untuk menawarkan harga sewa murah bersubsidi bagi mahasiswa atau individu yang memerlukan perlengkapan untuk tugas akhir atau aksi sosial.</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.about-page {
  padding-top: 30px;
  padding-bottom: 70px;
}

.about-hero {
  background: linear-gradient(135deg, #105C46 0%, #15966B 100%);
  color: #ffffff;
  padding: 50px 40px;
  margin-bottom: 32px;
  border-radius: var(--radius-xl);
}

.hero-inner {
  max-width: 800px;
}

.hero-title {
  color: #ffffff;
  font-size: 2.2rem;
  font-weight: 800;
  margin: 10px 0 16px;
  line-height: 1.25;
}

.hero-desc {
  font-size: 1.05rem;
  color: #D1FAE5;
  line-height: 1.6;
}

.values-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.value-card {
  padding: 30px 24px;
}

.value-icon {
  font-size: 2.2rem;
  margin-bottom: 14px;
}

.value-card h3 {
  font-size: 1.2rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.value-card p {
  font-size: 0.9rem;
  color: var(--text-muted);
  line-height: 1.55;
}

.how-deep {
  padding: 40px;
  margin-bottom: 40px;
}

.section-title {
  font-size: 1.7rem;
  font-weight: 800;
  margin-bottom: 8px;
}

.section-sub {
  color: var(--text-muted);
  font-size: 0.95rem;
  margin-bottom: 36px;
}

.text-center {
  text-align: center;
}

.flow-steps {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 780px;
  margin: 0 auto;
}

.flow-item {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.flow-num {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--primary);
  color: #ffffff;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.flow-text strong {
  display: block;
  font-size: 1.05rem;
  margin-bottom: 4px;
}

.flow-text p {
  font-size: 0.9rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.faq-section {
  padding: 40px;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 24px;
}

.faq-item h4 {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--secondary);
  margin-bottom: 6px;
}

.faq-item p {
  font-size: 0.92rem;
  color: var(--text-muted);
  line-height: 1.55;
}
</style>
