import { ArrowDownRight, ArrowUpRight, Plus, Trash2, Wallet, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { KategoriKeuangan, KeuanganItem, TransaksiTipe } from '../types/pkl';
import { formatRupiah, formatTanggalIndo, uid } from '../utils/format';
import {
  AnimatedNumber,
  AnimatedProgressBar,
  MotionModal,
  SPRING_SNAPPY,
} from './MotionPrimitives';

interface KeuanganViewProps {
  items: KeuanganItem[];
  onChange: (items: KeuanganItem[]) => void;
}

const KATEGORI_PEMASUKAN: KategoriKeuangan[] = ['Uang Saku', 'Insentif DUDI', 'Lainnya'];
const KATEGORI_PENGELUARAN: KategoriKeuangan[] = [
  'Kos & Tempat Tinggal',
  'Makan & Minum',
  'Transport & Bensin',
  'Kuota & Perlengkapan',
  'Cetak & Laporan',
  'Lainnya',
];

export function KeuanganView({ items, onChange }: KeuanganViewProps) {
  const [filterTipe, setFilterTipe] = useState<'semua' | TransaksiTipe>('semua');
  const [modalOpen, setModalOpen] = useState(false);

  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [tipe, setTipe] = useState<TransaksiTipe>('pengeluaran');
  const [kategori, setKategori] = useState<KategoriKeuangan>('Makan & Minum');
  const [uraian, setUraian] = useState('');
  const [nominal, setNominal] = useState('');

  const ledgerRows = useMemo(() => {
    const sorted = [...items].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    let running = 0;
    return sorted.map((item) => {
      running += item.tipe === 'pemasukan' ? item.nominal : -item.nominal;
      return { ...item, saldoBerjalan: running };
    });
  }, [items]);

  const totalPemasukan = useMemo(
    () => items.filter((i) => i.tipe === 'pemasukan').reduce((s, i) => s + i.nominal, 0),
    [items],
  );
  const totalPengeluaran = useMemo(
    () => items.filter((i) => i.tipe === 'pengeluaran').reduce((s, i) => s + i.nominal, 0),
    [items],
  );
  const sisaSaldo = totalPemasukan - totalPengeluaran;

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>();
    items
      .filter((i) => i.tipe === 'pengeluaran')
      .forEach((i) => {
        map.set(i.kategori, (map.get(i.kategori) ?? 0) + i.nominal);
      });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const displayedRows = useMemo(() => {
    const base =
      filterTipe === 'semua'
        ? ledgerRows
        : ledgerRows.filter((row) => row.tipe === filterTipe);
    return [...base].reverse();
  }, [ledgerRows, filterTipe]);

  const handleOpenAdd = (initialTipe: TransaksiTipe) => {
    setTipe(initialTipe);
    setKategori(initialTipe === 'pemasukan' ? 'Uang Saku' : 'Makan & Minum');
    setUraian('');
    setNominal('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(nominal);
    if (!uraian.trim() || Number.isNaN(num) || num <= 0) return;
    const newItem: KeuanganItem = {
      id: uid('keu'),
      tanggal,
      uraian: uraian.trim(),
      kategori,
      tipe,
      nominal: num,
    };
    onChange([...items, newItem]);
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Laporan Keuangan PKL</h2>
          <p className="text-sm text-slate-600">
            Buku kas pemasukan dan pengeluaran harian dengan saldo berjalan.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2">
          <button
            type="button"
            onClick={() => handleOpenAdd('pemasukan')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#047857] hover:bg-emerald-100 active:scale-[0.98] transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            Pemasukan
          </button>
          <button
            type="button"
            onClick={() => handleOpenAdd('pengeluaran')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            Pengeluaran
          </button>
        </div>
      </div>

      {/* Unified Summary Strip */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Pemasukan (Debit)</span>
            <ArrowUpRight className="h-4 w-4 text-[#047857]" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold font-mono text-[#047857] tabular-nums">
            <AnimatedNumber value={totalPemasukan} formatter={(v) => formatRupiah(Math.round(v))} />
          </p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Pengeluaran (Kredit)</span>
            <ArrowDownRight className="h-4 w-4 text-[#B91C1C]" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-bold font-mono text-[#B91C1C] tabular-nums">
            <AnimatedNumber
              value={totalPengeluaran}
              formatter={(v) => formatRupiah(Math.round(v))}
            />
          </p>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Sisa Saldo Kas</span>
            <Wallet className="h-4 w-4 text-slate-600" />
          </div>
          <p
            className={`mt-2 text-xl sm:text-2xl font-bold font-mono tabular-nums ${
              sisaSaldo >= 0 ? 'text-slate-900' : 'text-[#B91C1C]'
            }`}
          >
            <AnimatedNumber value={sisaSaldo} formatter={(v) => formatRupiah(Math.round(v))} />
          </p>
        </div>
      </section>

      {/* Expense Breakdown */}
      {expenseByCategory.length > 0 && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3.5">
            Proporsi Pengeluaran per Kategori
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {expenseByCategory.map(([kat, total], idx) => {
              const pct =
                totalPengeluaran > 0 ? Math.round((total / totalPengeluaran) * 100) : 0;
              return (
                <div key={kat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{kat}</span>
                    <span className="font-mono text-slate-500 tabular-nums">{pct}%</span>
                  </div>
                  <p className="text-sm font-bold font-mono tabular-nums text-slate-900">
                    {formatRupiah(total)}
                  </p>
                  <AnimatedProgressBar
                    percent={pct}
                    delay={0.08 + idx * 0.03}
                    barClassName="bg-slate-800"
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter & Ledger */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 sm:px-5 py-3.5">
          <h3 className="font-display text-sm font-bold text-slate-900">Buku Kas Transaksi</h3>
          <div className="inline-flex self-start sm:self-auto gap-1 rounded-xl bg-[#F1F5F9] p-1">
            {(['semua', 'pemasukan', 'pengeluaran'] as const).map((t) => {
              const active = filterTipe === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterTipe(t)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="keuangan-filter-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-slate-900"
                    />
                  )}
                  <span className="relative z-10">{t}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Card Ledger (Zero Horizontal Scroll) */}
        <div className="md:hidden divide-y divide-[#E2E8F0]">
          {displayedRows.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              Belum ada data transaksi.
            </div>
          ) : (
            displayedRows.map((row) => (
              <div key={row.id} className="px-4 py-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                      {row.uraian}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-mono tabular-nums">
                        {formatTanggalIndo(row.tanggal)}
                      </span>
                      <span>·</span>
                      <span>{row.kategori}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono text-sm font-bold tabular-nums ${
                        row.tipe === 'pemasukan' ? 'text-[#047857]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {row.tipe === 'pemasukan' ? '+' : '-'}
                      {formatRupiah(row.nominal)}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                      Saldo {formatRupiah(row.saldoBerjalan)}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(row.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-rose-600 active:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Ledger Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs font-semibold text-slate-600 border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Uraian Transaksi</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-right">Pemasukan</th>
                <th className="px-4 py-3 text-right">Pengeluaran</th>
                <th className="px-4 py-3 text-right">Saldo</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {displayedRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Belum ada data transaksi.
                  </td>
                </tr>
              ) : (
                displayedRows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {formatTanggalIndo(row.tanggal)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{row.uraian}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-[#F1F5F9] border border-[#E2E8F0] px-2 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                        {row.kategori}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#047857] tabular-nums whitespace-nowrap">
                      {row.tipe === 'pemasukan' ? formatRupiah(row.nominal) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#B91C1C] tabular-nums whitespace-nowrap">
                      {row.tipe === 'pengeluaran' ? formatRupiah(row.nominal) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatRupiah(row.saldoBerjalan)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 active:scale-95 transition-all"
                        title="Hapus transaksi"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {modalOpen && (
          <MotionModal onClose={() => setModalOpen(false)} maxWidthClass="max-w-md">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-base font-bold text-slate-900">Catat Transaksi Kas PKL</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTipe('pemasukan');
                    setKategori('Uang Saku');
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold border transition-colors ${
                    tipe === 'pemasukan'
                      ? 'bg-emerald-50 border-emerald-400 text-[#047857]'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  Pemasukan (+)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTipe('pengeluaran');
                    setKategori('Makan & Minum');
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold border transition-colors ${
                    tipe === 'pengeluaran'
                      ? 'bg-rose-50 border-rose-400 text-[#B91C1C]'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  Pengeluaran (-)
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori
                  </label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value as KategoriKeuangan)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#065F46] focus:outline-none"
                  >
                    {(tipe === 'pemasukan' ? KATEGORI_PEMASUKAN : KATEGORI_PENGELUARAN).map(
                      (kat) => (
                        <option key={kat} value={kat}>
                          {kat}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Uraian / Keterangan
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Bensin motor & makan siang"
                  value={uraian}
                  onChange={(e) => setUraian(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="50000"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#065F46] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#065F46] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </MotionModal>
        )}
      </AnimatePresence>
    </div>
  );
}
