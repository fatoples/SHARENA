<template>
  <footer class="footer-wrapper">
    <div class="container footer-top">
      <div class="footer-brand">
        <div class="brand-row">
          <div class="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span class="logo-name">SHARENA</span>
        </div>
        <p class="brand-desc">
          Platform Peer-to-Peer Rental Marketplace berbasis sharing economy. Mengoptimalkan pemanfaatan barang berkualitas melalui akses bersama yang transparan dan berkelanjutan.
        </p>
        <div class="tagline-label">"Share More, Own Less."</div>
      </div>

      <div class="footer-cols">
        <div class="footer-col">
          <h4 class="col-title">Navigasi</h4>
          <ul class="col-list">
            <li><router-link to="/">Beranda</router-link></li>
            <li><router-link to="/explore">Jelajahi Barang</router-link></li>
            <li><router-link to="/#how-it-works">Cara Kerja</router-link></li>
            <li><router-link to="/impact">Dampak Ekonomi & Sosial</router-link></li>
            <li><router-link to="/#meet-our-team">Meet Our Team</router-link></li>
            <li><router-link to="/about">Tentang SHARENA</router-link></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4 class="col-title">Kategori</h4>
          <ul class="col-list">
            <li><router-link to="/explore?category=kamera">Kamera & Fotografi</router-link></li>
            <li><router-link to="/explore?category=outdoor-camping">Outdoor & Camping</router-link></li>
            <li><router-link to="/explore?category=elektronik">Elektronik</router-link></li>
            <li><router-link to="/explore?category=event-party">Event & Party</router-link></li>
            <li><router-link to="/explore?category=rumah-tangga">Rumah Tangga</router-link></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4 class="col-title">Keamanan & Bantuan</h4>
          <ul class="col-list">
            <li><router-link to="/about#help">Pusat Bantuan</router-link></li>
            <li><router-link to="/about#rules">Simulasi Deposit & Jaminan</router-link></li>
            <li><router-link to="/about#privacy">Kebijakan Privasi</router-link></li>
            <li><router-link to="/about#terms">Syarat & Ketentuan</router-link></li>
            <li><router-link to="/about#contact">Kontak & Media Sosial</router-link></li>
          </ul>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="container footer-bottom-inner">
        <div>&copy; 2026 SHARENA Marketplace. Program Studi Bisnis Digital. Seluruh hak cipta dilindungi.</div>
        <div class="footer-meta">
          <span>JWT Authenticated</span>
          <span>·</span>
          <span>PostgreSQL ACID</span>
          <span>·</span>
          <span>Sharing Economy</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-wrapper {
  background-color: var(--ink);
  color: #D4D4D4;
  border-top: 1px solid var(--charcoal);
  margin-top: 100px;
}

.footer-top {
  display: grid;
  grid-template-columns: 1.3fr 2fr;
  gap: 64px;
  padding-top: 72px;
  padding-bottom: 64px;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-mark {
  background: var(--white);
  color: var(--ink);
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-name {
  font-family: var(--font-heading);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: var(--white);
}

.brand-desc {
  font-size: 0.88rem;
  color: #A3A3A3;
  line-height: 1.65;
  max-width: 360px;
}

.tagline-label {
  font-family: var(--font-heading);
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--white);
  font-weight: 600;
}

.footer-cols {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
}

.col-title {
  color: var(--white);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 18px;
}

.col-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.col-list a {
  color: #A3A3A3;
  font-size: 0.86rem;
  transition: color 0.2s, transform 0.2s;
  display: inline-block;
}

.col-list a:hover {
  color: var(--white);
  transform: translateX(3px);
}

.footer-bottom {
  border-top: 1px solid var(--charcoal);
  padding: 24px 0;
  font-size: 0.78rem;
  color: #777777;
}

.footer-bottom-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-meta {
  display: flex;
  gap: 10px;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

@media (max-width: 900px) {
  .footer-top {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}

@media (max-width: 600px) {
  .footer-cols {
    grid-template-columns: 1fr 1fr;
  }
  .footer-bottom-inner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
