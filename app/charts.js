// charts.js — pure SVG charts for Dompet Keluarga. No libraries, no network:
// every chart is drawn from the household's own numbers.

export function donutChart(slices, size = 220) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 30;
  let angle = -Math.PI / 2;
  const parts = [];
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep), y2 = cy + r * Math.sin(angle + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    parts.push(
      `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${s.color}"/>`,
    );
    angle += sweep;
  }
  const top = slices.slice().sort((a, b) => b.value - a.value)[0];
  const shortLabel = top ? (top.label.length > 14 ? top.label.slice(0, 13) + '…' : top.label) : '';
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Diagram lingkaran pengeluaran per kategori">
    ${parts.join('')}
    <circle cx="${cx}" cy="${cy}" r="${inner}" style="fill:var(--card)"/>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${top ? top.pct + '%' : ''}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">${shortLabel}</text>
  </svg>`;
}

export function barChart(rows, width = 640, height = 260) {
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const padL = 8, padB = 28, padT = 12;
  const slot = (width - padL * 2) / rows.length;
  const barW = Math.min(26, slot / 3);
  const y = (v) => padT + (height - padB - padT) * (1 - v / max);
  let bars = '';
  rows.forEach((r, i) => {
    const cx = padL + slot * i + slot / 2;
    bars += `<rect x="${(cx - barW - 3).toFixed(1)}" y="${y(r.income).toFixed(1)}" width="${barW}" height="${(height - padB - y(r.income)).toFixed(1)}" rx="3" fill="#2e7d5b"><title>Pemasukan ${r.month}: ${r.income}</title></rect>`;
    bars += `<rect x="${(cx + 3).toFixed(1)}" y="${y(r.spent).toFixed(1)}" width="${barW}" height="${(height - padB - y(r.spent)).toFixed(1)}" rx="3" fill="#e07856"><title>Pengeluaran ${r.month}: ${r.spent}</title></rect>`;
    bars += `<text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="chart-axis">${r.month}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="barchart" role="img" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan terakhir">
    ${bars}
  </svg>
  <p class="legend"><span class="swatch swatch-in"></span> Pemasukan &nbsp; <span class="swatch swatch-out"></span> Pengeluaran</p>`;
}
