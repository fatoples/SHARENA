<template>
  <div class="admin-analytics">
    <!-- TOP EDITORIAL HEADER & EXPORTS -->
    <div class="analytics-top">
      <div class="top-copy">
        <span class="eyebrow">Ringkasan Performa Platform</span>
        <p class="page-desc">
          Pantau pertumbuhan aktivitas penyewaan, performa transaksi, kontribusi pemilik, dan dampak ekonomi platform SHARENA.
        </p>
      </div>

      <div class="export-actions">
        <button
          type="button"
          class="btn btn-outline btn-sm"
          :disabled="loading || exporting !== ''"
          @click="handleExport('csv')"
        >
          {{ exporting === 'csv' ? 'Menyiapkan CSV...' : 'Export CSV' }}
        </button>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="loading || exporting !== ''"
          @click="handleExport('pdf')"
        >
          {{ exporting === 'pdf' ? 'Menyiapkan PDF...' : 'Export PDF' }}
        </button>
      </div>
    </div>

    <!-- FILTER TOOLBAR -->
    <section class="filter-bar" aria-label="Filter Laporan Analitik">
      <div class="period-pills" role="group" aria-label="Periode Laporan">
        <button
          v-for="p in PERIOD_OPTIONS"
          :key="p.value"
          type="button"
          :class="['period-pill', { active: filters.period === p.value }]"
          @click="setPeriod(p.value)"
        >
          {{ p.label }}
        </button>
      </div>

      <div class="secondary-filters">
        <label class="filter-select-wrap">
          <span class="filter-label">Status</span>
          <select v-model="filters.status" class="filter-select" @change="fetchAnalytics">
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="awaiting_payment">Awaiting Payment</option>
            <option value="paid">Paid</option>
            <option value="ongoing">Ongoing</option>
            <option value="return_requested">Return Requested</option>
            <option value="completed">Completed</option>
            <option value="disputed">Disputed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>

        <label class="filter-select-wrap">
          <span class="filter-label">Aktivitas</span>
          <select v-model="filters.activity" class="filter-select" @change="fetchAnalytics">
            <option value="all">Semua Aktivitas</option>
            <option value="social">Tarif Sosial</option>
            <option value="regular">Tarif Reguler</option>
          </select>
        </label>
      </div>
    </section>

    <!-- ACTIVE PERIOD CONTEXT STRIP -->
    <div v-if="report" class="active-context">
      <span>
        Periode ditampilkan:
        <strong>{{ report.filters.period_label }}</strong>
        ({{ report.filters.range_label }})
      </span>
      <span class="ctx-sep">&bull;</span>
      <span>Status: <strong>{{ report.filters.status_label }}</strong></span>
      <span class="ctx-sep">&bull;</span>
      <span>Aktivitas: <strong>{{ report.filters.activity_label }}</strong></span>
    </div>

    <!-- LOADING / ERROR -->
    <div v-if="loading" class="loading-stack">
      <div class="skeleton" style="height: 160px;"></div>
      <div class="skeleton" style="height: 300px;"></div>
    </div>

    <div v-else-if="errorMsg" class="error-banner">
      <p>{{ errorMsg }}</p>
      <button type="button" class="btn btn-outline btn-sm" @click="fetchAnalytics">Muat Ulang</button>
    </div>

    <template v-else-if="report">
      <!-- 1. RINGKASAN KPI UTAMA (OPEN HAIRLINE GRID) -->
      <section class="kpi-section" aria-label="Ringkasan KPI Utama">
        <div class="kpi-grid">
          <div v-for="item in kpiItems" :key="item.key" class="kpi-cell">
            <div class="kpi-head">
              <span class="kpi-label">{{ item.label }}</span>
              <span
                v-if="item.comp?.available"
                :class="['delta-badge', `delta-${item.comp.direction}`]"
              >
                <span aria-hidden="true">{{ item.comp.direction === 'up' ? '▲' : item.comp.direction === 'down' ? '▼' : '•' }}</span>
                {{ item.comp.percent > 0 ? `+${item.comp.percent}%` : `${item.comp.percent}%` }}
              </span>
            </div>

            <div class="kpi-value">{{ item.formatted }}</div>
            <p class="kpi-caption">{{ item.caption }}</p>
            <p class="kpi-compare">
              <template v-if="item.comp?.available">
                Sebelumnya: {{ item.prevFormatted }}
              </template>
              <template v-else>
                {{ item.comp?.note || 'Tidak ada data pembanding' }}
              </template>
            </p>
          </div>
        </div>
      </section>

      <!-- 2. GRAFIK TREN TRANSAKSI DAN BOOKING -->
      <section class="editorial-section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Tren Transaksi dan Booking</h2>
            <p class="section-sub">
              Agregasi {{ granularityLabel }} berdasarkan tanggal pembuatan booking pada periode terpilih.
            </p>
          </div>

          <div class="metric-tabs" role="tablist" aria-label="Metrik Grafik Tren">
            <button
              v-for="m in METRIC_OPTIONS"
              :key="m.value"
              type="button"
              role="tab"
              :aria-selected="activeMetric === m.value"
              :class="['metric-tab', { active: activeMetric === m.value }]"
              @click="activeMetric = m.value"
            >
              {{ m.label }}
            </button>
          </div>
        </div>

        <div v-if="trendPoints.length === 0" class="empty-block">
          Belum ada data tren untuk ditampilkan pada rentang filter ini.
        </div>

        <div v-else class="chart-stage" @mouseleave="hoveredIdx = null">
          <div class="chart-legend">
            <span v-if="activeMetric === 'bookings'" class="legend-item">
              <span class="legend-swatch solid"></span> Jumlah Booking
            </span>
            <span v-if="activeMetric === 'transaction_value' || activeMetric === 'compare_value'" class="legend-item">
              <span class="legend-swatch solid"></span> Nilai Transaksi (Sewa + Deposit)
            </span>
            <span v-if="activeMetric === 'rental_revenue' || activeMetric === 'compare_value'" class="legend-item">
              <span class="legend-swatch dashed"></span> Pendapatan Sewa Murni
            </span>
          </div>

          <div class="svg-wrap">
            <svg
              viewBox="0 0 840 280"
              class="trend-svg"
              role="img"
              aria-label="Grafik Tren Transaksi dan Booking"
            >
              <!-- Horizontal gridlines & Y ticks -->
              <g v-for="tick in yTicks" :key="tick.y">
                <line
                  :x1="CHART_PAD.left"
                  :x2="CHART_W - CHART_PAD.right"
                  :y1="tick.y"
                  :y2="tick.y"
                  stroke="#EBEBEB"
                  stroke-width="1"
                />
                <text
                  :x="CHART_PAD.left - 10"
                  :y="tick.y + 4"
                  text-anchor="end"
                  class="axis-text"
                >
                  {{ tick.label }}
                </text>
              </g>

              <!-- Primary area fill -->
              <path
                v-if="primaryAreaPath"
                :d="primaryAreaPath"
                fill="rgba(17, 17, 17, 0.06)"
              />

              <!-- Secondary dashed line (when comparing transaction vs rental revenue) -->
              <path
                v-if="activeMetric === 'compare_value' && secondaryLinePath"
                :d="secondaryLinePath"
                fill="none"
                stroke="#666666"
                stroke-width="2"
                stroke-dasharray="5 4"
                stroke-linejoin="round"
                stroke-linecap="round"
              />

              <!-- Primary line -->
              <path
                v-if="primaryLinePath"
                :d="primaryLinePath"
                fill="none"
                stroke="#111111"
                stroke-width="2.2"
                stroke-linejoin="round"
                stroke-linecap="round"
              />

              <!-- Active crosshair -->
              <line
                v-if="hoveredPoint"
                :x1="hoveredPoint.x"
                :x2="hoveredPoint.x"
                :y1="CHART_PAD.top"
                :y2="CHART_H - CHART_PAD.bottom"
                stroke="#BDBDBD"
                stroke-width="1"
                stroke-dasharray="3 3"
              />

              <!-- Data dots -->
              <g v-for="(pt, idx) in chartCoords" :key="pt.key">
                <circle
                  v-if="activeMetric === 'compare_value'"
                  :cx="pt.x"
                  :cy="pt.ySecondary"
                  :r="hoveredIdx === idx ? 4.5 : 2.5"
                  fill="#666666"
                  stroke="#FFFFFF"
                  stroke-width="1.5"
                />
                <circle
                  :cx="pt.x"
                  :cy="pt.yPrimary"
                  :r="hoveredIdx === idx ? 5.5 : chartCoords.length <= 16 ? 3.2 : 0"
                  fill="#111111"
                  stroke="#FFFFFF"
                  stroke-width="1.8"
                />
              </g>

              <!-- X axis labels -->
              <g v-for="lbl in xAxisLabels" :key="lbl.key">
                <text
                  :x="lbl.x"
                  :y="CHART_H - 8"
                  text-anchor="middle"
                  class="axis-text"
                >
                  {{ lbl.label }}
                </text>
              </g>

              <!-- Interactive hit columns -->
              <rect
                v-for="(pt, idx) in chartCoords"
                :key="`hit-${pt.key}`"
                :x="pt.hitX"
                :y="CHART_PAD.top"
                :width="pt.hitWidth"
                :height="CHART_H - CHART_PAD.top - CHART_PAD.bottom"
                fill="transparent"
                class="hit-col"
                @mouseenter="hoveredIdx = idx"
                @focus="hoveredIdx = idx"
                tabindex="0"
              />
            </svg>

            <!-- Floating Tooltip -->
            <div
              v-if="hoveredPoint"
              class="chart-tooltip"
              :style="tooltipStyle"
            >
              <div class="tt-date">{{ hoveredPoint.full_label }}</div>
              <div class="tt-row">
                <span>Booking</span>
                <strong>{{ hoveredPoint.total_bookings }}</strong>
              </div>
              <div class="tt-row">
                <span>Nilai Transaksi</span>
                <strong>Rp {{ formatRupiah(hoveredPoint.transaction_value) }}</strong>
              </div>
              <div class="tt-row">
                <span>Pendapatan Sewa</span>
                <strong>Rp {{ formatRupiah(hoveredPoint.rental_revenue) }}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. ANALISIS STATUS BOOKING -->
      <section class="editorial-section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Analisis Status Booking</h2>
            <p class="section-sub">
              Distribusi unik setiap booking berdasarkan status transaksi aktual di database.
            </p>
          </div>
        </div>

        <div class="status-layout">
          <div class="donut-panel">
            <svg viewBox="0 0 220 220" class="donut-svg" role="img" aria-label="Donut Chart Status Booking">
              <circle
                cx="110"
                cy="110"
                r="76"
                fill="none"
                stroke="#F0F0EE"
                stroke-width="26"
              />
              <circle
                v-for="seg in donutSegments"
                :key="seg.status"
                cx="110"
                cy="110"
                r="76"
                fill="none"
                :stroke="seg.color"
                :stroke-width="hoveredStatus === seg.status ? 30 : 26"
                :stroke-dasharray="`${seg.dash} ${DONUT_CIRC}`"
                :stroke-dashoffset="seg.offset"
                transform="rotate(-90 110 110)"
                class="donut-seg"
                @mouseenter="hoveredStatus = seg.status"
                @mouseleave="hoveredStatus = null"
              />
              <text x="110" y="104" text-anchor="middle" class="donut-center-num">
                {{ hoveredStatusObj ? hoveredStatusObj.count : report.kpis.total_bookings }}
              </text>
              <text x="110" y="124" text-anchor="middle" class="donut-center-lbl">
                {{ hoveredStatusObj ? hoveredStatusObj.label : 'Total Booking' }}
              </text>
            </svg>
          </div>

          <div class="status-table-panel">
            <div
              v-for="(item, idx) in report.status_distribution.items"
              :key="item.status"
              :class="['status-row', { highlighted: hoveredStatus === item.status }]"
              @mouseenter="hoveredStatus = item.status"
              @mouseleave="hoveredStatus = null"
            >
              <div class="status-name-col">
                <span class="status-dot" :style="{ background: STATUS_PALETTE[idx % STATUS_PALETTE.length] }"></span>
                <div>
                  <span class="status-label">{{ item.label }}</span>
                  <span class="status-code">{{ item.status }}</span>
                </div>
              </div>

              <div class="status-bar-col">
                <div class="status-bar-track">
                  <div
                    class="status-bar-fill"
                    :style="{
                      width: `${item.percentage}%`,
                      background: STATUS_PALETTE[idx % STATUS_PALETTE.length]
                    }"
                  ></div>
                </div>
              </div>

              <div class="status-num-col">
                <strong>{{ item.count }}</strong>
                <span class="status-pct">{{ item.percentage }}%</span>
              </div>
            </div>

            <p class="status-insight">
              <template v-if="report.status_distribution.dominant">
                Status paling dominan:
                <strong>{{ report.status_distribution.dominant.label }}</strong>
                ({{ report.status_distribution.dominant.count }} transaksi / {{ report.status_distribution.dominant.percentage }}%).
              </template>
              <template v-else>
                Belum ada transaksi booking pada filter periode ini.
              </template>
            </p>
          </div>
        </div>
      </section>

      <!-- 4. ANALISIS PERFORMA PEMILIK & PRODUK -->
      <section class="editorial-section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Performa Pemilik &amp; Produk</h2>
            <p class="section-sub">
              Ringkasan partisipasi pemilik barang, permintaan produk, dan kategori terpopuler.
            </p>
          </div>
        </div>

        <div class="perf-split">
          <!-- PERFORMA PEMILIK -->
          <div class="perf-block">
            <div class="perf-block-header">
              <h3>Performa Pemilik</h3>
              <div class="mini-stats">
                <span>Pemilik Aktif: <strong>{{ report.owner_performance.active_owners }}</strong></span>
                <span>Punya Produk Aktif: <strong>{{ report.owner_performance.owners_with_active_products }}</strong></span>
              </div>
            </div>

            <div class="sub-tabs">
              <button
                type="button"
                :class="['sub-tab', { active: ownerSortMode === 'bookings' }]"
                @click="ownerSortMode = 'bookings'"
              >
                Booking Terbanyak
              </button>
              <button
                type="button"
                :class="['sub-tab', { active: ownerSortMode === 'revenue' }]"
                @click="ownerSortMode = 'revenue'"
              >
                Nilai Transaksi Tertinggi
              </button>
            </div>

            <div v-if="activeOwnerList.length === 0" class="empty-inline">
              Belum ada aktivitas penyewaan pemilik yang cukup untuk peringkat pada filter ini.
            </div>

            <table v-else class="minimal-table">
              <thead>
                <tr>
                  <th>Pemilik</th>
                  <th class="num">Booking</th>
                  <th class="num">Nilai Transaksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="owner in activeOwnerList" :key="owner.owner_id">
                  <td><strong>{{ owner.owner_name }}</strong></td>
                  <td class="num">{{ owner.booking_count }}</td>
                  <td class="num">Rp {{ formatRupiah(owner.transaction_value) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- PERFORMA PRODUK & KATEGORI -->
          <div class="perf-block">
            <div class="perf-block-header">
              <h3>Performa Produk</h3>
              <div class="mini-stats">
                <span>Aktif: <strong>{{ report.product_performance.active_products }}</strong></span>
                <span>Nonaktif/Maintenance: <strong>{{ report.product_performance.inactive_products + report.product_performance.maintenance_products }}</strong></span>
              </div>
            </div>

            <div class="sub-tabs">
              <button
                type="button"
                :class="['sub-tab', { active: productSortMode === 'bookings' }]"
                @click="productSortMode = 'bookings'"
              >
                Sering Disewa
              </button>
              <button
                type="button"
                :class="['sub-tab', { active: productSortMode === 'revenue' }]"
                @click="productSortMode = 'revenue'"
              >
                Transaksi Tertinggi
              </button>
              <button
                type="button"
                :class="['sub-tab', { active: productSortMode === 'categories' }]"
                @click="productSortMode = 'categories'"
              >
                Kategori Diminati
              </button>
            </div>

            <template v-if="productSortMode === 'categories'">
              <div v-if="report.product_performance.top_categories.length === 0" class="empty-inline">
                Belum ada penyewaan per kategori pada filter ini.
              </div>
              <table v-else class="minimal-table">
                <thead>
                  <tr>
                    <th>Kategori</th>
                    <th class="num">Booking</th>
                    <th class="num">Porsi</th>
                    <th class="num">Nilai Transaksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="cat in report.product_performance.top_categories" :key="cat.category_id">
                    <td><strong>{{ cat.category_name }}</strong></td>
                    <td class="num">{{ cat.booking_count }}</td>
                    <td class="num">{{ cat.share_percent }}%</td>
                    <td class="num">Rp {{ formatRupiah(cat.transaction_value) }}</td>
                  </tr>
                </tbody>
              </table>
            </template>

            <template v-else>
              <div v-if="activeProductList.length === 0" class="empty-inline">
                Belum ada penyewaan produk yang cukup untuk peringkat pada filter ini.
              </div>
              <table v-else class="minimal-table">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th class="num">Booking</th>
                    <th class="num">Nilai Transaksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="prod in activeProductList" :key="prod.product_id">
                    <td>
                      <div class="prod-name-cell">
                        <strong>{{ prod.product_name }}</strong>
                        <span class="prod-meta">
                          {{ prod.category_name }}
                          <span v-if="prod.social_price" class="social-tag">Tarif Sosial</span>
                        </span>
                      </div>
                    </td>
                    <td class="num">{{ prod.booking_count }}</td>
                    <td class="num">Rp {{ formatRupiah(prod.transaction_value) }}</td>
                  </tr>
                </tbody>
              </table>
            </template>
          </div>
        </div>
      </section>

      <!-- 5. ANALISIS DAMPAK TARIF SOSIAL -->
      <section class="social-band" aria-label="Analisis Dampak Tarif Sosial">
        <div class="section-head">
          <div>
            <span class="eyebrow">Social Tariff Impact</span>
            <h2 class="section-title">Analisis Dampak Tarif Sosial</h2>
          </div>
        </div>

        <div class="social-metrics-grid">
          <div class="social-stat">
            <span class="kpi-label">Produk Tarif Sosial</span>
            <div class="social-val">{{ report.social_tariff.active_social_products }} Unit</div>
            <span class="kpi-compare">Dari {{ report.social_tariff.total_social_products }} produk sosial terdaftar</span>
          </div>

          <div class="social-stat">
            <span class="kpi-label">Booking Tarif Sosial</span>
            <div class="social-val">{{ report.social_tariff.social_bookings_count }} Booking</div>
            <span class="kpi-compare">
              {{ report.social_tariff.social_booking_share_percent }}% dari total booking periode ini
            </span>
          </div>

          <div class="social-stat">
            <span class="kpi-label">Estimasi Penghematan Tarif Sosial</span>
            <div class="social-val">Rp {{ formatRupiah(report.social_tariff.social_estimated_savings) }}</div>
            <span class="kpi-compare">Dihitung hanya dari booking tarif sosial terbayar/selesai</span>
          </div>

          <div class="social-stat">
            <span class="kpi-label">Nilai Subsidi / Potongan</span>
            <div class="social-val-muted">Belum Tersedia</div>
            <span class="kpi-compare">{{ report.social_tariff.subsidy_note }}</span>
          </div>
        </div>

        <p class="social-disclaimer">
          Catatan Metodologi: {{ report.social_tariff.savings_disclaimer }}
        </p>
      </section>

      <!-- 6. PLATFORM INSIGHTS -->
      <section class="editorial-section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Platform Insights</h2>
            <p class="section-sub">
              Temuan otomatis yang dihitung langsung dari data transaksi dan katalog SHARENA.
            </p>
          </div>
        </div>

        <ol class="insights-list">
          <li v-for="(ins, idx) in report.insights" :key="idx" class="insight-item">
            <span class="insight-index">{{ String(idx + 1).padStart(2, '0') }}</span>
            <div class="insight-body">
              <div class="insight-title">{{ ins.title }}</div>
              <p class="insight-text">{{ ins.text }}</p>
            </div>
          </li>
        </ol>

        <div class="methodology-foot">
          <p v-for="(note, nIdx) in report.methodology_notes" :key="nIdx">&bull; {{ note }}</p>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../../services/api';
import { useToastStore } from '../../stores/toast';

const toast = useToastStore();

const PERIOD_OPTIONS = [
  { value: '7d', label: '7 Hari Terakhir' },
  { value: '30d', label: '30 Hari Terakhir' },
  { value: '90d', label: '90 Hari Terakhir' },
  { value: 'ytd', label: 'Tahun Ini' },
  { value: 'all', label: 'Semua Waktu' }
];

const METRIC_OPTIONS = [
  { value: 'bookings', label: 'Jumlah Booking' },
  { value: 'transaction_value', label: 'Nilai Transaksi' },
  { value: 'rental_revenue', label: 'Pendapatan Sewa' },
  { value: 'compare_value', label: 'Transaksi vs Sewa' }
];

const STATUS_PALETTE = [
  '#111111',
  '#2E2E2E',
  '#4D4D4D',
  '#6E6E6E',
  '#8C8C8C',
  '#ADADAD',
  '#C9C9C9',
  '#DEDEDE',
  '#EBEBEB',
  '#F2F2F2'
];

const CHART_W = 840;
const CHART_H = 280;
const CHART_PAD = { top: 20, right: 20, bottom: 34, left: 68 };
const DONUT_RADIUS = 76;
const DONUT_CIRC = 2 * Math.PI * DONUT_RADIUS;

const filters = ref({
  period: '30d',
  status: 'all',
  activity: 'all'
});

const loading = ref(true);
const errorMsg = ref('');
const exporting = ref('');
const report = ref(null);
const activeMetric = ref('bookings');
const hoveredIdx = ref(null);
const hoveredStatus = ref(null);
const ownerSortMode = ref('bookings');
const productSortMode = ref('bookings');

function formatRupiah(val) {
  return Math.round(Number(val || 0)).toLocaleString('id-ID');
}

function formatAxisVal(val, isMoney) {
  if (!isMoney) return String(Math.round(val));
  if (val >= 1000000) return `${(val / 1000000).toFixed(1).replace('.0', '')}jt`;
  if (val >= 1000) return `${Math.round(val / 1000)}rb`;
  return String(Math.round(val));
}

const kpiItems = computed(() => {
  if (!report.value) return [];
  const k = report.value.kpis;
  const c = k.comparisons || {};
  return [
    {
      key: 'total_bookings',
      label: 'Total Booking',
      formatted: `${k.total_bookings}`,
      prevFormatted: `${c.total_bookings?.prev_value ?? 0}`,
      caption: 'Seluruh booking tercatat dalam filter terpilih',
      comp: c.total_bookings
    },
    {
      key: 'total_transaction_value',
      label: 'Total Nilai Transaksi',
      formatted: `Rp ${formatRupiah(k.total_transaction_value)}`,
      prevFormatted: `Rp ${formatRupiah(c.total_transaction_value?.prev_value)}`,
      caption: 'Nilai sewa + deposit untuk booking terbayar/berjalan/selesai',
      comp: c.total_transaction_value
    },
    {
      key: 'rental_revenue',
      label: 'Pendapatan Sewa',
      formatted: `Rp ${formatRupiah(k.rental_revenue)}`,
      prevFormatted: `Rp ${formatRupiah(c.rental_revenue?.prev_value)}`,
      caption: 'Pendapatan sewa murni di luar uang jaminan deposit',
      comp: c.rental_revenue
    },
    {
      key: 'completed_bookings',
      label: 'Booking Berhasil',
      formatted: `${k.completed_bookings}`,
      prevFormatted: `${c.completed_bookings?.prev_value ?? 0}`,
      caption: 'Transaksi penyewaan berstatus selesai',
      comp: c.completed_bookings
    },
    {
      key: 'avg_booking_value',
      label: 'Rata-rata Nilai Booking',
      formatted: `Rp ${formatRupiah(k.avg_booking_value)}`,
      prevFormatted: `Rp ${formatRupiah(c.avg_booking_value?.prev_value)}`,
      caption: k.realized_bookings > 0 ? `Rata-rata dari ${k.realized_bookings} transaksi terbayar` : 'Belum ada transaksi terbayar',
      comp: c.avg_booking_value
    },
    {
      key: 'estimated_renter_savings',
      label: 'Total Penghematan Penyewa',
      formatted: `Rp ${formatRupiah(k.estimated_renter_savings)}`,
      prevFormatted: `Rp ${formatRupiah(c.estimated_renter_savings?.prev_value)}`,
      caption: k.savings_eligible_bookings > 0 ? `Estimasi vs harga ritel (${k.savings_eligible_bookings} transaksi)` : 'Belum ada transaksi pembanding ritel',
      comp: c.estimated_renter_savings
    }
  ];
});

const granularityLabel = computed(() => {
  const g = report.value?.filters?.granularity;
  if (g === 'day') return 'harian';
  if (g === 'week') return 'mingguan';
  return 'bulanan';
});

const trendPoints = computed(() => report.value?.trend || []);

const chartMaxY = computed(() => {
  const pts = trendPoints.value;
  if (pts.length === 0) return 4;
  let max = 0;
  for (const pt of pts) {
    if (activeMetric.value === 'bookings') {
      max = Math.max(max, pt.total_bookings);
    } else if (activeMetric.value === 'rental_revenue') {
      max = Math.max(max, pt.rental_revenue);
    } else {
      max = Math.max(max, pt.transaction_value, pt.rental_revenue);
    }
  }
  if (max === 0) return activeMetric.value === 'bookings' ? 4 : 100000;
  return max * 1.15;
});

const yTicks = computed(() => {
  const isMoney = activeMetric.value !== 'bookings';
  const max = chartMaxY.value;
  const steps = 4;
  const plotH = CHART_H - CHART_PAD.top - CHART_PAD.bottom;
  const ticks = [];
  for (let i = 0; i <= steps; i++) {
    const val = (max / steps) * i;
    const y = CHART_H - CHART_PAD.bottom - (plotH * i) / steps;
    ticks.push({
      y,
      label: formatAxisVal(val, isMoney)
    });
  }
  return ticks;
});

const chartCoords = computed(() => {
  const pts = trendPoints.value;
  const count = pts.length;
  if (count === 0) return [];
  const plotW = CHART_W - CHART_PAD.left - CHART_PAD.right;
  const plotH = CHART_H - CHART_PAD.top - CHART_PAD.bottom;
  const max = chartMaxY.value || 1;
  const colW = count > 1 ? plotW / (count - 1) : plotW;

  return pts.map((pt, idx) => {
    const x = count === 1 ? CHART_PAD.left + plotW / 2 : CHART_PAD.left + (plotW * idx) / (count - 1);
    const valPrimary =
      activeMetric.value === 'bookings'
        ? pt.total_bookings
        : activeMetric.value === 'rental_revenue'
        ? pt.rental_revenue
        : pt.transaction_value;
    const valSecondary = pt.rental_revenue;

    const yPrimary = CHART_H - CHART_PAD.bottom - (valPrimary / max) * plotH;
    const ySecondary = CHART_H - CHART_PAD.bottom - (valSecondary / max) * plotH;

    return {
      ...pt,
      x,
      yPrimary,
      ySecondary,
      hitX: count === 1 ? CHART_PAD.left : Math.max(CHART_PAD.left, x - colW / 2),
      hitWidth: count === 1 ? plotW : colW
    };
  });
});

const primaryLinePath = computed(() => {
  const coords = chartCoords.value;
  if (coords.length === 0) return '';
  return coords.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.yPrimary.toFixed(1)}`).join(' ');
});

const secondaryLinePath = computed(() => {
  const coords = chartCoords.value;
  if (coords.length === 0) return '';
  return coords.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.ySecondary.toFixed(1)}`).join(' ');
});

const primaryAreaPath = computed(() => {
  const coords = chartCoords.value;
  if (coords.length < 2) return '';
  const baseY = (CHART_H - CHART_PAD.bottom).toFixed(1);
  const line = primaryLinePath.value;
  const lastX = coords[coords.length - 1].x.toFixed(1);
  const firstX = coords[0].x.toFixed(1);
  return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
});

const xAxisLabels = computed(() => {
  const coords = chartCoords.value;
  if (coords.length <= 8) return coords;
  const step = Math.ceil(coords.length / 7);
  return coords.filter((_, idx) => idx === 0 || idx === coords.length - 1 || idx % step === 0);
});

const hoveredPoint = computed(() => {
  if (hoveredIdx.value === null) return null;
  return chartCoords.value[hoveredIdx.value] || null;
});

const tooltipStyle = computed(() => {
  if (!hoveredPoint.value) return {};
  const pctLeft = (hoveredPoint.value.x / CHART_W) * 100;
  const alignRight = pctLeft > 65;
  return {
    left: alignRight ? 'auto' : `${Math.max(4, pctLeft)}%`,
    right: alignRight ? `${Math.max(4, 100 - pctLeft)}%` : 'auto'
  };
});

const donutSegments = computed(() => {
  const items = report.value?.status_distribution?.items || [];
  const total = items.reduce((sum, i) => sum + i.count, 0);
  if (total === 0) return [];
  let acc = 0;
  return items
    .map((item, idx) => ({ ...item, color: STATUS_PALETTE[idx % STATUS_PALETTE.length] }))
    .filter((i) => i.count > 0)
    .map((item) => {
      const dash = (item.count / total) * DONUT_CIRC;
      const offset = -acc;
      acc += dash;
      return {
        ...item,
        dash,
        offset
      };
    });
});

const hoveredStatusObj = computed(() => {
  if (!hoveredStatus.value || !report.value) return null;
  return report.value.status_distribution.items.find((s) => s.status === hoveredStatus.value) || null;
});

const activeOwnerList = computed(() => {
  if (!report.value) return [];
  return ownerSortMode.value === 'revenue'
    ? report.value.owner_performance.top_by_revenue
    : report.value.owner_performance.top_by_bookings;
});

const activeProductList = computed(() => {
  if (!report.value) return [];
  return productSortMode.value === 'revenue'
    ? report.value.product_performance.top_by_revenue
    : report.value.product_performance.top_by_bookings;
});

function setPeriod(periodVal) {
  if (filters.value.period === periodVal) return;
  filters.value.period = periodVal;
  fetchAnalytics();
}

async function fetchAnalytics() {
  loading.value = true;
  errorMsg.value = '';
  hoveredIdx.value = null;
  try {
    const res = await api.admin.getAnalytics(filters.value);
    report.value = res.data;
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat laporan analitik.';
  } finally {
    loading.value = false;
  }
}

async function handleExport(format) {
  exporting.value = format;
  try {
    const blob = await api.admin.exportAnalytics({ ...filters.value, format });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sharena-laporan-analitik-${filters.value.period}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(`Laporan ${format.toUpperCase()} berhasil diunduh.`);
  } catch (err) {
    toast.error(err.message || `Gagal mengekspor laporan ${format.toUpperCase()}.`);
  } finally {
    exporting.value = '';
  }
}

onMounted(() => {
  fetchAnalytics();
});
</script>

<style scoped>
.admin-analytics {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.analytics-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  flex-wrap: wrap;
}

.page-desc {
  color: var(--muted);
  font-size: 0.94rem;
  margin-top: 6px;
  max-width: 680px;
}

.export-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* FILTER BAR */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}

.period-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.period-pill {
  background: transparent;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 7px 13px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.18s ease;
}

.period-pill:hover {
  border-color: var(--ink);
  color: var(--ink);
}

.period-pill.active {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--white);
}

.secondary-filters {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-select-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 0.74rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.filter-select {
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 6px 10px;
  font-size: 0.82rem;
  background: var(--white);
  color: var(--ink);
  cursor: pointer;
}

.active-context {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.82rem;
  color: var(--muted);
  margin-top: -14px;
}

.active-context strong {
  color: var(--ink);
}

.loading-stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.error-banner {
  padding: 20px;
  border: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

/* KPI OPEN HAIRLINE GRID */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--ink);
  border-left: 1px solid var(--line);
}

.kpi-cell {
  padding: 20px 22px;
  border-right: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  background: var(--white);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kpi-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.kpi-label {
  font-family: var(--font-heading);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.delta-badge {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 2px;
}

.delta-up {
  background: #111111;
  color: #FFFFFF;
}

.delta-down {
  background: #F3F3F1;
  color: #555555;
  border: 1px solid #D4D4D0;
}

.delta-flat {
  background: var(--alabaster);
  color: var(--muted);
}

.kpi-value {
  font-family: var(--font-heading);
  font-size: clamp(1.35rem, 2vw, 1.75rem);
  font-weight: 800;
  color: var(--ink);
  letter-spacing: -0.02em;
  margin-top: 2px;
}

.kpi-caption {
  font-size: 0.8rem;
  color: var(--charcoal);
}

.kpi-compare {
  font-size: 0.75rem;
  color: var(--muted);
}

/* EDITORIAL SECTIONS */
.editorial-section {
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.section-title {
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.section-sub {
  font-size: 0.84rem;
  color: var(--muted);
  margin-top: 4px;
}

/* METRIC TABS & TREND CHART */
.metric-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.metric-tab {
  background: var(--alabaster);
  border: 1px solid transparent;
  padding: 6px 12px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--muted);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.16s ease;
}

.metric-tab:hover {
  color: var(--ink);
}

.metric-tab.active {
  background: var(--ink);
  color: var(--white);
}

.chart-stage {
  background: var(--white);
  border: 1px solid var(--line);
  padding: 20px 20px 14px;
}

.chart-legend {
  display: flex;
  gap: 18px;
  margin-bottom: 10px;
  font-size: 0.78rem;
  color: var(--muted);
  flex-wrap: wrap;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.legend-swatch {
  width: 16px;
  height: 2px;
  display: inline-block;
}

.legend-swatch.solid {
  background: #111111;
}

.legend-swatch.dashed {
  border-top: 2px dashed #666666;
}

.svg-wrap {
  position: relative;
  width: 100%;
}

.trend-svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}

.axis-text {
  font-size: 11px;
  fill: #777777;
  font-family: var(--font-body);
}

.hit-col {
  cursor: crosshair;
  outline: none;
}

.chart-tooltip {
  position: absolute;
  top: 10px;
  min-width: 196px;
  background: #111111;
  color: #FFFFFF;
  padding: 10px 12px;
  border-radius: 3px;
  font-size: 0.76rem;
  pointer-events: none;
  box-shadow: var(--shadow-md);
  z-index: 5;
}

.tt-date {
  font-weight: 700;
  margin-bottom: 6px;
  padding-bottom: 5px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.18);
}

.tt-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  line-height: 1.5;
  color: #D4D4D4;
}

.tt-row strong {
  color: #FFFFFF;
}

/* STATUS DISTRIBUTION */
.status-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 28px;
  align-items: center;
}

.donut-panel {
  display: flex;
  justify-content: center;
  align-items: center;
}

.donut-svg {
  width: 210px;
  height: 210px;
}

.donut-seg {
  cursor: pointer;
  transition: stroke-width 0.15s ease;
}

.donut-center-num {
  font-family: var(--font-heading);
  font-size: 28px;
  font-weight: 800;
  fill: #111111;
}

.donut-center-lbl {
  font-size: 11px;
  fill: #777777;
}

.status-table-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-row {
  display: grid;
  grid-template-columns: minmax(170px, 1.2fr) 1.5fr 84px;
  align-items: center;
  gap: 14px;
  padding: 7px 10px;
  border-radius: 3px;
  transition: background-color 0.15s ease;
}

.status-row.highlighted,
.status-row:hover {
  background: var(--alabaster);
}

.status-name-col {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ink);
}

.status-code {
  display: block;
  font-size: 0.72rem;
  color: var(--muted);
}

.status-bar-track {
  width: 100%;
  height: 6px;
  background: #EFEFED;
  border-radius: 2px;
  overflow: hidden;
}

.status-bar-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.status-num-col {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 8px;
  font-size: 0.85rem;
}

.status-pct {
  font-size: 0.76rem;
  color: var(--muted);
  min-width: 38px;
  text-align: right;
}

.status-insight {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  font-size: 0.84rem;
  color: var(--charcoal);
}

/* PERFORMANCE TABLES */
.perf-split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
}

.perf-block {
  border-top: 1px solid var(--ink);
  padding-top: 16px;
}

.perf-block-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.perf-block-header h3 {
  font-size: 1rem;
  font-weight: 700;
}

.mini-stats {
  display: flex;
  gap: 14px;
  font-size: 0.78rem;
  color: var(--muted);
}

.mini-stats strong {
  color: var(--ink);
}

.sub-tabs {
  display: flex;
  gap: 12px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 10px;
}

.sub-tab {
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 6px 2px 8px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
}

.sub-tab.active {
  color: var(--ink);
  border-bottom-color: var(--ink);
}

.minimal-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.84rem;
}

.minimal-table th {
  text-align: left;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
  padding: 8px 6px;
  border-bottom: 1px solid var(--line);
}

.minimal-table td {
  padding: 10px 6px;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
}

.minimal-table th.num,
.minimal-table td.num {
  text-align: right;
  white-space: nowrap;
}

.prod-name-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.prod-meta {
  font-size: 0.74rem;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 6px;
}

.social-tag {
  background: var(--alabaster);
  border: 1px solid var(--line);
  color: var(--ink);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 2px;
}

.empty-inline,
.empty-block {
  padding: 20px;
  background: var(--alabaster);
  color: var(--muted);
  font-size: 0.84rem;
}

/* SOCIAL TARIFF BAND */
.social-band {
  background: var(--alabaster);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  padding: 24px;
}

.social-metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}

.social-stat {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.social-val {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--ink);
}

.social-val-muted {
  font-family: var(--font-heading);
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--muted);
}

.social-disclaimer {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid #E2E2DF;
  font-size: 0.78rem;
  color: var(--muted);
}

/* PLATFORM INSIGHTS */
.insights-list {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.insight-item {
  display: flex;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
}

.insight-index {
  font-family: var(--font-heading);
  font-size: 0.85rem;
  font-weight: 800;
  color: var(--muted);
  padding-top: 2px;
}

.insight-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 2px;
}

.insight-text {
  font-size: 0.86rem;
  color: var(--charcoal);
}

.methodology-foot {
  margin-top: 16px;
  font-size: 0.76rem;
  color: var(--muted);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* RESPONSIVE */
@media (max-width: 1080px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .social-metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .perf-split {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .status-layout {
    grid-template-columns: 1fr;
  }
  .status-row {
    grid-template-columns: 1fr auto;
  }
  .status-bar-col {
    display: none;
  }
}

@media (max-width: 600px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
  .social-metrics-grid {
    grid-template-columns: 1fr;
  }
}
</style>
