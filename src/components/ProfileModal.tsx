import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { PklProfile } from '../types/pkl';

interface ProfileModalProps {
  profile: PklProfile;
  onSave: (updated: PklProfile) => void;
  onClose: () => void;
}

export function ProfileModal({ profile, onSave, onClose }: ProfileModalProps) {
  const [form, setForm] = useState<PklProfile>(profile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-2xl rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] bg-white shadow-xl max-h-[90dvh] flex flex-col pb-safe"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Identitas Siswa &amp; Lokasi PKL
            </h2>
            <p className="text-xs text-slate-500">
              Data ini otomatis tampil di kop halaman Cetak Laporan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap Siswa
              </label>
              <input
                type="text"
                required
                value={form.namaSiswa}
                onChange={(e) => setForm({ ...form, namaSiswa: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                NIS / NISN
              </label>
              <input
                type="text"
                required
                value={form.nisn}
                onChange={(e) => setForm({ ...form, nisn: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kelas / Program Keahlian
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: XI TKJ / XII AKL / XI PPLG"
                value={form.kelasJurusan}
                onChange={(e) => setForm({ ...form, kelasJurusan: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Asal Sekolah
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: MAKN Ende / SMK Negeri 1"
                value={form.sekolah}
                onChange={(e) => setForm({ ...form, sekolah: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
              />
            </div>
          </div>

          <hr className="border-slate-200" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama DU/DI / Instansi
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: PT. Telkom / Dinas Kominfo / Bengkel Maju"
                value={form.namaDudi}
                onChange={(e) => setForm({ ...form, namaDudi: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alamat DU/DI
              </label>
              <input
                type="text"
                required
                value={form.alamatDudi}
                onChange={(e) => setForm({ ...form, alamatDudi: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pembimbing Lapangan (DUDI)
              </label>
              <input
                type="text"
                required
                value={form.pembimbingDudi}
                onChange={(e) => setForm({ ...form, pembimbingDudi: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Guru Pembimbing Sekolah
              </label>
              <input
                type="text"
                required
                value={form.pembimbingSekolah}
                onChange={(e) => setForm({ ...form, pembimbingSekolah: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Mulai PKL
              </label>
              <input
                type="date"
                required
                value={form.periodeMulai}
                onChange={(e) => setForm({ ...form, periodeMulai: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Selesai PKL
              </label>
              <input
                type="date"
                required
                value={form.periodeSelesai}
                onChange={(e) => setForm({ ...form, periodeSelesai: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Laporan PKL
            </label>
            <textarea
              rows={2}
              required
              value={form.judulLaporan}
              onChange={(e) => setForm({ ...form, judulLaporan: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#065F46] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
