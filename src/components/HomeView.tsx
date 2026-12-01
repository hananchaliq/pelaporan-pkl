import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Cloud,
  FileText,
  HardDrive,
  LayoutDashboard,
  UserRound,
  Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { PklStoreData, TabId } from '../types/pkl';
import { formatHariTanggalIndo, formatRupiah, formatTanggalIndo } from '../utils/format';
import { AnimatedNumber, AnimatedProgressBar, EASE_OUT_EXPO } from './MotionPrimitives';

interface HomeViewProps {
  data: PklStoreData;
  syncStatus: 'cloud' | 'saving' | 'local';
  onNavigate: (tab: TabId) => void;
  onOpenProfileModal: () => void;
}

export function HomeView({ data, syncStatus, onNavigate, onOpenProfileModal }: HomeViewProps) {
  const { profile, materi, keuangan, kegiatan } = data;

  const totalTargetJam = materi.reduce((s, m) => s + m.targetJam, 0);
  const totalJamTerpenuhi = materi.reduce((s, m) => s + m.jamTerpenuhi, 0);
  const persenMateri =
    totalTargetJam > 0 ? Math.min(100, Math.round((totalJamTerpenuhi / totalTargetJam) * 100)) : 0;
  const materiSelesai = materi.filter((m) => m.status === 'Selesai').length;

  const totalPemasukan = keuangan
    .filter((k) => k.tipe === 'pemasukan')
    .reduce((s, k) => s + k.nominal, 0);
  const totalPengeluaran = keuangan
    .filter((k) => k.tipe === 'pengeluaran')
    .reduce((s, k) => s + k.nominal, 0);
  const saldoKas = totalPemasukan - totalPengeluaran;
  const kegiatanTerparaf = kegiatan.filter((k) => k.parafDudi).length;

  const recentKegiatan = [...kegiatan]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 3);

  const modules: {
    id: TabId;
    title: string;
    desc: string;
    stat: string;
    icon: typeof BookOpen;
  }[] = [
    {
      id: 'materi',
      title: 'Program Materi Keahlian',
      desc: 'Target jam praktik, status kompetensi, dan catatan kendala.',
      stat: `${materi.length} Modul`,
      icon: BookOpen,
    },
    {
      id: 'kegiatan',
      title: 'Jurnal Kegiatan Harian',
      desc: 'Log jam kerja, hasil output harian, dan paraf pembimbing DU/DI.',
      stat: `${kegiatan.length} Hari`,
      icon: ClipboardList,
    },
    {
      id: 'keuangan',
      title: 'Keuangan & Buku Kas',
      desc: 'Arus pemasukan uang saku dan pengeluaran dengan saldo berjalan.',
      stat: formatRupiah(saldoKas),
      icon: Wallet,
    },
    {
      id: 'laporan',
      title: 'Cetak Laporan A4',
      desc: 'Dokumen laporan resmi siap cetak PDF lengkap dengan lembar pengesahan.',
      stat: 'Format A4',
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Personalized Progress Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  syncStatus === 'local'
                    ? 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-600'
                    : 'border-emerald-200 bg-emerald-50 text-[#047857]'
                }`}
              >
                {syncStatus === 'local' ? (
                  <>
                    <HardDrive className="h-3 w-3" />
                    <span>Penyimpanan Lokal</span>
                  </>
                ) : (
                  <>
                    <Cloud className="h-3 w-3" />
                    <span>
                      {syncStatus === 'saving' ? 'Menyinkronkan...' : 'Tersinkron ke Firebase'}
                    </span>
                  </>
                )}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-900 leading-[1.15]">
              Progres PKL — {profile.namaSiswa}
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              Pantau capaian kompetensi keahlian, jurnal harian, dan saldo kas selama praktik di{' '}
              <span className="font-semibold text-slate-900">{profile.namaDudi}</span>.
            </p>

            {/* Clean Metadata Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-medium text-slate-800">{profile.kelasJurusan}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>{profile.namaDudi}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  {formatTanggalIndo(profile.periodeMulai)} –{' '}
                  {formatTanggalIndo(profile.periodeSelesai)}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('kegiatan')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 active:scale-[0.98] transition-all"
            >
              <ClipboardList className="h-4 w-4" />
              <span>Catat Kegiatan Hari Ini</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-[#F8FAFC] active:scale-[0.98] transition-all"
            >
              <LayoutDashboard className="h-4 w-4 text-slate-600" />
              <span>Buka Dashboard</span>
            </button>
          </div>
        </div>

        {/* Overall Progress Strip */}
        <div className="mt-6 pt-5 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Capaian Materi</p>
            <p className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
              <AnimatedNumber value={persenMateri} formatter={(v) => `${Math.round(v)}%`} />
            </p>
            <p className="text-[11px] text-slate-500 font-mono tabular-nums">
              {totalJamTerpenuhi}/{totalTargetJam} jam · {materiSelesai}/{materi.length} selesai
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Jurnal Harian</p>
            <p className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
              <AnimatedNumber value={kegiatan.length} formatter={(v) => `${Math.round(v)} Hari`} />
            </p>
            <p className="text-[11px] text-[#047857] font-medium tabular-nums inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              {kegiatanTerparaf} diparaf DUDI
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Sisa Saldo Kas</p>
            <p
              className={`mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums ${
                saldoKas >= 0 ? 'text-slate-900' : 'text-[#B91C1C]'
              }`}
            >
              <AnimatedNumber value={saldoKas} formatter={(v) => formatRupiah(Math.round(v))} />
            </p>
            <p className="text-[11px] text-slate-500">Masuk − Keluar</p>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Identitas Peserta</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 truncate">
                {profile.nisn || 'Belum diisi'}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="mt-1 self-start text-xs font-semibold text-[#1E3A8A] hover:underline"
            >
              Ubah profil PKL
            </button>
          </div>
        </div>
      </motion.section>

      {/* Competency Progress Breakdown */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
          <h2 className="font-display text-sm font-bold text-slate-900">
            Progres Program Materi Keahlian
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="text-xs font-semibold text-[#1E3A8A] hover:underline"
          >
            Update jam
          </button>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {materi.map((m, idx) => {
            const pct =
              m.targetJam > 0 ? Math.min(100, Math.round((m.jamTerpenuhi / m.targetJam) * 100)) : 0;
            return (
              <div key={m.id} className="px-5 py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono font-semibold text-slate-500 mr-2">
                      {m.kode}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">{m.judul}</span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      {m.jamTerpenuhi}/{m.targetJam}j
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        m.status === 'Selesai'
                          ? 'bg-emerald-50 text-[#047857]'
                          : m.status === 'Berjalan'
                            ? 'bg-blue-50 text-[#1E3A8A]'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                </div>
                <AnimatedProgressBar
                  percent={pct}
                  delay={0.08 + idx * 0.03}
                  barClassName={m.status === 'Selesai' ? 'bg-[#047857]' : 'bg-[#1E3A8A]'}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Module Directory & Recent Journal Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Modules List */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-3.5">
            <h2 className="font-display text-sm font-bold text-slate-900">Modul Pelaporan</h2>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {modules.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="group w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[#F8FAFC] active:bg-[#F1F5F9] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E3A8A]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-[#1E3A8A] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{item.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="hidden sm:inline-block font-mono text-xs font-medium text-slate-600 tabular-nums">
                      {item.stat}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#1E3A8A] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recent Journal Entries */}
        <section className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <h2 className="font-display text-sm font-bold text-slate-900">Jurnal Terbaru</h2>
            <button
              type="button"
              onClick={() => onNavigate('kegiatan')}
              className="text-xs font-semibold text-[#1E3A8A] hover:underline"
            >
              Lihat semua
            </button>
          </div>
          <div className="divide-y divide-[#E2E8F0] flex-1">
            {recentKegiatan.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500">
                Belum ada catatan kegiatan. Mulai dengan mencatat aktivitas hari ini.
              </div>
            ) : (
              recentKegiatan.map((item) => (
                <div key={item.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {formatHariTanggalIndo(item.tanggal)}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        item.parafDudi ? 'text-[#047857]' : 'text-amber-700'
                      }`}
                    >
                      {item.parafDudi ? 'Diparaf' : 'Menunggu'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {item.uraian}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
