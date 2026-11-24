<template>
  <footer class="footer-wrapper">
    <div class="container footer-content">
      <div class="footer-brand">
        <div class="brand-logo">
          <div class="logo-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span class="logo-name">SHARENA</span>
        </div>
        <p class="brand-desc">
          Platform Peer-to-Peer Rental Marketplace terdepan di Indonesia. Mengoptimalkan aset barang yang jarang digunakan melalui ekosistem ekonomi berbagi yang aman, transparan, dan berkelanjutan.
        </p>
        <div class="tagline-chip">"Share More, Own Less."</div>
      </div>

      <div class="footer-links-col">
        <h4 class="col-title">Navigasi Utama</h4>
        <ul class="col-list">
          <li><router-link to="/">Beranda</router-link></li>
          <li><router-link to="/explore">Jelajahi Semua Barang</router-link></li>
          <li><router-link to="/impact">Dampak Ekonomi & Sosial</router-link></li>
          <li><router-link to="/about">Cara Kerja Platform</router-link></li>
          <li><router-link to="/register">Daftar Akun Baru</router-link></li>
        </ul>
      </div>

      <div class="footer-links-col">
        <h4 class="col-title">Kategori Populer</h4>
        <ul class="col-list">
          <li><router-link to="/explore?category=kamera">Kamera & Fotografi</router-link></li>
          <li><router-link to="/explore?category=outdoor-camping">Outdoor & Camping</router-link></li>
          <li><router-link to="/explore?category=elektronik">Elektronik & Gadget</router-link></li>
          <li><router-link to="/explore?category=event-party">Event & Perlengkapan Pesta</router-link></li>
          <li><router-link to="/explore?category=rumah-tangga">Peralatan Rumah Tangga</router-link></li>
        </ul>
      </div>

      <div class="footer-links-col">
        <h4 class="col-title">Keamanan & Bantuan</h4>
        <ul class="col-list">
          <li><a href="#rules">Simulasi Deposit & Jaminan</a></li>
          <li><a href="#agreement">Perjanjian Sewa Digital</a></li>
          <li><a href="#dispute">Resolusi Pengaduan Sengketa</a></li>
          <li><a href="#privacy">Kebijakan Privasi Data</a></li>
          <li><a href="#terms">Syarat & Ketentuan Layanan</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="container footer-bottom-inner">
        <div>&copy; 2026 SHARENA Marketplace. Dikembangkan sebagai Proyek Full-Stack Peer-to-Peer Rental. Seluruh hak cipta dilindungi.</div>
        <div class="footer-badges">
          <span class="secure-badge">🔒 JWT Encrypted</span>
          <span class="secure-badge">🛡️ Role-Based Guard</span>
          <span class="secure-badge">🌱 Sharing Economy</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-wrapper {
  background-color: #1A2421;
  color: #D1D5DB;
  border-top: 1px solid #2B3834;
  margin-top: 80px;
}

.footer-content {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 40px;
  padding-top: 60px;
  padding-bottom: 50px;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  background: var(--primary);
  color: #ffffff;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-name {
  font-family: var(--font-heading);
  font-size: 1.3rem;
  font-weight: 800;
  color: #ffffff;
}

.brand-desc {
  font-size: 0.88rem;
  color: #9CA3AF;
  line-height: 1.6;
}

.tagline-chip {
  display: inline-block;
  align-self: flex-start;
  padding: 4px 12px;
  background-color: rgba(21, 150, 107, 0.2);
  color: #6EE7B7;
  border-radius: 9999px;
  font-size: 0.8rem;
  font-weight: 600;
}

.col-title {
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.col-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.col-list a {
  color: #9CA3AF;
  font-size: 0.88rem;
  transition: color 0.2s;
}

.col-list a:hover {
  color: #10B981;
}

.footer-bottom {
  border-top: 1px solid #2A3632;
  padding: 20px 0;
  font-size: 0.82rem;
  color: #6B7280;
}

.footer-bottom-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-badges {
  display: flex;
  gap: 8px;
}

.secure-badge {
  background-color: #24302C;
  color: #9CA3AF;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.72rem;
  font-weight: 600;
}

@media (max-width: 900px) {
  .footer-content {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .footer-content {
    grid-template-columns: 1fr;
  }
  .footer-bottom-inner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
