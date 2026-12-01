import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { MateriItem, MateriStatus } from '../types/pkl';
import { uid } from '../utils/format';
import {
  AnimatedProgressBar,
  EASE_OUT_EXPO,
  MotionModal,
  SPRING_SNAPPY,
} from './MotionPrimitives';

interface MateriViewProps {
  items: MateriItem[];
  onChange: (items: MateriItem[]) => void;
}

const EMPTY_FORM: Omit<MateriItem, 'id'> = {
  kode: '',
  judul: '',
  kompetensiDasar: '',
  targetJam: 40,
  jamTerpenuhi: 0,
  status: 'Belum Mulai',
  catatan: '',
  kendalaSolusi: '',
};

export function MateriView({ items, onChange }: MateriViewProps) {
  const [filterStatus, setFilterStatus] = useState<'Semua' | MateriStatus>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<MateriItem, 'id'>>(EMPTY_FORM);

  const filtered =
    filterStatus === 'Semua' ? items : items.filter((m) => m.status === filterStatus);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      kode: `PPLG-0${items.length + 1}`,
    });
    setModalOpen(true);
  };

  const openEdit = (item: MateriItem) => {
    setEditingId(item.id);
    setForm({
      kode: item.kode,
      judul: item.judul,
      kompetensiDasar: item.kompetensiDasar,
      targetJam: item.targetJam,
      jamTerpenuhi: item.jamTerpenuhi,
      status: item.status,
      catatan: item.catatan,
      kendalaSolusi: item.kendalaSolusi,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onChange(items.map((m) => (m.id === editingId ? { ...form, id: editingId } : m)));
    } else {
      onChange([...items, { ...form, id: uid('mat') }]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    onChange(items.filter((m) => m.id !== id));
  };

  const handleQuickJam = (id: string, delta: number) => {
    onChange(
      items.map((m) => {
        if (m.id !== id) return m;
        const nextJam = Math.max(0, m.jamTerpenuhi + delta);
        const nextStatus: MateriStatus =
          nextJam >= m.targetJam ? 'Selesai' : nextJam > 0 ? 'Berjalan' : 'Belum Mulai';
        return { ...m, jamTerpenuhi: nextJam, status: nextStatus };
      }),
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Program Materi Keahlian</h2>
          <p className="text-sm text-slate-600">
            Daftar kompetensi kejuruan, target jam praktik, serta kendala &amp; solusi di DU/DI.
          </p>
        </div>
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 transition-colors shrink-0"
        >
          <Plus className="h-4 w-4" />
          Tambah Materi
        </motion.button>
      </div>

      {/* Segmented Filter Pills with layoutId */}
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {(['Semua', 'Belum Mulai', 'Berjalan', 'Selesai'] as const).map((status) => {
          const active = filterStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="materi-filter-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-lg bg-slate-900"
                />
              )}
              <span className="relative z-10">{status}</span>
            </button>
          );
        })}
      </div>

      {/* Materi List */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Tidak ada materi untuk filter ini.
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => {
              const pct =
                item.targetJam > 0
                  ? Math.min(100, Math.round((item.jamTerpenuhi / item.targetJam) * 100))
                  : 0;
              return (
                <motion.article
                  layout
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.24, delay: idx * 0.03, ease: EASE_OUT_EXPO }}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {item.kode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.status === 'Selesai'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.status === 'Berjalan'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{item.judul}</h3>
                      <p className="text-sm text-slate-600">{item.kompetensiDasar}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => openEdit(item)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        title="Edit materi"
                      >
                        <Edit3 className="h-4 w-4" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg border border-slate-200 p-2 text-rose-600 hover:bg-rose-50"
                        title="Hapus materi"
                      >
                        <Trash2 className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </div>

                  {/* Progress Bar & Quick Hours */}
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-600">Realisasi Jam Praktik</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {item.jamTerpenuhi} / {item.targetJam} jam ({pct}%)
                        </span>
                      </div>
                      <AnimatedProgressBar
                        percent={pct}
                        trackClassName="bg-slate-200"
                        barClassName={item.status === 'Selesai' ? 'bg-[#047857]' : 'bg-[#1D4ED8]'}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleQuickJam(item.id, -4)}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        -4j
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleQuickJam(item.id, 4)}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        +4j
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleQuickJam(item.id, 8)}
                        className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        +8j
                      </motion.button>
                    </div>
                  </div>

                  {/* Notes & Issues */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-slate-200 p-3">
                      <p className="font-semibold text-slate-700 mb-1">Catatan Pelaksanaan</p>
                      <p className="text-slate-600 leading-relaxed">
                        {item.catatan || 'Belum ada catatan.'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <p className="font-semibold text-slate-700 mb-1">Kendala &amp; Solusi</p>
                      <p className="text-slate-600 leading-relaxed">
                        {item.kendalaSolusi || 'Belum ada kendala tercatat.'}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <MotionModal onClose={() => setModalOpen(false)} maxWidthClass="max-w-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Program Materi' : 'Tambah Program Materi'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode Materi
                  </label>
                  <input
                    type="text"
                    required
                    value={form.kode}
                    onChange={(e) => setForm({ ...form, kode: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Materi / Kompetensi
                  </label>
                  <input
                    type="text"
                    required
                    value={form.judul}
                    onChange={(e) => setForm({ ...form, judul: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Uraian Kompetensi Dasar
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.kompetensiDasar}
                  onChange={(e) => setForm({ ...form, kompetensiDasar: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Jam
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.targetJam}
                    onChange={(e) =>
                      setForm({ ...form, targetJam: Math.max(1, Number(e.target.value)) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jam Terpenuhi
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.jamTerpenuhi}
                    onChange={(e) =>
                      setForm({ ...form, jamTerpenuhi: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as MateriStatus })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="Belum Mulai">Belum Mulai</option>
                    <option value="Berjalan">Berjalan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Pelaksanaan
                </label>
                <textarea
                  rows={2}
                  value={form.catatan}
                  onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kendala &amp; Solusi
                </label>
                <textarea
                  rows={2}
                  value={form.kendalaSolusi}
                  onChange={(e) => setForm({ ...form, kendalaSolusi: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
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
                  className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Simpan Materi
                </button>
              </div>
            </form>
          </MotionModal>
        )}
      </AnimatePresence>
    </div>
  );
}
