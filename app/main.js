// main.js — Dompet Keluarga app logic: hash routing, five views, and all
// controls (add / edit / delete transactions, budget limits, savings).
// State lives in localStorage; the seed in data.js fills it on first load.

import { BILLS, CATEGORIES, HOUSEHOLD, INCOME_SOURCES, MONTHS, MONTH_LABELS, TREND, TXN_MEMBERS, loadState, saveState, resetState } from './data.js';
import { rupiah, rupiahShort, pct, formatDate, escapeHtml } from './format.js';
import { donutChart, barChart } from './charts.js';

let state = loadState();
let month = '2026-11';
let editingId = null;

const view = document.getElementById('view');
const monthSelect = document.getElementById('monthSelect');

function categoryOf(id) { return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1]; }
function memberOf(t) { return t.member || TXN_MEMBERS[t.id] || 'Bersama'; }
function monthTxns() { return state.transactions.filter((t) => t.month === month); }
function monthIncome() { return monthTxns().filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0); }
function monthSpent() { return monthTxns().filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0); }
function spentByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of monthTxns()) if (t.kind === 'expense') out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}
function totalBudget() { return Object.values(state.budgets).reduce((s, v) => s + v, 0); }

function budgetBar(used, limit, goodOver = false) {
  const p = Math.min(100, pct(used, limit));
  const over = used > limit;
  return `<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100">
    <div class="bar-fill ${over && !goodOver ? 'over' : ''}" style="width:${p}%"></div></div>
  <p class="bar-note">${rupiah(used)} dari ${rupiah(limit)} · ${p}%${over ? (goodOver ? ' — <strong>melebihi target, bagus!</strong>' : ' — <strong>melebihi batas!</strong>') : ''}</p>`;
}

function scorePart(label, score, note) {
  return `<div class="score-part"><div class="rule-head"><span>${label}</span><span>${score}/100</span></div><div class="bar"><div class="bar-fill" style="width:${score}%"></div></div><p class="bar-note">${note}</p></div>`;
}

const FULL_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function monthsToGoal(g) { return Math.max(1, Math.ceil((g.target - g.saved) / 500000)); }
function futureMonth(n) { const idx = 10 + n; return FULL_MONTHS[idx % 12] + ' ' + (2026 + Math.floor(idx / 12)); }

function txnRow(t) {
  const cat = t.kind === 'expense' ? categoryOf(t.category) : null;
  return `<tr data-note="${escapeHtml(t.note)}" data-cat="${t.kind === 'income' ? 'income' : t.category}">
    <td>${formatDate(t.date)}</td>
    <td>${escapeHtml(t.note)}${t.kind === 'expense' ? ` <span class="muted">· ${memberOf(t)}</span>` : ''}</td>
    <td>${t.kind === 'expense' ? `<span class="chip" style="--chip:${cat.color}">${cat.icon} ${cat.label}</span>` : '<span class="chip chip-in">⬆ Pemasukan</span>'}</td>
    <td class="num ${t.kind === 'income' ? 'in' : 'out'}">${t.kind === 'income' ? '+' : '−'}${rupiah(t.amount)}</td>
    <td class="actions"><button data-edit="${t.id}" type="button">Ubah</button><button data-del="${t.id}" type="button" class="danger">Hapus</button></td>
  </tr>`;
}

function txnForm(t) {
  const isEdit = !!t;
  const catOptions = CATEGORIES.map((c) => `<option value="${c.id}" ${t && t.category === c.id ? 'selected' : ''}>${c.icon} ${c.label}</option>`).join('');
  return `<form id="txnForm" class="card form-card">
    <h3>${isEdit ? 'Ubah transaksi' : 'Tambah transaksi baru'}</h3>
    <label>Jenis
      <select name="kind" id="kindField">
        <option value="expense" ${!t || t.kind === 'expense' ? 'selected' : ''}>Pengeluaran</option>
        <option value="income" ${t && t.kind === 'income' ? 'selected' : ''}>Pemasukan</option>
      </select>
    </label>
    <label>Keterangan <input name="note" required maxlength="80" value="${t ? escapeHtml(t.note) : ''}" placeholder="cth. Belanja mingguan pasar"></label>
    <label>Jumlah (Rp) <input name="amount" type="number" min="1000" step="500" required value="${t ? t.amount : ''}" placeholder="250000"></label>
    <label id="catLabel">Kategori
      <select name="category">${catOptions}</select>
    </label>
    <label>Anggota keluarga
      <select name="member">
        ${['Ayah', 'Ibu', 'Anak', 'Bersama'].map((m) => `<option value="${m}" ${t && memberOf(t) === m ? 'selected' : ''}>${m === 'Ayah' ? '👨 Ayah' : m === 'Ibu' ? '👩 Ibu' : m === 'Anak' ? '🧒 Anak' : '👨‍👩‍👧‍👦 Bersama'}</option>`).join('')}
      </select>
    </label>
    <label>Tanggal <input name="date" type="date" required value="${t ? t.date : month + '-26'}"></label>
    <div class="form-actions">
      <button type="submit" class="btn-primary">${isEdit ? 'Simpan perubahan' : 'Simpan transaksi'}</button>
      ${isEdit ? '<button type="button" id="cancelEdit">Batal</button>' : ''}
    </div>
  </form>`;
}

// ---------- Views ----------

function renderDashboard() {
  const income = monthIncome(), spent = monthSpent(), rest = income - spent;
  const byCat = spentByCategory();
  const slices = CATEGORIES.map((c) => ({ ...c, value: byCat[c.id], pct: pct(byCat[c.id], spent) })).filter((s) => s.value > 0);
  const recent = monthTxns().slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const overCats = CATEGORIES.filter((c) => byCat[c.id] > state.budgets[c.id]);
  const topGoal = state.savings.slice().sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];
  const prevMonthSpent = month === '2026-11' ? state.transactions.filter((t) => t.month === '2026-10' && t.kind === 'expense').reduce((s, t) => s + t.amount, 0) : 0;
  const momLine = prevMonthSpent ? ` Dibanding Oktober (${rupiah(prevMonthSpent)}), pengeluaran bulan ini ${spent <= prevMonthSpent ? 'turun' : 'naik'} ${rupiah(Math.abs(spent - prevMonthSpent))}.` : '';
  const warnCats = CATEGORIES.filter((c) => pct(byCat[c.id], state.budgets[c.id]) >= 90);
  const saveRateScore = Math.min(100, Math.round((rest / income) / 0.3 * 100));
  const worstPct = Math.max(...CATEGORIES.map((c) => pct(byCat[c.id], state.budgets[c.id])));
  const disciplineScore = Math.max(0, 100 - Math.max(0, worstPct - 85));
  const needsTotal = ['makanan', 'transport', 'tagihan', 'pendidikan', 'kesehatan'].reduce((s, id) => s + byCat[id], 0);
  const needsPct = pct(needsTotal, income);
  const needsScore = needsPct <= 50 ? 100 : Math.max(0, 100 - (needsPct - 50) * 3);
  const healthScore = Math.round(0.4 * saveRateScore + 0.35 * disciplineScore + 0.25 * needsScore);
  const healthLabel = healthScore >= 90 ? 'Sangat Sehat' : healthScore >= 75 ? 'Sehat' : healthScore >= 55 ? 'Perlu Perhatian' : 'Kritis';

  view.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">${HOUSEHOLD.name} · ${HOUSEHOLD.city} · ${MONTH_LABELS[month]}</p>
      <h1>Uang keluarga terkendali,<br>hidup lebih tenang.</h1>
      <p class="lede">Pemasukan ${rupiah(income)} bulan ini, pengeluaran ${rupiah(spent)}. Sisa <strong>${rupiah(rest)}</strong> bisa disisihkan untuk tabungan — ${overCats.length ? overCats.length + ' kategori melewati batas, cek halaman Anggaran.' : 'semua kategori masih dalam batas anggaran.'}${momLine}</p>
      <p><a class="btn-primary" href="#/transaksi">+ Tambah Transaksi</a> <a class="btn-ghost" href="#/anggaran">Lihat Anggaran</a></p>
    </div>
    <div class="hero-cards">
      <div class="stat in"><span>Pemasukan</span><strong>${rupiah(income)}</strong><small>${INCOME_SOURCES.map((s) => s.label + ' ' + rupiahShort(s.amount)).join(' · ')}</small></div>
      <div class="stat out"><span>Pengeluaran</span><strong>${rupiah(spent)}</strong><small>${pct(spent, income)}% dari pemasukan</small></div>
      <div class="stat rest"><span>Sisa Bulan Ini</span><strong>${rupiah(rest)}</strong><small>target tabungan ${rupiahShort(500000)}/bulan</small></div>
    </div>
  </section>

  ${warnCats.length ? `<section class="alert-strip">⚠️ <strong>Anggaran hampir habis:</strong> ${warnCats.map((c) => `${c.label} sudah ${pct(byCat[c.id], state.budgets[c.id])}% (sisa ${rupiah(state.budgets[c.id] - byCat[c.id])})`).join('; ')}. Hati-hati sampai akhir bulan — <a href="#/anggaran">cek halaman Anggaran</a>.</section>` : ''}

  <section class="card score-card">
    <div class="score-num"><span>Skor Kesehatan Keuangan</span><strong>${healthScore}</strong><small>${healthLabel}</small></div>
    <div class="score-parts">
      ${scorePart('Tingkat tabungan', saveRateScore, pct(rest, income) + '% dari pemasukan ditabung bulan ini')}
      ${scorePart('Disiplin anggaran', disciplineScore, 'kategori terboros di ' + worstPct + '% dari batasnya')}
      ${scorePart('Kebutuhan terkendali', needsScore, 'kebutuhan pokok ' + needsPct + '% dari pemasukan (patokan ≤50%)')}
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Pengeluaran per kategori</h2>
      ${donutChart(slices)}
      <ul class="legend-list">${slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label} — <strong>${rupiah(s.value)}</strong> (${s.pct}%)</li>`).join('')}</ul>
    </div>
    <div class="card">
      <h2>Anggaran bulan ini</h2>
      ${CATEGORIES.slice(0, 5).map((c) => `<div class="budget-row"><div class="budget-head"><span>${c.icon} ${c.label}</span><span>${pct(byCat[c.id], state.budgets[c.id])}%</span></div>${budgetBar(byCat[c.id], state.budgets[c.id])}</div>`).join('')}
      <p><a href="#/anggaran">Semua kategori &amp; ubah batas →</a></p>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Transaksi terbaru</h2>
      <table class="txn"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
      <tbody>${recent.map((t) => txnRow(t).replace(/<td class="actions">.*?<\/td>/, '')).join('')}</tbody></table>
      <p><a href="#/transaksi">Semua transaksi bulan ini →</a></p>
    </div>
    <div class="card">
      <h2>Tabungan terdekat tercapai</h2>
      <p><strong>${escapeHtml(topGoal.name)}</strong> — ${rupiah(topGoal.saved)} dari ${rupiah(topGoal.target)} (${pct(topGoal.saved, topGoal.target)}%)</p>
      ${budgetBar(topGoal.saved, topGoal.target, true)}
      <p class="muted">${escapeHtml(topGoal.note)}</p>
      <p><a href="#/tabungan">Semua target tabungan →</a></p>
    </div>
  </section>`;
}

function renderTransaksi() {
  const txns = monthTxns().slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;
  view.innerHTML = `
  <section class="page-head"><div><h1>Transaksi ${MONTH_LABELS[month]}</h1>
  <p class="lede">${txns.length} transaksi · pemasukan ${rupiah(monthIncome())} · pengeluaran ${rupiah(monthSpent())}</p></div>
  <span class="head-actions"><button class="btn-ghost" id="csvBtn" type="button">⬇ Unduh CSV</button> <button class="btn-primary" id="addBtn" type="button">+ Tambah Transaksi</button></span></section>
  <div id="formSlot">${editing ? txnForm(editing) : ''}</div>
  <div class="card filter-row">
    <label>Cari transaksi <input type="search" id="txnSearch" placeholder="cth. pasar, listrik, SPP…"></label>
    <label>Kategori <select id="txnCat"><option value="">Semua kategori</option><option value="income">⬆ Pemasukan</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('')}</select></label>
    <p class="muted" id="txnCount"></p>
  </div>
  <div class="card"><table class="txn">
    <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
    <tbody>${txns.map(txnRow).join('') || '<tr><td colspan="5">Belum ada transaksi bulan ini.</td></tr>'}</tbody>
  </table></div>
  <p class="muted">Semua perubahan tersimpan otomatis di peramban ini. <button id="resetBtn" type="button" class="linklike">Kembalikan data contoh</button></p>`;
  document.getElementById('csvBtn').addEventListener('click', () => {
    const rows = [['tanggal', 'jenis', 'kategori', 'keterangan', 'jumlah']].concat(
      txns.map((t) => [t.date, t.kind === 'income' ? 'pemasukan' : 'pengeluaran', t.kind === 'income' ? '-' : categoryOf(t.category).label, '"' + t.note.replace(/"/g, '""') + '"', t.amount]),
    );
    const blob = new Blob([rows.map((r) => r.join(';')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dompet-keluarga-' + month + '.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById('addBtn').addEventListener('click', () => {
    editingId = null;
    document.getElementById('formSlot').innerHTML = txnForm(null);
    wireTxnForm();
    document.getElementById('formSlot').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.')) { state = resetState(); saveState(state); route(); }
  });
  const searchEl = document.getElementById('txnSearch');
  const catEl = document.getElementById('txnCat');
  const applyFilter = () => {
    const q = searchEl.value.trim().toLowerCase();
    const cat = catEl.value;
    let shown = 0;
    view.querySelectorAll('table.txn tbody tr').forEach((row) => {
      const ok = (!q || (row.dataset.note || '').toLowerCase().includes(q)) && (!cat || row.dataset.cat === cat);
      row.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    document.getElementById('txnCount').textContent = shown + ' dari ' + txns.length + ' transaksi ditampilkan.';
  };
  searchEl.addEventListener('input', applyFilter);
  catEl.addEventListener('change', applyFilter);
  applyFilter();
  wireTxnForm();
}

function wireTxnForm() {
  const form = document.getElementById('txnForm');
  if (!form) return;
  const kindField = document.getElementById('kindField');
  const catLabel = document.getElementById('catLabel');
  const syncKind = () => { catLabel.style.display = kindField.value === 'income' ? 'none' : ''; };
  kindField.addEventListener('change', syncKind);
  syncKind();
  const cancel = document.getElementById('cancelEdit');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; route(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('amount')));
    const note = String(data.get('note')).trim();
    const date = String(data.get('date'));
    if (!note || !amount || amount <= 0 || !date) return;
    const kind = String(data.get('kind'));
    if (editingId) {
      const t = state.transactions.find((x) => x.id === editingId);
      Object.assign(t, { kind, note, amount, date, category: kind === 'income' ? '' : String(data.get('category')), member: String(data.get('member') || 'Bersama'), month: date.slice(0, 7) });
      editingId = null;
    } else {
      state.transactions.push({ id: 't' + Date.now(), month: date.slice(0, 7), date, kind, category: kind === 'income' ? '' : String(data.get('category')), member: String(data.get('member') || 'Bersama'), note, amount });
      if (!MONTHS.includes(date.slice(0, 7))) { /* month outside the seeded range: still stored and shown on its own */ }
    }
    saveState(state);
    route();
  });
}

function renderAnggaran() {
  const byCat = spentByCategory();
  const billsTotal = BILLS.reduce((s, b) => s + b.amount, 0);
  const billsUnpaid = BILLS.filter((b) => !state.paidBills[month + ':' + b.id]).reduce((s, b) => s + b.amount, 0);
  view.innerHTML = `
  <section class="page-head"><div><h1>Anggaran ${MONTH_LABELS[month]}</h1>
  <p class="lede">Total batas ${rupiah(totalBudget())} · terpakai ${rupiah(monthSpent())} (${pct(monthSpent(), totalBudget())}%). Atur batas tiap kategori sesuai kebutuhan keluarga.</p></div></section>
  <div class="card"><h2>🧾 Tagihan rutin — jatuh tempo tiap bulan</h2>
  <p class="muted">Total tagihan rutin ${rupiah(billsTotal)} per bulan. Tandai yang sudah dibayar untuk ${MONTH_LABELS[month]}; yang belum dibayar totalnya <strong>${rupiah(billsUnpaid)}</strong>.</p>
  <ul class="bills">${BILLS.slice().sort((a, b) => a.dueDay - b.dueDay).map((b) => { const cat = categoryOf(b.category); const paid = !!state.paidBills[month + ':' + b.id]; return `<li><label class="bill"><input type="checkbox" data-bill="${b.id}" ${paid ? 'checked' : ''}> <span class="bill-name">${b.name}</span> <span class="bill-meta">jatuh tempo tgl ${b.dueDay} · ${cat.icon} ${cat.label}</span> <strong>${rupiah(b.amount)}</strong> <span class="bill-state">${paid ? '✅ sudah dibayar' : 'belum dibayar'}</span></label></li>`; }).join('')}</ul></div>
  <div class="grid-2">${CATEGORIES.map((c) => `
    <div class="card">
      <h2>${c.icon} ${c.label}</h2>
      ${budgetBar(byCat[c.id], state.budgets[c.id])}
      <form class="budget-form" data-cat="${c.id}">
        <label>Batas bulanan (Rp) <input type="number" name="limit" min="0" step="50000" value="${state.budgets[c.id]}" required></label>
        <button type="submit">Simpan batas</button>
      </form>
      <p class="muted">Sisa anggaran: <strong>${rupiah(Math.max(0, state.budgets[c.id] - byCat[c.id]))}</strong>${byCat[c.id] > state.budgets[c.id] ? ' — sudah lewat ' + rupiah(byCat[c.id] - state.budgets[c.id]) : ''}</p>
    </div>`).join('')}
  </div>`;
  view.querySelectorAll('[data-bill]').forEach((box) => box.addEventListener('change', () => {
    state.paidBills[month + ':' + box.dataset.bill] = box.checked;
    saveState(state);
    route();
  }));
  view.querySelectorAll('.budget-form').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const limit = Math.max(0, Math.round(Number(new FormData(f).get('limit')) || 0));
    state.budgets[f.dataset.cat] = limit;
    saveState(state);
    route();
  }));
}

function renderTabungan() {
  const totalSaved = state.savings.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.savings.reduce((s, g) => s + g.target, 0);
  view.innerHTML = `
  <section class="page-head"><div><h1>Tabungan &amp; Tujuan Keluarga</h1>
  <p class="lede">Total terkumpul ${rupiah(totalSaved)} dari target ${rupiah(totalTarget)} (${pct(totalSaved, totalTarget)}%). Sisihkan dari sisa bulanan ${rupiah(monthIncome() - monthSpent())}.</p></div></section>
  <div class="grid-2">${state.savings.map((g) => `
    <div class="card">
      <h2>🎯 ${escapeHtml(g.name)}</h2>
      <p class="muted">${escapeHtml(g.note)}</p>
      <p><strong>${rupiah(g.saved)}</strong> dari ${rupiah(g.target)} · ${pct(g.saved, g.target)}% · kurang ${rupiah(Math.max(0, g.target - g.saved))}</p>
      ${g.saved >= g.target ? '<p class="muted">✅ Target sudah tercapai — selamat, keluarga!</p>' : `<p class="muted">Proyeksi: dengan sisihan Rp 500 rb/bulan khusus tujuan ini, tercapai dalam ±${monthsToGoal(g)} bulan (sekitar ${futureMonth(monthsToGoal(g))}).</p>`}
      ${budgetBar(g.saved, g.target, true)}
      <form class="save-form" data-goal="${g.id}">
        <label>Tambah tabungan (Rp) <input type="number" name="add" min="1000" step="1000" placeholder="100000" required></label>
        <button type="submit">Tambah ke tabungan</button>
      </form>
    </div>`).join('')}
  </div>
  <div class="card"><h2>Buat tujuan baru</h2>
    <form id="goalForm" class="inline-form">
      <label>Nama tujuan <input name="name" required maxlength="60" placeholder="cth. Renovasi dapur"></label>
      <label>Target (Rp) <input name="target" type="number" min="10000" step="10000" required placeholder="3000000"></label>
      <label>Tabungan awal (Rp) <input name="saved" type="number" min="0" step="10000" value="0"></label>
      <button type="submit" class="btn-primary">Buat tujuan</button>
    </form>
  </div>`;
  view.querySelectorAll('.save-form').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const add = Math.round(Number(new FormData(f).get('add')) || 0);
    if (add <= 0) return;
    const g = state.savings.find((x) => x.id === f.dataset.goal);
    g.saved += add;
    saveState(state);
    route();
  }));
  document.getElementById('goalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const target = Math.round(Number(data.get('target')) || 0);
    if (!String(data.get('name')).trim() || target <= 0) return;
    state.savings.push({ id: 'g' + Date.now(), name: String(data.get('name')).trim(), target, saved: Math.max(0, Math.round(Number(data.get('saved')) || 0)), note: 'Tujuan baru keluarga.' });
    saveState(state);
    route();
  });
}

function renderLaporan() {
  const byCat = spentByCategory();
  const rows = CATEGORIES.map((c) => ({ ...c, spent: byCat[c.id] })).sort((a, b) => b.spent - a.spent);
  const prev = month === '2026-11' ? '2026-10' : null;
  const prevSpent = prev ? state.transactions.filter((t) => t.month === prev && t.kind === 'expense').reduce((s, t) => s + t.amount, 0) : null;
  const diff = prevSpent === null ? null : monthSpent() - prevSpent;
  const needs = ['makanan', 'transport', 'tagihan', 'pendidikan', 'kesehatan'].reduce((s, id) => s + byCat[id], 0);
  const wants = byCat.hiburan + byCat.belanja + byCat.lainnya;
  const saved = monthIncome() - monthSpent();
  const ruleRow = (label, value, targetPct, detail, goodOver = false) => {
    const target = Math.round(monthIncome() * targetPct / 100);
    return `<div class="rule-row"><div class="rule-head"><span>${label}</span><span>${pct(value, monthIncome())}% (target ${targetPct}%)</span></div>${budgetBar(value, target, goodOver)}<p class="bar-note">${detail}</p></div>`;
  };
  const ruleRows = ruleRow('🏠 Kebutuhan — 50%', needs, 50, rupiah(needs) + ' untuk makan, transport, tagihan, pendidikan, dan kesehatan.')
    + ruleRow('🎬 Keinginan — 30%', wants, 30, rupiah(wants) + ' untuk hiburan, pakaian, dan lain-lain.')
    + ruleRow('💰 Tabungan — 20%', Math.max(0, saved), 20, rupiah(Math.max(0, saved)) + ' sisa bulan ini yang bisa ditabung.', true);
  const ruleVerdict = saved >= monthIncome() * 0.2
    ? '✅ Bulan ini keluarga menabung di atas target 20% — pertahankan, dan pindahkan sisanya ke Dana Darurat begitu gajian.'
    : '⚠️ Tabungan bulan ini di bawah target 20%. Pangkas sedikit keinginan, dan sisanya akan naik dengan sendirinya.';
  const memberTotals = {};
  for (const t of monthTxns()) if (t.kind === 'expense') memberTotals[memberOf(t)] = (memberTotals[memberOf(t)] || 0) + t.amount;
  const memberMax = Math.max(...Object.values(memberTotals), 1);
  const memberIcon = { Ayah: '👨', Ibu: '👩', Anak: '🧒', Bersama: '👨‍👩‍👧‍👦' };
  const memberRows = ['Ayah', 'Ibu', 'Anak', 'Bersama'].filter((m) => memberTotals[m])
    .map((m) => `<div class="rule-row"><div class="rule-head"><span>${memberIcon[m]} ${m}</span><span>${rupiah(memberTotals[m])} · ${pct(memberTotals[m], monthSpent())}%</span></div><div class="bar"><div class="bar-fill" style="width:${Math.round(memberTotals[m] / memberMax * 100)}%"></div></div></div>`).join('');
  view.innerHTML = `
  <section class="page-head"><div><h1>Laporan ${MONTH_LABELS[month]}</h1>
  <p class="lede">Pengeluaran ${rupiah(monthSpent())}${diff === null ? '' : diff <= 0 ? ' — hemat ' + rupiah(-diff) + ' dibanding Oktober 2026' : ' — naik ' + rupiah(diff) + ' dibanding Oktober 2026'}.</p></div>
  <button class="btn-ghost" id="printBtn" type="button">🖨 Cetak laporan</button></section>
  <div class="card"><h2>Tren 6 bulan: pemasukan vs pengeluaran</h2>${barChart(TREND)}
  <p class="muted">November 2026 menjadi bulan paling hemat: pengeluaran ${rupiah(monthSpent())} dari pemasukan ${rupiah(monthIncome())}.</p></div>
  <div class="card"><h2>Aturan 50/30/20 — kebutuhan, keinginan, tabungan</h2>
  <p class="muted">Patokan klasik anggaran rumah tangga: 50% pemasukan untuk kebutuhan, 30% untuk keinginan, 20% ditabung. Bulan ini keluarga memakai:</p>
  ${ruleRows}
  <p>${ruleVerdict}</p></div>
  <div class="card"><h2>Rincian per kategori — ${MONTH_LABELS[month]}</h2>
  <table class="txn"><thead><tr><th>Kategori</th><th>Batas</th><th class="num">Terpakai</th><th class="num">Sisa</th><th class="num">%</th></tr></thead>
  <tbody>${rows.map((c) => `<tr><td>${c.icon} ${c.label}</td><td>${rupiah(state.budgets[c.id])}</td><td class="num">${rupiah(c.spent)}</td><td class="num">${rupiah(state.budgets[c.id] - c.spent)}</td><td class="num">${pct(c.spent, state.budgets[c.id])}%</td></tr>`).join('')}</tbody></table></div>
  <div class="card"><h2>Pengeluaran per anggota keluarga</h2>
  <p class="muted">Siapa memakai apa di ${MONTH_LABELS[month]} — dihitung dari kolom anggota di setiap transaksi, jadi angka-angkanya selalu cocok dengan total pengeluaran.</p>
  ${memberRows}</div>
  <div class="card"><h2>Tiga catatan untuk keluarga</h2>
  <ol class="tips">
    <li><strong>Makanan masih terbesar</strong> (${rupiah(byCat.makanan)}, ${pct(byCat.makanan, monthSpent())}% pengeluaran). Belanja mingguan sekali jalan menghemat ongkos dan jajanan.</li>
    <li><strong>Transportasi terkendali</strong> (${rupiah(byCat.transport)} dari batas ${rupiah(state.budgets.transport)}). Pertahankan naik TransJakarta untuk perjalanan kantor.</li>
    <li><strong>Sisa ${rupiah(monthIncome() - monthSpent())}</strong> bulan ini: sisihkan ${rupiah(500000)} ke Dana Darurat sebelum dipakai yang lain.</li>
  </ol></div>`;
  document.getElementById('printBtn').addEventListener('click', () => window.print());
}

function renderKalkulator() {
  const darurat = state.savings.find((g) => g.id === 'darurat');
  const byCatNow = spentByCategory();
  const needsNow = ['makanan', 'transport', 'tagihan', 'pendidikan', 'kesehatan'].reduce((s, id) => s + byCatNow[id], 0);
  view.innerHTML = `
  <section class="page-head"><div><h1>Kalkulator Keluarga</h1>
  <p class="lede">Tiga hitungan yang paling sering dibutuhkan keluarga: cicilan, dana darurat, dan target tabungan. Ubah angkanya — hasilnya langsung berubah, tanpa tombol hitung.</p></div></section>

  <div class="card"><h2>🧮 Kalkulator Cicilan</h2>
    <form class="inline-form" id="loanForm">
      <label>Harga barang (Rp) <input type="number" id="loanPrice" value="18500000" min="0" step="100000"></label>
      <label>Uang muka (Rp) <input type="number" id="loanDp" value="3500000" min="0" step="100000"></label>
      <label>Bunga efektif (% per tahun) <input type="number" id="loanRate" value="18" min="0" step="0.5"></label>
      <label>Tenor (bulan) <input type="number" id="loanTenor" value="24" min="1" max="360" step="1"></label>
    </form>
    <p class="calc-out" id="loanOut"></p>
    <p class="muted">Contoh terisi: motor baru Rp 18,5 juta. Bandingkan cicilannya dengan sisa bulanan keluarga sebelum memutuskan.</p>
  </div>

  <div class="card"><h2>🛟 Kalkulator Dana Darurat</h2>
    <form class="inline-form" id="emergencyForm">
      <label>Pengeluaran pokok per bulan (Rp) <input type="number" id="emNeeds" value="${needsNow}" min="0" step="50000"></label>
      <label>Cadangan yang dituju
        <select id="emMonths"><option value="3">3x pengeluaran (3 bulan)</option><option value="6" selected>6x pengeluaran (6 bulan)</option><option value="9">9x pengeluaran (9 bulan)</option><option value="12">12x pengeluaran (12 bulan)</option></select></label>
      <label>Sudah terkumpul (Rp) <input type="number" id="emSaved" value="${darurat ? darurat.saved : 0}" min="0" step="50000"></label>
      <label>Sisihan per bulan (Rp) <input type="number" id="emMonthly" value="1000000" min="0" step="50000"></label>
    </form>
    <p class="calc-out" id="emOut"></p>
    <div id="emBar"></div>
  </div>

  <div class="card"><h2>🎯 Kalkulator Target Tabungan</h2>
    <form class="inline-form" id="goalCalcForm">
      <label>Target dana (Rp) <input type="number" id="gcTarget" value="25000000" min="0" step="100000"></label>
      <label>Jangka waktu (bulan) <input type="number" id="gcMonths" value="18" min="1" max="600" step="1"></label>
    </form>
    <p class="calc-out" id="gcOut"></p>
    <p class="muted">Contoh terisi: renovasi dapur Rp 25 juta dalam 18 bulan. Sisa bulanan keluarga saat ini ${rupiah(monthIncome() - monthSpent())} — setoran di atas masih masuk akal, atau perlu jangka lebih panjang?</p>
  </div>`;
  const num = (id) => Math.max(0, Number(document.getElementById(id).value) || 0);
  const calcLoan = () => {
    const principal = Math.max(0, num('loanPrice') - num('loanDp'));
    const r = num('loanRate') / 1200;
    const n = Math.max(1, Math.round(num('loanTenor')));
    const pay = r > 0 ? principal * r / (1 - Math.pow(1 + r, -n)) : principal / n;
    document.getElementById('loanOut').innerHTML = `Pinjaman ${rupiah(principal)} → cicilan <strong>${rupiah(Math.round(pay))}/bulan</strong> selama ${n} bulan · total dibayar ${rupiah(Math.round(pay * n) + num('loanDp'))} (termasuk uang muka) · total bunga ${rupiah(Math.max(0, Math.round(pay * n) - principal))}.`;
  };
  const calcEmergency = () => {
    const target = num('emNeeds') * Number(document.getElementById('emMonths').value);
    const savedNow = num('emSaved');
    const monthly = num('emMonthly');
    const gap = Math.max(0, target - savedNow);
    const monthsNeeded = monthly > 0 ? Math.ceil(gap / monthly) : 0;
    document.getElementById('emOut').innerHTML = `Target dana darurat <strong>${rupiah(target)}</strong> · sudah terkumpul ${rupiah(savedNow)} (${pct(savedNow, target)}%) · kurang ${rupiah(gap)}${gap === 0 ? ' — ✅ target tercapai!' : monthly > 0 ? ` · dengan sisihan ${rupiah(monthly)}/bulan tercapai dalam ±${monthsNeeded} bulan` : ''}.`;
    document.getElementById('emBar').innerHTML = budgetBar(savedNow, target, true);
  };
  const calcGoal = () => {
    const months = Math.max(1, Math.round(num('gcMonths')));
    const per = Math.ceil(num('gcTarget') / months);
    document.getElementById('gcOut').innerHTML = `Setoran yang dibutuhkan: <strong>${rupiah(per)}/bulan</strong> selama ${months} bulan (tanpa bunga — disimpan di tempat berbunga, setorannya bisa sedikit lebih kecil).`;
  };
  const recalc = () => { calcLoan(); calcEmergency(); calcGoal(); };
  view.querySelectorAll('form').forEach((f) => {
    f.addEventListener('input', recalc);
    f.addEventListener('submit', (e) => e.preventDefault());
  });
  recalc();
}

// ---------- Routing ----------

const ROUTES = { dashboard: renderDashboard, transaksi: renderTransaksi, anggaran: renderAnggaran, tabungan: renderTabungan, laporan: renderLaporan, kalkulator: renderKalkulator };

function route() {
  const hash = location.hash.replace(/^#\/?/, '') || 'dashboard';
  const name = ROUTES[hash] ? hash : 'dashboard';
  document.querySelectorAll('.mainnav a').forEach((a) => a.classList.toggle('active', a.dataset.route === name));
  ROUTES[name]();
  window.scrollTo(0, 0);
}

view.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  const delBtn = e.target.closest('[data-del]');
  if (editBtn) { editingId = editBtn.dataset.edit; location.hash = '#/transaksi'; route(); return; }
  if (delBtn) {
    const t = state.transactions.find((x) => x.id === delBtn.dataset.del);
    if (t && confirm('Hapus transaksi "' + t.note + '" (' + rupiah(t.amount) + ')?')) {
      state.transactions = state.transactions.filter((x) => x.id !== t.id);
      saveState(state);
      route();
    }
  }
});

monthSelect.innerHTML = MONTHS.map((m) => `<option value="${m}" ${m === month ? 'selected' : ''}>${MONTH_LABELS[m]}</option>`).join('');
monthSelect.addEventListener('change', () => { month = monthSelect.value; route(); });

const themeBtn = document.getElementById('themeBtn');
function applyThemeLabel() { themeBtn.textContent = document.documentElement.dataset.theme === 'dark' ? '☀️ Mode Terang' : '🌙 Mode Gelap'; }
try { if (localStorage.getItem('dompet-theme') === 'dark') document.documentElement.dataset.theme = 'dark'; } catch { /* storage blocked */ }
applyThemeLabel();
themeBtn.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  if (dark) delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = 'dark';
  try { localStorage.setItem('dompet-theme', dark ? '' : 'dark'); } catch { /* storage blocked */ }
  applyThemeLabel();
});
window.addEventListener('hashchange', () => { editingId = null; route(); });
route();
