// Minimal, dependency-free PDF 1.4 report generator + UTF-8 BOM CSV serializer for Admin Analytics

function formatIdr(value) {
  return `Rp ${Math.round(Number(value || 0)).toLocaleString('id-ID')}`;
}

function escapeCsvCell(val) {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function generateAnalyticsCsv(report) {
  const lines = [];
  const row = (...cells) => lines.push(cells.map(escapeCsvCell).join(','));

  row('LAPORAN ANALITIK PLATFORM SHARENA');
  row('Periode', report.filters.period_label, report.filters.range_label);
  row('Filter Status', report.filters.status_label);
  row('Filter Aktivitas', report.filters.activity_label);
  row('Diekspor Pada', report.filters.generated_at);
  row('');

  row('RINGKASAN KPI UTAMA');
  row('Metrik', 'Nilai', 'Keterangan / Pembanding');
  row('Total Booking', report.kpis.total_bookings, report.kpis.comparisons.total_bookings.available ? `${report.kpis.comparisons.total_bookings.percent}% vs periode sebelumnya` : report.kpis.comparisons.total_bookings.note);
  row('Total Nilai Transaksi', formatIdr(report.kpis.total_transaction_value), 'Sewa + Deposit (booking terbayar/berjalan/selesai)');
  row('Pendapatan Sewa Murni', formatIdr(report.kpis.rental_revenue), 'Di luar deposit jaminan');
  row('Booking Berhasil (Selesai)', report.kpis.completed_bookings, '');
  row('Rata-rata Nilai Booking', formatIdr(report.kpis.avg_booking_value), `Basis ${report.kpis.realized_bookings} transaksi terbayar`);
  row('Estimasi Penghematan Penyewa', formatIdr(report.kpis.estimated_renter_savings), `Basis ${report.kpis.savings_eligible_bookings} transaksi dengan harga ritel`);
  row('');

  row('DISTRIBUSI STATUS BOOKING');
  row('Status', 'Kode Status', 'Jumlah', 'Persentase (%)');
  for (const s of report.status_distribution.items) {
    row(s.label, s.status, s.count, `${s.percentage}%`);
  }
  row('');

  row('TREN TRANSAKSI DAN BOOKING');
  row('Periode', 'Rentang', 'Jumlah Booking', 'Nilai Transaksi', 'Pendapatan Sewa Murni');
  for (const t of report.trend) {
    row(t.label, t.full_label, t.total_bookings, formatIdr(t.transaction_value), formatIdr(t.rental_revenue));
  }
  row('');

  row('PERFORMA PEMILIK (TOP BOOKING)');
  row('Nama Pemilik', 'Jumlah Booking', 'Nilai Transaksi', 'Pendapatan Sewa Murni');
  if (report.owner_performance.top_by_bookings.length === 0) {
    row('Belum ada data pada periode terpilih');
  } else {
    for (const o of report.owner_performance.top_by_bookings) {
      row(o.owner_name, o.booking_count, formatIdr(o.transaction_value), formatIdr(o.rental_revenue));
    }
  }
  row('');

  row('PERFORMA PRODUK (TOP BOOKING)');
  row('Nama Produk', 'Kategori', 'Tarif Sosial', 'Jumlah Booking', 'Nilai Transaksi');
  if (report.product_performance.top_by_bookings.length === 0) {
    row('Belum ada data pada periode terpilih');
  } else {
    for (const p of report.product_performance.top_by_bookings) {
      row(p.product_name, p.category_name, p.social_price ? 'Ya' : 'Tidak', p.booking_count, formatIdr(p.transaction_value));
    }
  }
  row('');

  row('KATEGORI PALING DIMINATI');
  row('Kategori', 'Jumlah Booking', 'Porsi (%)', 'Nilai Transaksi');
  if (report.product_performance.top_categories.length === 0) {
    row('Belum ada data pada periode terpilih');
  } else {
    for (const c of report.product_performance.top_categories) {
      row(c.category_name, c.booking_count, `${c.share_percent}%`, formatIdr(c.transaction_value));
    }
  }
  row('');

  row('ANALISIS DAMPAK TARIF SOSIAL');
  row('Produk Tarif Sosial Aktif', report.social_tariff.active_social_products);
  row('Booking Tarif Sosial', report.social_tariff.social_bookings_count);
  row('Persentase Booking Tarif Sosial', `${report.social_tariff.social_booking_share_percent}%`);
  row('Pendapatan Sewa Tarif Sosial', formatIdr(report.social_tariff.social_rental_revenue));
  row('Estimasi Penghematan Tarif Sosial', formatIdr(report.social_tariff.social_estimated_savings));
  row('Nilai Subsidi / Potongan', report.social_tariff.subsidy_note);
  row('');

  row('PLATFORM INSIGHTS');
  for (const ins of report.insights) {
    row(ins.title, ins.text);
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

function sanitizePdfText(str) {
  return String(str ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfString(str) {
  return sanitizePdfText(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars) {
  const clean = sanitizePdfText(text).trim();
  if (!clean) return [''];
  const words = clean.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (!line) {
      line = word;
    } else if (line.length + 1 + word.length <= maxChars) {
      line += ` ${word}`;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function generateAnalyticsPdfBuffer(report) {
  const pageWidth = 595; // A4 width pt
  const pageHeight = 842; // A4 height pt
  const marginX = 44;
  const maxWidthChars = 88;
  const pages = [[]];
  let cursorY = pageHeight - 52;

  const ensureSpace = (needed = 16) => {
    if (cursorY - needed < 48) {
      pages.push([]);
      cursorY = pageHeight - 52;
    }
  };

  const addLine = (text, { font = 'F1', size = 9.5, indent = 0, spaceAfter = 14, color = '0.15 0.15 0.15' } = {}) => {
    ensureSpace(spaceAfter + 2);
    const cmds = pages[pages.length - 1];
    cmds.push(`BT /${font} ${size} Tf ${color} rg ${marginX + indent} ${cursorY.toFixed(2)} Td (${escapePdfString(text)}) Tj ET`);
    cursorY -= spaceAfter;
  };

  const addRule = (spaceAfter = 10) => {
    ensureSpace(spaceAfter + 4);
    const cmds = pages[pages.length - 1];
    cmds.push(`0.85 0.85 0.85 RG 0.7 w ${marginX} ${cursorY.toFixed(2)} m ${pageWidth - marginX} ${cursorY.toFixed(2)} l S`);
    cursorY -= spaceAfter;
  };

  const addHeading = (title) => {
    cursorY -= 4;
    ensureSpace(26);
    addLine(title, { font: 'F2', size: 11, spaceAfter: 8, color: '0.07 0.07 0.07' });
    addRule(10);
  };

  // Document Header
  addLine('SHARENA - LAPORAN & ANALITIK PLATFORM', { font: 'F2', size: 14, spaceAfter: 16, color: '0.07 0.07 0.07' });
  addLine(`Periode: ${report.filters.period_label} (${report.filters.range_label})`, { font: 'F1', size: 9.5, spaceAfter: 13 });
  addLine(`Filter Status: ${report.filters.status_label}  |  Aktivitas: ${report.filters.activity_label}`, { font: 'F1', size: 9.5, spaceAfter: 13 });
  addLine(`Diekspor: ${new Date(report.filters.generated_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB`, {
    font: 'F1',
    size: 8.5,
    spaceAfter: 14,
    color: '0.45 0.45 0.45'
  });
  addRule(14);

  // KPIs
  addHeading('1. RINGKASAN KPI UTAMA');
  const kpiRows = [
    ['Total Booking', String(report.kpis.total_bookings)],
    ['Total Nilai Transaksi (Sewa + Deposit)', formatIdr(report.kpis.total_transaction_value)],
    ['Pendapatan Sewa Murni (Non-Deposit)', formatIdr(report.kpis.rental_revenue)],
    ['Booking Berhasil (Selesai)', String(report.kpis.completed_bookings)],
    ['Rata-rata Nilai Booking', formatIdr(report.kpis.avg_booking_value)],
    ['Estimasi Penghematan Penyewa', formatIdr(report.kpis.estimated_renter_savings)]
  ];
  for (const [k, v] of kpiRows) {
    addLine(`- ${k}: ${v}`, { font: 'F1', size: 9.5, indent: 6, spaceAfter: 13 });
  }

  // Status Distribution
  addHeading('2. DISTRIBUSI STATUS BOOKING');
  for (const st of report.status_distribution.items) {
    addLine(`- ${st.label} (${st.status}): ${st.count} transaksi (${st.percentage}%)`, { font: 'F1', size: 9.5, indent: 6, spaceAfter: 13 });
  }

  // Owner & Product Performance
  addHeading('3. PERFORMA PEMILIK & PRODUK');
  addLine(`Pemilik Aktif: ${report.owner_performance.active_owners}  |  Memiliki Produk Aktif: ${report.owner_performance.owners_with_active_products}`, {
    font: 'F1',
    size: 9.5,
    indent: 6,
    spaceAfter: 13
  });
  addLine(`Produk Aktif: ${report.product_performance.active_products}  |  Nonaktif/Maintenance: ${report.product_performance.inactive_products + report.product_performance.maintenance_products}`, {
    font: 'F1',
    size: 9.5,
    indent: 6,
    spaceAfter: 14
  });

  if (report.owner_performance.top_by_bookings.length > 0) {
    addLine('Top Pemilik (Booking Terbanyak):', { font: 'F2', size: 9.5, indent: 6, spaceAfter: 12 });
    for (const o of report.owner_performance.top_by_bookings) {
      addLine(`  * ${o.owner_name}: ${o.booking_count} booking (${formatIdr(o.transaction_value)})`, { font: 'F1', size: 9, indent: 10, spaceAfter: 12 });
    }
  }

  if (report.product_performance.top_by_bookings.length > 0) {
    addLine('Top Produk (Paling Sering Disewa):', { font: 'F2', size: 9.5, indent: 6, spaceAfter: 12 });
    for (const p of report.product_performance.top_by_bookings) {
      addLine(`  * ${p.product_name} [${p.category_name}]: ${p.booking_count} booking (${formatIdr(p.transaction_value)})`, {
        font: 'F1',
        size: 9,
        indent: 10,
        spaceAfter: 12
      });
    }
  }

  // Social Tariff
  addHeading('4. DAMPAK TARIF SOSIAL');
  addLine(`- Produk Tarif Sosial Aktif: ${report.social_tariff.active_social_products} unit`, { font: 'F1', size: 9.5, indent: 6, spaceAfter: 13 });
  addLine(`- Booking Tarif Sosial: ${report.social_tariff.social_bookings_count} (${report.social_tariff.social_booking_share_percent}%)`, {
    font: 'F1',
    size: 9.5,
    indent: 6,
    spaceAfter: 13
  });
  addLine(`- Estimasi Penghematan Tarif Sosial: ${formatIdr(report.social_tariff.social_estimated_savings)}`, {
    font: 'F1',
    size: 9.5,
    indent: 6,
    spaceAfter: 13
  });
  for (const w of wrapText(`Catatan: ${report.social_tariff.subsidy_note}`, maxWidthChars)) {
    addLine(w, { font: 'F1', size: 8.5, indent: 6, spaceAfter: 11, color: '0.4 0.4 0.4' });
  }

  // Platform Insights
  addHeading('5. PLATFORM INSIGHTS');
  for (const ins of report.insights) {
    addLine(`- ${ins.title}:`, { font: 'F2', size: 9.5, indent: 6, spaceAfter: 11 });
    for (const w of wrapText(ins.text, maxWidthChars - 4)) {
      addLine(w, { font: 'F1', size: 9, indent: 16, spaceAfter: 11 });
    }
  }

  // Build PDF objects with exact xref offsets
  const objects = [];
  // 1: Catalog, 2: Pages, 3: Font Helvetica, 4: Font Helvetica-Bold
  const pageCount = pages.length;
  const pageObjIds = [];
  const contentObjIds = [];
  let nextId = 5;
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(nextId++);
    contentObjIds.push(nextId++);
  }

  objects.push({ id: 1, body: `<< /Type /Catalog /Pages 2 0 R >>` });
  objects.push({ id: 2, body: `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>` });
  objects.push({ id: 3, body: `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>` });
  objects.push({ id: 4, body: `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>` });

  for (let i = 0; i < pageCount; i++) {
    const pageCommands = [...pages[i]];
    pageCommands.push(
      `BT /F1 8 Tf 0.5 0.5 0.5 rg ${marginX} 26 Td (Halaman ${i + 1} dari ${pageCount} - SHARENA Peer-to-Peer Rental Marketplace) Tj ET`
    );
    const stream = pageCommands.join('\n');
    objects.push({
      id: pageObjIds[i],
      body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjIds[i]} 0 R >>`
    });
    objects.push({
      id: contentObjIds[i],
      body: `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`
    });
  }

  objects.sort((a, b) => a.id - b.id);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${obj.id} 0 obj\n${obj.body}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'latin1');
}

module.exports = {
  generateAnalyticsCsv,
  generateAnalyticsPdfBuffer
};
