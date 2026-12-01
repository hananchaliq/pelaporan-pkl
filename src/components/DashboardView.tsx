import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { PklStoreData, TabId } from '../types/pkl';
import { formatRupiah, formatTanggalIndo, hitungDurasiJam } from '../utils/format';
import {
  AnimatedNumber,
  AnimatedProgressBar,
  EASE_OUT_EXPO,
  SpotlightCard,
} from './MotionPrimitives';

interface DashboardViewProps {
  data: PklStoreData;
  onNavigate: (tab: TabId) => void;
}

export function DashboardView({ data, onNavigate }: DashboardViewProps) {
  const { profile, materi, keuangan, kegiatan } = data;

  const totalTargetJam = materi.reduce((sum, m) => sum + m.targetJam, 0);
  const totalJamTerpenuhi = materi.reduce((sum, m) => sum + m.jamTerpenuhi, 0);
  const persenMateri =
    totalTargetJam > 0 ? Math.min(100, Math.round((totalJamTerpenuhi / totalTargetJam) * 100)) : 0;
  const materiSelesai = materi.filter((m) => m.status === 'Selesai').length;

  const totalPemasukan = keuangan
    .filter((k) => k.tipe === 'pemasukan')
    .reduce((sum, k) => sum + k.nominal, 0);
  const totalPengeluaran = keuangan
    .filter((k) => k.tipe === 'pengeluaran')
    .reduce((sum, k) => sum + k.nominal, 0);
  const saldoKas = totalPemasukan - totalPengeluaran;

  const totalJamKegiatan = kegiatan.reduce(
    (sum, k) => sum + hitungDurasiJam(k.jamMasuk, k.jamPulang),
    0,
  );
  const kegiatanTerparaf = kegiatan.filter((k) => k.parafDudi).length;

  const latestKegiatan = [...kegiatan]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 4);

  const materiMap = new Map(materi.map((m) => [m.id, m]));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Periode {formatTanggalIndo(profile.periodeMulai)} –{' '}
              {formatTanggalIndo(profile.periodeSelesai)}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {profile.judulLaporan}
            </h2>
            <p className="text-sm text-slate-600">
              {profile.namaSiswa} ({profile.nisn}) · {profile.kelasJurusan} ·{' '}
              <span className="font-medium text-slate-800">{profile.namaDudi}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('kegiatan')}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              + Catat Kegiatan
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('laporan')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              Pratinjau &amp; Cetak Laporan
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* KPI Grid with Animated Counters & Spotlight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SpotlightCard delay={0.04} className="group rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Progres Program Materi</span>
            <BookOpen className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            <AnimatedNumber value={persenMateri} formatter={(v) => `${Math.round(v)}%`} />
          </p>
          <p className="mt-1 mb-3 text-xs text-slate-600">
            {totalJamTerpenuhi} / {totalTargetJam} jam · {materiSelesai} dari {materi.length} materi selesai
          </p>
          <AnimatedProgressBar percent={persenMateri} delay={0.12} />
        </SpotlightCard>

        <SpotlightCard delay={0.08} className="group rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Jurnal Kegiatan Harian</span>
            <Clock className="h-4 w-4 text-slate-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            <AnimatedNumber value={kegiatan.length} formatter={(v) => `${Math.round(v)} Hari`} />
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            Total {totalJamKegiatan} jam tercatat · {kegiatanTerparaf} sudah diparaf DUDI
          </p>
        </SpotlightCard>

        <SpotlightCard delay={0.12} className="group rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Pemasukan</span>
            <ArrowUpRight className="h-4 w-4 text-[#047857]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#047857] font-mono">
            <AnimatedNumber
              value={totalPemasukan}
              formatter={(v) => formatRupiah(Math.round(v))}
            />
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Uang saku, kiriman &amp; insentif DUDI
          </p>
        </SpotlightCard>

        <SpotlightCard delay={0.16} className="group rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Sisa Saldo Kas PKL</span>
            <Wallet className="h-4 w-4 text-slate-700" />
          </div>
          <p
            className={`mt-2 text-2xl font-bold font-mono ${
              saldoKas >= 0 ? 'text-slate-900' : 'text-[#B91C1C]'
            }`}
          >
            <AnimatedNumber value={saldoKas} formatter={(v) => formatRupiah(Math.round(v))} />
          </p>
          <p className="mt-1 text-xs text-slate-600 inline-flex items-center gap-1">
            <ArrowDownRight className="h-3.5 w-3.5 text-[#B91C1C]" />
            Pengeluaran:{' '}
            <span className="font-mono tabular-nums">{formatRupiah(totalPengeluaran)}</span>
          </p>
        </SpotlightCard>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Program Materi Progress */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Capaian Materi Keahlian</h3>
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Kelola Materi
            </button>
          </div>
          <div className="space-y-4">
            {materi.map((m, idx) => {
              const pct =
                m.targetJam > 0 ? Math.min(100, Math.round((m.jamTerpenuhi / m.targetJam) * 100)) : 0;
              return (
                <div key={m.id} className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono font-semibold text-slate-500">
                        {m.kode}
                      </span>
                      <p className="text-sm font-semibold text-slate-800 truncate">{m.judul}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        m.status === 'Selesai'
                          ? 'bg-emerald-50 text-emerald-700'
                          : m.status === 'Berjalan'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <AnimatedProgressBar
                        percent={pct}
                        delay={0.2 + idx * 0.06}
                        barClassName={m.status === 'Selesai' ? 'bg-[#047857]' : 'bg-[#1D4ED8]'}
                      />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                      {m.jamTerpenuhi}/{m.targetJam}j
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* Latest Kegiatan */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2, ease: EASE_OUT_EXPO }}
          className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Jurnal Kegiatan Terbaru</h3>
            <button
              type="button"
              onClick={() => onNavigate('kegiatan')}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Lihat Semua
            </button>
          </div>
          {latestKegiatan.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Belum ada catatan kegiatan harian.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {latestKegiatan.map((k, idx) => {
                const mat = materiMap.get(k.materiId);
                return (
                  <motion.div
                    key={k.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.24, delay: 0.22 + idx * 0.04, ease: EASE_OUT_EXPO }}
                    className="py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">
                          {formatTanggalIndo(k.tanggal)}
                        </span>
                        <span>·</span>
                        <span className="font-mono">
                          {k.jamMasuk}–{k.jamPulang}
                        </span>
                        {mat && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                            {mat.kode}
                          </span>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          k.parafDudi ? 'text-[#047857]' : 'text-amber-700'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {k.parafDudi ? 'Diparaf DUDI' : 'Menunggu Paraf'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-800 line-clamp-2">{k.uraian}</p>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}
