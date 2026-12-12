<template>
  <div class="impact-page container">
    <!-- EDITORIAL HERO -->
    <header class="impact-hero">
      <div class="hero-inner">
        <span class="eyebrow">Keberlanjutan & Dampak Sosial</span>
        <h1 class="hero-title">Dampak Ekonomi & Sosial Ekonomi Berbagi</h1>
        <p class="hero-desc">
          SHARENA membangun ekosistem di mana kepemilikan barang tidak lagi menjadi beban finansial, melainkan aset sirkular yang memberi nilai ekonomi bagi pemilik dan penghematan nyata bagi penyewa.
        </p>
        <div class="disclaimer-line">
          {{ stats?.disclaimer || 'Seluruh angka penghematan dan dampak ekonomi merupakan estimasi berbasis data transaksi di sistem SHARENA.' }}
        </div>
      </div>
    </header>

    <!-- OPEN ARCHITECTURAL METRICS STRIP (No repetitive stat boxes) -->
    <section class="metrics-strip">
      <div class="metric-cell">
        <span class="eyebrow">01 / Ekonomi Pemilik</span>
        <div class="stat-val">Rp {{ formatRupiah(stats?.estimated_owner_earnings || 0) }}</div>
        <div class="stat-lbl">Estimasi Pendapatan Tambahan Pemilik</div>
        <p class="stat-footnote">Dari transaksi sewa aktif dan selesai yang tercatat di PostgreSQL.</p>
      </div>

      <div class="metric-cell">
        <span class="eyebrow">02 / Penghematan Penyewa</span>
        <div class="stat-val">Rp {{ formatRupiah(stats?.estimated_renter_savings || 0) }}</div>
        <div class="stat-lbl">Estimasi Penghematan Pengeluaran</div>
        <p class="stat-footnote">Selisih estimasi harga beli baru dikurangi total biaya sewa.</p>
      </div>

      <div class="metric-cell">
        <span class="eyebrow">03 / Sirkularitas Aset</span>
        <div class="stat-val">{{ stats?.reused_items_count || 0 }} Aset</div>
        <div class="stat-lbl">Barang Digunakan Kembali</div>
        <p class="stat-footnote">Mengurangi pembelian berlebih untuk kebutuhan sementara.</p>
      </div>

      <div class="metric-cell">
        <span class="eyebrow">04 / Akses Sosial</span>
        <div class="stat-val">{{ stats?.social_price_products || 0 }} Barang</div>
        <div class="stat-lbl">Barang Bertarif Sosial</div>
        <p class="stat-footnote">Ditawarkan pemilik dengan tarif subsidi bagi pelajar, mahasiswa, dan komunitas.</p>
      </div>
    </section>

    <!-- INTERACTIVE SAVINGS CALCULATOR -->
    <section class="calculator-section">
      <div class="calc-grid">
        <div class="calc-copy">
          <span class="eyebrow">Simulasi Penghematan</span>
          <h2 class="calc-title">Kalkulator Penghematan Sewa vs Beli</h2>
          <p class="calc-desc">
            Pilih jenis barang dan rencana durasi sewa untuk melihat estimasi perbandingan biaya beli baru dibandingkan menyewa di SHARENA.
          </p>

          <div class="calc-inputs">
            <div class="form-group">
              <label class="form-label">Pilih Barang</label>
              <select v-model="calcItem" class="form-select">
                <option v-for="item in sampleCalculatorItems" :key="item.name" :value="item">
                  {{ item.name }} (~Rp {{ formatRupiah(item.retailPrice) }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Durasi Pemakaian (Hari)</label>
              <input v-model.number="calcDays" type="number" min="1" max="30" class="form-input" />
            </div>
          </div>
        </div>

        <div class="calc-result-panel">
          <div class="calc-res-row">
            <span class="res-lbl">Estimasi Harga Beli Baru</span>
            <span class="res-num">Rp {{ formatRupiah(calcItem.retailPrice) }}</span>
          </div>
          <div class="calc-res-row">
            <span class="res-lbl">Biaya Sewa di SHARENA ({{ calcDays }} Hari)</span>
            <span class="res-num">Rp {{ formatRupiah(calcItem.rentalPerDay * calcDays) }}</span>
          </div>
          <div class="calc-res-highlight">
            <span class="eyebrow eyebrow-light">Potensi Penghematan (Estimasi)</span>
            <div class="res-num-lg">
              Rp {{ formatRupiah(Math.max(0, calcItem.retailPrice - (calcItem.rentalPerDay * calcDays))) }}
            </div>
            <div class="save-percent">
              Hemat ~{{ Math.max(0, Math.round((1 - (calcItem.rentalPerDay * calcDays) / calcItem.retailPrice) * 100)) }}% dibandingkan membeli baru
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SOCIAL TARIFF SPOTLIGHT -->
    <section class="social-spotlight-section">
      <div class="section-head">
        <div>
          <span class="eyebrow">Kontribusi Sosial Komunitas</span>
          <h2 class="section-title">Barang Bertarif Sosial</h2>
          <p class="section-desc">Peralatan dengan tarif subsidi khusus untuk tugas mahasiswa, riset, dan kegiatan sosial.</p>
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
import { ref, onMounted } from 'vue';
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
  padding-top: 40px;
  padding-bottom: 88px;
}

.impact-hero {
  padding: 40px 0 48px;
  border-bottom: 1px solid var(--line);
}

.hero-inner {
  max-width: 780px;
}

.hero-title {
  font-size: clamp(2rem, 3.6vw, 3rem);
  font-weight: 800;
  margin: 12px 0 18px;
}

.hero-desc {
  font-size: 1.02rem;
  color: var(--charcoal);
  line-height: 1.7;
  margin-bottom: 20px;
}

.disclaimer-line {
  font-size: 0.82rem;
  color: var(--muted);
  border-left: 2px solid var(--ink);
  padding-left: 14px;
}

.metrics-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--line);
}

.metric-cell {
  padding: 36px 24px 36px 0;
  border-right: 1px solid var(--line);
  padding-left: 24px;
}

.metric-cell:first-child {
  padding-left: 0;
}

.metric-cell:last-child {
  border-right: none;
}

.stat-val {
  font-family: var(--font-heading);
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--ink);
  margin: 10px 0 6px;
}

.stat-lbl {
  font-size: 0.92rem;
  font-weight: 700;
  margin-bottom: 6px;
}

.stat-footnote {
  font-size: 0.8rem;
  color: var(--muted);
  line-height: 1.5;
}

/* CALCULATOR */
.calculator-section {
  padding: 64px 0;
  border-bottom: 1px solid var(--line);
}

.calc-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 56px;
  align-items: center;
}

.calc-title {
  font-size: 1.75rem;
  margin: 8px 0 12px;
}

.calc-desc {
  color: var(--muted);
  font-size: 0.94rem;
  margin-bottom: 28px;
}

.calc-result-panel {
  background: var(--alabaster);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.calc-res-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
  gap: 12px;
}

.res-lbl {
  font-size: 0.84rem;
  color: var(--muted);
}

.res-num {
  font-family: var(--font-heading);
  font-size: 1.18rem;
  font-weight: 700;
}

.calc-res-highlight {
  background: var(--ink);
  color: var(--white);
  padding: 22px;
  border-radius: var(--radius-sm);
}

.eyebrow-light {
  color: #A3A3A3;
}

.res-num-lg {
  font-family: var(--font-heading);
  font-size: 1.9rem;
  font-weight: 800;
  margin: 6px 0 4px;
}

.save-percent {
  font-size: 0.82rem;
  color: #D4D4D4;
}

/* SPOTLIGHT */
.social-spotlight-section {
  padding-top: 64px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 36px;
}

.section-title {
  font-size: 1.8rem;
  margin: 6px 0;
}

.section-desc {
  color: var(--muted);
  font-size: 0.94rem;
}

.social-products-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 36px 24px;
}

@media (max-width: 1024px) {
  .metrics-strip {
    grid-template-columns: repeat(2, 1fr);
  }
  .metric-cell:nth-child(2) {
    border-right: none;
  }
  .metric-cell {
    border-bottom: 1px solid var(--line);
    padding: 24px 16px;
  }
  .calc-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .social-products-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .metrics-strip {
    grid-template-columns: 1fr;
  }
  .metric-cell {
    border-right: none;
    padding: 20px 0;
  }
  .social-products-grid {
    grid-template-columns: 1fr;
  }
}
</style>
