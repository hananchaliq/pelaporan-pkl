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
import { AnimatedNumber, AnimatedProgressBar, EASE_OUT_EXPO } from './MotionPrimitives';
import { UsageGuideSection } from './UsageGuideSection';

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
    <div className="space-y-5 sm:space-y-6">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {profile.judulLaporan}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {profile.namaSiswa} ({profile.nisn}) · {profile.kelasJurusan} ·{' '}
              <span className="font-semibold text-slate-800">{profile.namaDudi}</span>
            </p>
            <p className="text-xs font-mono text-slate-500 tabular-nums">
              Periode {formatTanggalIndo(profile.periodeMulai)} –{' '}
              {formatTanggalIndo(profile.periodeSelesai)}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('kegiatan')}
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#F8FAFC] active:scale-[0.98] transition-all"
            >
              + Catat Kegiatan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('laporan')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
            >
              <FileText className="h-3.5 w-3.5" />
              Pratinjau &amp; Cetak Laporan
            </button>
          </div>
        </div>
      </motion.div>

      {/* Unified Hairline-Divided KPI Bar */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Progres Program Materi</span>
            <BookOpen className="h-4 w-4 text-[#064E3B]" />
          </div>
          <p className="font-display text-2xl font-bold text-slate-900">
            <AnimatedNumber value={persenMateri} formatter={(v) => `${Math.round(v)}%`} />
          </p>
          <p className="text-xs text-slate-600 tabular-nums">
            {totalJamTerpenuhi}/{totalTargetJam} jam · {materiSelesai} dari {materi.length} selesai
          </p>
          <AnimatedProgressBar percent={persenMateri} delay={0.1} />
        </div>

        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Jurnal Kegiatan Harian</span>
            <Clock className="h-4 w-4 text-slate-600" />
          </div>
          <p className="font-display text-2xl font-bold text-slate-900">
            <AnimatedNumber value={kegiatan.length} formatter={(v) => `${Math.round(v)} Hari`} />
          </p>
          <p className="text-xs text-slate-600 tabular-nums">
            Total {totalJamKegiatan} jam · {kegiatanTerparaf} diparaf DUDI
          </p>
        </div>

        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Pemasukan</span>
            <ArrowUpRight className="h-4 w-4 text-[#047857]" />
          </div>
          <p className="font-mono text-xl sm:text-2xl font-bold text-[#047857] tabular-nums">
            <AnimatedNumber
              value={totalPemasukan}
              formatter={(v) => formatRupiah(Math.round(v))}
            />
          </p>
          <p className="text-xs text-slate-600">Uang saku &amp; insentif DUDI</p>
        </div>

        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Sisa Saldo Kas PKL</span>
            <Wallet className="h-4 w-4 text-slate-600" />
          </div>
          <p
            className={`font-mono text-xl sm:text-2xl font-bold tabular-nums ${
              saldoKas >= 0 ? 'text-slate-900' : 'text-[#B91C1C]'
            }`}
          >
            <AnimatedNumber value={saldoKas} formatter={(v) => formatRupiah(Math.round(v))} />
          </p>
          <p className="text-xs text-slate-600 inline-flex items-center gap-1">
            <ArrowDownRight className="h-3.5 w-3.5 text-[#B91C1C]" />
            Keluar:{' '}
            <span className="font-mono tabular-nums">{formatRupiah(totalPengeluaran)}</span>
          </p>
        </div>
      </section>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Program Materi Progress */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Capaian Materi Keahlian
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="text-xs font-semibold text-[#064E3B] hover:underline"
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
                          ? 'bg-emerald-50 text-[#047857]'
                          : m.status === 'Berjalan'
                            ? 'bg-emerald-50 text-[#064E3B]'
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
                        delay={0.12 + idx * 0.04}
                        barClassName={m.status === 'Selesai' ? 'bg-[#047857]' : 'bg-[#064E3B]'}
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
        </section>

        {/* Latest Kegiatan */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Jurnal Kegiatan Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('kegiatan')}
              className="text-xs font-semibold text-[#064E3B] hover:underline"
            >
              Lihat Semua
            </button>
          </div>
          {latestKegiatan.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Belum ada catatan kegiatan harian.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {latestKegiatan.map((k) => {
                const mat = materiMap.get(k.materiId);
                return (
                  <div key={k.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700 tabular-nums">
                          {formatTanggalIndo(k.tanggal)}
                        </span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          {k.jamMasuk}–{k.jamPulang}
                        </span>
                        {mat && (
                          <span className="rounded bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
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
                    <p className="mt-1.5 text-sm text-slate-800 line-clamp-2">{k.uraian}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Collapsible Usage Guide Module */}
      <UsageGuideSection compact />
    </div>
  );
}
