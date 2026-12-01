import { CheckCircle2, Clock, Plus, Search, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { KegiatanItem, MateriItem } from '../types/pkl';
import { formatHariTanggalIndo, hitungDurasiJam, uid } from '../utils/format';
import { EASE_OUT_EXPO, MotionModal, SPRING_SNAPPY } from './MotionPrimitives';

interface KegiatanViewProps {
  items: KegiatanItem[];
  materiList: MateriItem[];
  onChange: (items: KegiatanItem[]) => void;
}

export function KegiatanView({ items, materiList, onChange }: KegiatanViewProps) {
  const [search, setSearch] = useState('');
  const [filterParaf, setFilterParaf] = useState<'semua' | 'sudah' | 'belum'>('semua');
  const [modalOpen, setModalOpen] = useState(false);

  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [jamMasuk, setJamMasuk] = useState('08:00');
  const [jamPulang, setJamPulang] = useState('16:00');
  const [materiId, setMateriId] = useState(() => materiList[0]?.id ?? '');
  const [uraian, setUraian] = useState('');
  const [hasilOutput, setHasilOutput] = useState('');
  const [kendala, setKendala] = useState('');
  const [parafDudi, setParafDudi] = useState(false);

  const materiMap = useMemo(() => new Map(materiList.map((m) => [m.id, m])), [materiList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...items]
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
      .filter((k) => {
        if (filterParaf === 'sudah' && !k.parafDudi) return false;
        if (filterParaf === 'belum' && k.parafDudi) return false;
        if (!q) return true;
        const mat = materiMap.get(k.materiId);
        return (
          k.uraian.toLowerCase().includes(q) ||
          k.hasilOutput.toLowerCase().includes(q) ||
          (mat?.judul.toLowerCase().includes(q) ?? false) ||
          (mat?.kode.toLowerCase().includes(q) ?? false)
        );
      });
  }, [items, search, filterParaf, materiMap]);

  const totalJam = useMemo(
    () => items.reduce((s, k) => s + hitungDurasiJam(k.jamMasuk, k.jamPulang), 0),
    [items],
  );

  const handleOpenAdd = () => {
    setMateriId(materiList[0]?.id ?? '');
    setUraian('');
    setHasilOutput('');
    setKendala('');
    setParafDudi(false);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uraian.trim()) return;
    const newEntry: KegiatanItem = {
      id: uid('keg'),
      tanggal,
      jamMasuk,
      jamPulang,
      materiId,
      uraian: uraian.trim(),
      hasilOutput: hasilOutput.trim() || '-',
      kendala: kendala.trim() || '-',
      parafDudi,
    };
    onChange([...items, newEntry]);
    setModalOpen(false);
  };

  const toggleParaf = (id: string) => {
    onChange(items.map((k) => (k.id === id ? { ...k, parafDudi: !k.parafDudi } : k)));
  };

  const handleDelete = (id: string) => {
    onChange(items.filter((k) => k.id !== id));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Jurnal Kegiatan Harian PKL
          </h2>
          <p className="text-sm text-slate-600">
            Log aktivitas harian, jam kerja, hasil output, dan status paraf pembimbing DU/DI.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all shrink-0"
        >
          <Plus className="h-4 w-4" />
          Tambah Jurnal
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari uraian kegiatan, output, atau kode materi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] pl-9 pr-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
            Total: <strong className="text-slate-800">{totalJam}j</strong>
          </span>
          <div className="inline-flex gap-1 overflow-x-auto no-scrollbar rounded-xl bg-[#F1F5F9] p-1">
            {(['semua', 'sudah', 'belum'] as const).map((status) => {
              const active = filterParaf === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilterParaf(status)}
                  className={`relative whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="kegiatan-filter-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-slate-900"
                    />
                  )}
                  <span className="relative z-10">
                    {status === 'semua'
                      ? 'Semua'
                      : status === 'sudah'
                        ? 'Diparaf'
                        : 'Menunggu'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Jurnal Entries */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-slate-500">
            Belum ada catatan kegiatan yang sesuai.
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => {
              const mat = materiMap.get(item.materiId);
              const durasi = hitungDurasiJam(item.jamMasuk, item.jamPulang);
              return (
                <motion.article
                  layout
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2, delay: idx * 0.02, ease: EASE_OUT_EXPO }}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {formatHariTanggalIndo(item.tanggal)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-xs text-slate-700 tabular-nums">
                        <Clock className="h-3 w-3 text-slate-500" />
                        {item.jamMasuk}–{item.jamPulang} ({durasi}j)
                      </span>
                      {mat && (
                        <span className="rounded-md bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-xs font-semibold text-[#064E3B]">
                          {mat.kode} · {mat.judul}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleParaf(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border active:scale-95 transition-all ${
                          item.parafDudi
                            ? 'bg-emerald-50 border-emerald-300 text-[#047857]'
                            : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {item.parafDudi ? 'Diparaf DUDI' : 'Tandai Paraf'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 active:scale-95 transition-all"
                        title="Hapus kegiatan"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-800 leading-relaxed">{item.uraian}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3 border-t border-[#E2E8F0]">
                    <div>
                      <span className="font-semibold text-slate-700">Hasil / Output: </span>
                      <span className="text-slate-600">{item.hasilOutput}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Kendala: </span>
                      <span className="text-slate-600">{item.kendala}</span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {modalOpen && (
          <MotionModal onClose={() => setModalOpen(false)} maxWidthClass="max-w-lg">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-base font-bold text-slate-900">Tambah Jurnal Kegiatan Harian</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    Jam Masuk
                  </label>
                  <input
                    type="time"
                    required
                    value={jamMasuk}
                    onChange={(e) => setJamMasuk(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#065F46] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jam Pulang
                  </label>
                  <input
                    type="time"
                    required
                    value={jamPulang}
                    onChange={(e) => setJamPulang(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#065F46] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keterkaitan Program Materi
                </label>
                <select
                  value={materiId}
                  onChange={(e) => setMateriId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#065F46] focus:outline-none"
                >
                  {materiList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.kode} — {m.judul}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Uraian Kegiatan Teknis
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Jelaskan tugas yang dikerjakan sesuai SOP industri..."
                  value={uraian}
                  onChange={(e) => setUraian(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hasil / Output Pekerjaan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Halaman form input selesai dan teruji"
                  value={hasilOutput}
                  onChange={(e) => setHasilOutput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kendala di Lapangan (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Kosongkan jika tidak ada kendala"
                  value={kendala}
                  onChange={(e) => setKendala(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={parafDudi}
                  onChange={(e) => setParafDudi(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#065F46]"
                />
                Sudah mendapat paraf pembimbing DU/DI
              </label>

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
                  Simpan Jurnal
                </button>
              </div>
            </form>
          </MotionModal>
        )}
      </AnimatePresence>
    </div>
  );
}
