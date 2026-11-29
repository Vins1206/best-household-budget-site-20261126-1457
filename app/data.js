// data.js — seed data for Dompet Keluarga (Keluarga Prasetyo, Jakarta).
// All figures are realistic Indonesian household rupiah amounts for
// November 2026, with October 2026 kept for month-to-month comparison.
// The app loads this seed once, then keeps the user's edits in localStorage.

export const HOUSEHOLD = {
  name: 'Keluarga Prasetyo',
  members: 'Ayah, Ibu, dan dua anak',
  city: 'Jakarta',
};

export const CATEGORIES = [
  { id: 'makanan', label: 'Makanan & Belanja Harian', color: '#2e7d5b', icon: '🍚' },
  { id: 'transport', label: 'Transportasi', color: '#2563eb', icon: '🚌' },
  { id: 'tagihan', label: 'Tagihan & Rumah', color: '#7c3aed', icon: '🏠' },
  { id: 'pendidikan', label: 'Pendidikan Anak', color: '#d97706', icon: '📚' },
  { id: 'kesehatan', label: 'Kesehatan', color: '#dc2626', icon: '💊' },
  { id: 'hiburan', label: 'Hiburan & Rekreasi', color: '#db2777', icon: '🎬' },
  { id: 'belanja', label: 'Pakaian & Belanja', color: '#0891b2', icon: '👕' },
  { id: 'lainnya', label: 'Lainnya', color: '#64748b', icon: '🧾' },
];

export const BUDGETS = {
  makanan: 3000000,
  transport: 1200000,
  tagihan: 2000000,
  pendidikan: 1500000,
  kesehatan: 800000,
  hiburan: 600000,
  belanja: 1000000,
  lainnya: 500000,
};

export const INCOME_SOURCES = [
  { id: 'gaji', label: 'Gaji Ayah (kantor)', amount: 9500000 },
  { id: 'usaha', label: 'Usaha Ibu (katering)', amount: 3000000 },
];

export const MONTHS = ['2026-10', '2026-11'];

export const MONTH_LABELS = { '2026-10': 'Oktober 2026', '2026-11': 'November 2026' };

// Monthly totals for the 6-month trend chart (Jun–Nov 2026).
export const TREND = [
  { month: 'Jun 26', income: 12200000, spent: 9100000 },
  { month: 'Jul 26', income: 12500000, spent: 9800000 },
  { month: 'Agu 26', income: 12500000, spent: 10200000 },
  { month: 'Sep 26', income: 12500000, spent: 8900000 },
  { month: 'Okt 26', income: 12500000, spent: 9300000 },
  { month: 'Nov 26', income: 12500000, spent: 7135000 },
];

// Which family member each seeded expense belongs to (the transaction form
// stores the same field on new entries). Income has no member.
export const TXN_MEMBERS = {
  t03: 'Ibu', t04: 'Ayah', t05: 'Ayah', t06: 'Ayah', t07: 'Anak', t08: 'Ibu',
  t09: 'Bersama', t10: 'Ibu', t11: 'Anak', t12: 'Ayah', t13: 'Anak', t14: 'Ayah',
  t15: 'Bersama', t16: 'Anak', t17: 'Ayah', t18: 'Ibu', t19: 'Ayah', t20: 'Bersama',
  t21: 'Ayah', t22: 'Ibu',
  t25: 'Ibu', t26: 'Ayah', t27: 'Anak', t28: 'Ibu', t29: 'Ayah', t30: 'Ayah',
  t31: 'Anak', t32: 'Anak', t33: 'Bersama', t34: 'Ayah',
};

// Recurring monthly bills with their due days — tracked on the Anggaran
// page, where the family ticks each one off as paid for the month.
export const BILLS = [
  { id: 'b1', name: 'SPP anak pertama', dueDay: 10, amount: 750000, category: 'pendidikan' },
  { id: 'b2', name: 'Air PDAM + iuran keamanan', dueDay: 8, amount: 185000, category: 'tagihan' },
  { id: 'b3', name: 'Internet & TV kabel', dueDay: 15, amount: 349000, category: 'tagihan' },
  { id: 'b4', name: 'Les matematika anak pertama', dueDay: 16, amount: 400000, category: 'pendidikan' },
  { id: 'b5', name: 'Listrik PLN', dueDay: 20, amount: 412000, category: 'tagihan' },
  { id: 'b6', name: 'Pulsa & paket data keluarga', dueDay: 25, amount: 220000, category: 'tagihan' },
];

export const SAVINGS_SEED = [
  { id: 'darurat', name: 'Dana Darurat', target: 10000000, saved: 7250000, note: '6x pengeluaran pokok — keamanan keluarga dulu.' },
  { id: 'liburan', name: 'Liburan Keluarga ke Yogyakarta', target: 5000000, saved: 2100000, note: 'Berangkat libur sekolah Desember.' },
  { id: 'motor', name: 'DP Motor Baru', target: 8000000, saved: 3400000, note: 'Ganti motor lama yang sering mogok.' },
];

export const TRANSACTIONS_SEED = [
  // --- November 2026 ---
  { id: 't01', month: '2026-11', date: '2026-11-01', kind: 'income', category: '', note: 'Gaji Ayah — November', amount: 9500000 },
  { id: 't02', month: '2026-11', date: '2026-11-02', kind: 'income', category: '', note: 'Usaha katering Ibu — pesanan arisan', amount: 3000000 },
  { id: 't03', month: '2026-11', date: '2026-11-02', kind: 'expense', category: 'makanan', note: 'Belanja mingguan pasar & supermarket', amount: 685000 },
  { id: 't04', month: '2026-11', date: '2026-11-03', kind: 'expense', category: 'tagihan', note: 'Listrik PLN', amount: 412000 },
  { id: 't05', month: '2026-11', date: '2026-11-03', kind: 'expense', category: 'tagihan', note: 'Air PDAM + iuran keamanan', amount: 185000 },
  { id: 't06', month: '2026-11', date: '2026-11-04', kind: 'expense', category: 'transport', note: 'Bensin motor & TransJakarta', amount: 320000 },
  { id: 't07', month: '2026-11', date: '2026-11-05', kind: 'expense', category: 'pendidikan', note: 'SPP anak pertama', amount: 750000 },
  { id: 't08', month: '2026-11', date: '2026-11-06', kind: 'expense', category: 'makanan', note: 'Belanja harian warung & sayur', amount: 245000 },
  { id: 't09', month: '2026-11', date: '2026-11-08', kind: 'expense', category: 'hiburan', note: 'Nonton bioskop keluarga', amount: 210000 },
  { id: 't10', month: '2026-11', date: '2026-11-09', kind: 'expense', category: 'makanan', note: 'Belanja mingguan pasar & supermarket', amount: 592000 },
  { id: 't11', month: '2026-11', date: '2026-11-10', kind: 'expense', category: 'kesehatan', note: 'Obat & vitamin anak', amount: 168000 },
  { id: 't12', month: '2026-11', date: '2026-11-12', kind: 'expense', category: 'transport', note: 'Ojek online & parkir', amount: 145000 },
  { id: 't13', month: '2026-11', date: '2026-11-14', kind: 'expense', category: 'belanja', note: 'Seragam sekolah anak kedua', amount: 385000 },
  { id: 't14', month: '2026-11', date: '2026-11-15', kind: 'expense', category: 'tagihan', note: 'Internet & TV kabel', amount: 349000 },
  { id: 't15', month: '2026-11', date: '2026-11-16', kind: 'expense', category: 'makanan', note: 'Belanja mingguan + makan di luar', amount: 648000 },
  { id: 't16', month: '2026-11', date: '2026-11-18', kind: 'expense', category: 'pendidikan', note: 'Les matematika anak pertama', amount: 400000 },
  { id: 't17', month: '2026-11', date: '2026-11-20', kind: 'expense', category: 'lainnya', note: 'Servis motor', amount: 275000 },
  { id: 't18', month: '2026-11', date: '2026-11-21', kind: 'expense', category: 'makanan', note: 'Belanja harian & buah', amount: 198000 },
  { id: 't19', month: '2026-11', date: '2026-11-23', kind: 'expense', category: 'transport', note: 'Bensin motor & tol', amount: 298000 },
  { id: 't20', month: '2026-11', date: '2026-11-24', kind: 'expense', category: 'hiburan', note: 'Langganan streaming keluarga', amount: 79000 },
  { id: 't21', month: '2026-11', date: '2026-11-25', kind: 'expense', category: 'tagihan', note: 'Pulsa & paket data keluarga', amount: 220000 },
  { id: 't22', month: '2026-11', date: '2026-11-26', kind: 'expense', category: 'makanan', note: 'Belanja mingguan pasar', amount: 571000 },
  // --- October 2026 (for comparison) ---
  { id: 't23', month: '2026-10', date: '2026-10-01', kind: 'income', category: '', note: 'Gaji Ayah — Oktober', amount: 9500000 },
  { id: 't24', month: '2026-10', date: '2026-10-02', kind: 'income', category: '', note: 'Usaha katering Ibu', amount: 3000000 },
  { id: 't25', month: '2026-10', date: '2026-10-03', kind: 'expense', category: 'makanan', note: 'Belanja mingguan pasar', amount: 712000 },
  { id: 't26', month: '2026-10', date: '2026-10-05', kind: 'expense', category: 'tagihan', note: 'Listrik PLN', amount: 398000 },
  { id: 't27', month: '2026-10', date: '2026-10-07', kind: 'expense', category: 'pendidikan', note: 'SPP + buku anak', amount: 1150000 },
  { id: 't28', month: '2026-10', date: '2026-10-10', kind: 'expense', category: 'makanan', note: 'Belanja mingguan', amount: 654000 },
  { id: 't29', month: '2026-10', date: '2026-10-12', kind: 'expense', category: 'transport', note: 'Bensin & ojek online', amount: 512000 },
  { id: 't30', month: '2026-10', date: '2026-10-15', kind: 'expense', category: 'tagihan', note: 'Internet & TV kabel', amount: 349000 },
  { id: 't31', month: '2026-10', date: '2026-10-18', kind: 'expense', category: 'belanja', note: 'Pakaian anak', amount: 620000 },
  { id: 't32', month: '2026-10', date: '2026-10-22', kind: 'expense', category: 'kesehatan', note: 'Periksa gigi anak', amount: 450000 },
  { id: 't33', month: '2026-10', date: '2026-10-25', kind: 'expense', category: 'hiburan', note: 'Jalan-jalan akhir pekan', amount: 385000 },
  { id: 't34', month: '2026-10', date: '2026-10-28', kind: 'expense', category: 'lainnya', note: 'Perbaikan keran dapur', amount: 180000 },
];

const STORAGE_KEY = 'dompet-keluarga-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.savings)) {
        if (!parsed.paidBills) parsed.paidBills = {};
        return parsed;
      }
    }
  } catch { /* corrupted storage: fall back to the seed */ }
  return {
    transactions: TRANSACTIONS_SEED.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    savings: SAVINGS_SEED.map((s) => ({ ...s })),
    paidBills: {},
  };
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}

export function resetState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  return loadState();
}
