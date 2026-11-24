<template>
  <div class="impact-page container">
    <!-- HERO HEADER -->
    <div class="impact-hero card">
      <div class="hero-inner">
        <span class="badge badge-social mb-2">🌿 Nilai Berkelanjutan SHARENA</span>
        <h1 class="hero-title">Dampak Ekonomi & Sosial Ekonomi Berbagi</h1>
        <p class="hero-desc">
          SHARENA bukan sekadar marketplace transaksi sewa. Kami membangun ekosistem di mana kepemilikan barang tidak lagi menjadi beban, melainkan aset sirkular yang memberikan manfaat ekonomi nyata bagi pemilik dan penghematan besar bagi penyewa.
        </p>

        <div class="disclaimer-badge">
          📌 {{ stats?.disclaimer || 'Seluruh angka penghematan dan dampak ekonomi merupakan estimasi berbasis data transaksi di sistem SHARENA.' }}
        </div>
      </div>
    </div>

    <!-- LIVE METRICS GRID FROM DATABASE -->
    <div class="metrics-grid">
      <div class="impact-stat-card card">
        <div class="stat-top">
          <span class="stat-icon">💰</span>
          <span class="stat-category">Ekonomi Pemilik</span>
        </div>
        <div class="stat-val">Rp {{ formatRupiah(stats?.estimated_owner_earnings || 0) }}</div>
        <div class="stat-lbl">Estimasi Pendapatan Tambahan Pemilik</div>
        <p class="stat-footnote">Dari transaksi sewa aktif dan selesai yang tercatat di database.</p>
      </div>

      <div class="impact-stat-card card">
        <div class="stat-top">
          <span class="stat-icon">🏷️</span>
          <span class="stat-category">Penghematan Penyewa</span>
        </div>
        <div class="stat-val">Rp {{ formatRupiah(stats?.estimated_renter_savings || 0) }}</div>
        <div class="stat-lbl">Estimasi Penghematan Pengeluaran</div>
        <p class="stat-footnote">Dihitung dari selisih perkiraan harga beli baru dikurangi biaya sewa.</p>
      </div>

      <div class="impact-stat-card card">
        <div class="stat-top">
          <span class="stat-icon">🔄</span>
          <span class="stat-category">Sirkularitas Aset</span>
        </div>
        <div class="stat-val">{{ stats?.reused_items_count || 0 }} Aset</div>
        <div class="stat-lbl">Barang Digunakan Berulang Kali</div>
        <p class="stat-footnote">Mengurangi pembelian berlebihan atas barang yang hanya dibutuhkan temporer.</p>
      </div>

      <div class="impact-stat-card card">
        <div class="stat-top">
          <span class="stat-icon">🎓</span>
          <span class="stat-category">Akses Sosial</span>
        </div>
        <div class="stat-val">{{ stats?.social_price_products || 0 }} Barang</div>
        <div class="stat-lbl">Barang Bertarif Sosial / Mahasiswa</div>
        <p class="stat-footnote">Disediakan pemilik dengan subsidi harga untuk mendukung edukasi & UMKM.</p>
      </div>
    </div>

    <!-- INTERACTIVE SAVINGS CALCULATOR -->
    <section class="calculator-section card">
      <div class="calc-header">
        <h2 class="calc-title">🧮 Kalkulator Simulasi Penghematan Anda</h2>
        <p class="calc-desc">Lihat berapa rupiah yang bisa Anda hemat dengan menyewa di SHARENA dibanding membeli unit baru.</p>
      </div>

      <div class="calc-body">
        <div class="calc-inputs-row">
          <div class="form-group flex-1">
            <label class="form-label">Pilih Barang yang Anda Butuhkan</label>
            <select v-model="calcItem" class="form-select">
              <option v-for="item in sampleCalculatorItems" :key="item.name" :value="item">
                {{ item.name }} (Harga Beli ~Rp {{ formatRupiah(item.retailPrice) }})
              </option>
            </select>
          </div>

          <div class="form-group flex-1">
            <label class="form-label">Rencana Durasi Pemakaian (Hari)</label>
            <input v-model.number="calcDays" type="number" min="1" max="30" class="form-input" />
          </div>
        </div>

        <!-- Calculated Result Box -->
        <div class="calc-result-box">
          <div class="calc-res-item">
            <span class="res-lbl">Biaya Membeli Unit Baru</span>
            <span class="res-num text-danger">Rp {{ formatRupiah(calcItem.retailPrice) }}</span>
          </div>

          <div class="calc-res-sep">VS</div>

          <div class="calc-res-item">
            <span class="res-lbl">Biaya Sewa di SHARENA ({{ calcDays }} Hari)</span>
            <span class="res-num text-primary">Rp {{ formatRupiah(calcItem.rentalPerDay * calcDays) }}</span>
          </div>

          <div class="calc-res-sep">=</div>

          <div class="calc-res-item highlight-saving">
            <span class="res-lbl">Potensi Penghematan Anda</span>
            <span class="res-num-lg">Rp {{ formatRupiah(Math.max(0, calcItem.retailPrice - (calcItem.rentalPerDay * calcDays))) }}</span>
            <span class="save-percent">(Hemat ~{{ Math.round((1 - (calcItem.rentalPerDay * calcDays) / calcItem.retailPrice) * 100) }}%)</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SOCIAL TARIFF SPOTLIGHT -->
    <section class="social-spotlight-section">
      <div class="section-header">
        <div>
          <span class="section-tag">Kontribusi Sosial Komunitas</span>
          <h2 class="section-title">Barang dengan Tarif Sosial Terverifikasi</h2>
          <p class="section-desc">Peralatan yang ditawarkan oleh pemilik dengan diskon khusus untuk tugas mahasiswa, riset, atau aksi sosial.</p>
        </div>
        <router-link to="/explore?social_price=true" class="btn btn-outline">
          Lihat Semua Tarif Sosial &rarr;
        </router-link>
      </div>

      <div class="social-products-grid">
        <ProductCard
          v-for="prod in stats?.social_products || []"
          :key="prod.id"
          :product="prod"
        />
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard.vue';

const stats = ref(null);

const sampleCalculatorItems = [
  { name: 'Kamera Mirrorless Full-Frame Sony A7 III', retailPrice: 24000000, rentalPerDay: 220000 },
  { name: 'Drone DJI Mini 3 Pro 4K', retailPrice: 13500000, rentalPerDay: 250000 },
  { name: 'Tenda Camping Dome 4 Person Double Layer', retailPrice: 1800000, rentalPerDay: 60000 },
  { name: 'Gimbal Stabilizer DJI RS 3 Pro', retailPrice: 11000000, rentalPerDay: 150000 },
  { name: 'Proyektor Epson 3300 Lumens', retailPrice: 5200000, rentalPerDay: 95000 },
  { name: 'Sepeda Lipat Komuter', retailPrice: 8500000, rentalPerDay: 100000 }
];

const calcItem = ref(sampleCalculatorItems[0]);
const calcDays = ref(3);

function formatRupiah(val) {
  return Number(val || 0).toLocaleString('id-ID');
}

async function loadImpact() {
  try {
    const res = await api.impact.getStats();
    stats.value = res.data;
  } catch (e) {
    console.error('Failed to load impact stats', e);
  }
}

onMounted(() => {
  loadImpact();
});
</script>

<style scoped>
.impact-page {
  padding-top: 30px;
  padding-bottom: 70px;
}

.impact-hero {
  background: linear-gradient(135deg, #105C46 0%, #15966B 100%);
  color: #ffffff;
  padding: 48px 40px;
  margin-bottom: 32px;
  border-radius: var(--radius-xl);
}

.hero-inner {
  max-width: 820px;
}

.hero-title {
  color: #ffffff;
  font-size: 2.3rem;
  font-weight: 800;
  margin: 12px 0;
  line-height: 1.2;
}

.hero-desc {
  font-size: 1.05rem;
  color: #D1FAE5;
  line-height: 1.6;
  margin-bottom: 24px;
}

.disclaimer-badge {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 8px 14px;
  border-radius: var(--radius-md);
  font-size: 0.8rem;
  color: #E2E8F0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.impact-stat-card {
  padding: 24px;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.stat-icon {
  font-size: 1.8rem;
}

.stat-category {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--primary);
  background: var(--accent);
  padding: 2px 8px;
  border-radius: 9999px;
}

.stat-val {
  font-size: 1.8rem;
  font-weight: 800;
  font-family: var(--font-heading);
  color: var(--secondary);
  margin-bottom: 4px;
}

.stat-lbl {
  font-weight: 700;
  font-size: 0.95rem;
  margin-bottom: 6px;
}

.stat-footnote {
  font-size: 0.78rem;
  color: var(--text-muted);
  line-height: 1.35;
}

/* CALCULATOR */
.calculator-section {
  padding: 36px 40px;
  margin-bottom: 50px;
}

.calc-title {
  font-size: 1.5rem;
  font-weight: 800;
  margin-bottom: 6px;
}

.calc-desc {
  color: var(--text-muted);
  font-size: 0.95rem;
  margin-bottom: 28px;
}

.calc-inputs-row {
  display: flex;
  gap: 20px;
  margin-bottom: 24px;
}

.calc-result-box {
  background: #f8faf9;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.calc-res-item {
  display: flex;
  flex-direction: column;
}

.res-lbl {
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 600;
  margin-bottom: 4px;
}

.res-num {
  font-size: 1.3rem;
  font-weight: 800;
  font-family: var(--font-heading);
}

.calc-res-sep {
  font-size: 1.2rem;
  font-weight: 800;
  color: #cbd5e1;
}

.highlight-saving {
  background: var(--accent);
  padding: 12px 18px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(21, 150, 107, 0.2);
}

.res-num-lg {
  font-size: 1.7rem;
  font-weight: 800;
  font-family: var(--font-heading);
  color: var(--secondary);
}

.save-percent {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--primary);
}

/* SPOTLIGHT */
.social-products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}

@media (max-width: 768px) {
  .calculator-section {
    padding: 24px 20px;
  }
  .calc-inputs-row {
    flex-direction: column;
  }
  .calc-result-box {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
