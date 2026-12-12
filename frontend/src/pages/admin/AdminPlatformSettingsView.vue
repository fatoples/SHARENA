<template>
  <div class="admin-platform-settings">
    <p class="page-desc">Parameter operasional dan informasi konfigurasi sistem SHARENA.</p>

    <div class="card panel-box">
      <h3 class="mb-16">Konfigurasi Mode Platform</h3>
      <div class="spec-list">
        <div class="spec-row"><span>Mode Pembayaran</span><strong>Simulasi Akademik (Virtual)</strong></div>
        <div class="spec-row"><span>Basis Data</span><strong>PostgreSQL (ACID Transactions)</strong></div>
        <div class="spec-row"><span>Autentikasi & Otorisasi</span><strong>JWT Bearer + RBAC Middleware</strong></div>
        <div class="spec-row"><span>Bahasa & Mata Uang</span><strong>Bahasa Indonesia (IDR)</strong></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-desc { color: var(--muted); font-size: 0.9rem; margin-bottom: 20px; }
.panel-box { padding: 24px; max-width: 640px; }
.mb-16 { margin-bottom: 16px; }
.spec-list { display: flex; flex-direction: column; gap: 12px; }
.spec-row { display: flex; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid var(--line); font-size: 0.88rem; }
</style>
