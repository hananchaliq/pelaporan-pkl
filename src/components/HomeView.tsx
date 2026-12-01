import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { PklStoreData, TabId } from '../types/pkl';
import { formatHariTanggalIndo, formatTanggalIndo } from '../utils/format';
import { AnimatedNumber, AnimatedProgressBar, EASE_OUT_EXPO } from './MotionPrimitives';

interface HomeViewProps {
  data: PklStoreData;
  isAuthenticated: boolean;
  onNavigate: (tab: TabId) => void;
  onOpenLogin: () => void;
}

export function HomeView({ data, isAuthenticated, onNavigate, onOpenLogin }: HomeViewProps) {
  const { profile, materi, kegiatan } = data;

  const totalTargetJam = materi.reduce((s, m) => s + m.targetJam, 0);
  const totalJamTerpenuhi = materi.reduce((s, m) => s + m.jamTerpenuhi, 0);
  const persenMateri =
    totalTargetJam > 0 ? Math.min(100, Math.round((totalJamTerpenuhi / totalTargetJam) * 100)) : 0;
  const materiSelesai = materi.filter((m) => m.status === 'Selesai').length;
  const kegiatanTerparaf = kegiatan.filter((k) => k.parafDudi).length;

  const recentKegiatan = [...kegiatan]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 3);

  return (
    <div className="space-y-10 sm:space-y-14 pb-8">
      {/* Public Top Bar (when visitor/teacher is not signed in) */}
      {!isAuthenticated && (
        <header className="sticky top-0 z-30 -mx-3.5 sm:-mx-6 lg:-mx-8 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md px-3.5 sm:px-6 lg:px-8 pt-safe">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg">
                <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
                  <rect width="64" height="64" rx="14" fill="#1E3A8A" />
                  <rect x="11" y="11" width="42" height="42" rx="4" fill="#F8FAFC" />
                  <path
                    d="M11 15C11 12.7909 12.7909 11 15 11H19V53H15C12.7909 53 11 51.2091 11 49V15Z"
                    fill="#2563EB"
                  />
                  <rect x="24" y="22" width="22" height="4" rx="2" fill="#1E3A8A" />
                  <rect x="24" y="31" width="22" height="3.5" rx="1.75" fill="#94A3B8" />
                  <rect x="24" y="39" width="15" height="3.5" rx="1.75" fill="#94A3B8" />
                  <path d="M41 11H48V23L44.5 19.5L41 23V11Z" fill="#10B981" />
                </svg>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-slate-900 leading-tight">
                  Buku Saku PKL
                </p>
                <p className="text-[11px] text-slate-500">{profile.sekolah}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-900 active:scale-[0.98] transition-all"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk Siswa</span>
            </button>
          </div>
        </header>
      )}

      {/* Promotional Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
        className="rounded-2xl border border-[#E2E8F0] bg-white px-5 py-8 sm:px-10 sm:py-12"
      >
        <div className="max-w-3xl space-y-5">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-slate-900 leading-[1.1]">
            Buku Saku &amp; Pemantauan Progres PKL Digital
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Portal resmi dokumentasi Praktik Kerja Lapangan{' '}
            <span className="font-semibold text-slate-900">{profile.sekolah}</span>. Dirancang agar
            guru pembimbing dan pihak industri dapat memantau progres kompetensi siswa secara
            transparan, rapi, dan siap cetak.
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 active:scale-[0.98] transition-all"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Buka Dashboard Saya</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('kegiatan')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-[#F8FAFC] active:scale-[0.98] transition-all"
                >
                  <ClipboardList className="h-4 w-4 text-slate-600" />
                  <span>Catat Jurnal Hari Ini</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 active:scale-[0.98] transition-all"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Masuk untuk Kelola PKL</span>
                </button>
                <a
                  href="#progres-siswa"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-[#F8FAFC] active:scale-[0.98] transition-all"
                >
                  <span>Lihat Progres Siswa</span>
                  <ArrowDown className="h-4 w-4 text-slate-500" />
                </a>
              </>
            )}
          </div>
        </div>
      </motion.section>

      {/* Teacher-Facing Live Student Progress Showcase */}
      <motion.section
        id="progres-siswa"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
        className="space-y-5 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Laporan Progres Siswa
            </h2>
            <p className="text-sm text-slate-600">
              Ringkasan pencapaian materi keahlian dan aktivitas PKL yang dapat dipantau pembimbing.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Periode {formatTanggalIndo(profile.periodeMulai)} –{' '}
            {formatTanggalIndo(profile.periodeSelesai)}
          </span>
        </div>

        {/* Student Identity + 3 Core Progress Metrics */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <UserRound className="h-4 w-4 text-[#1E3A8A]" />
                  {profile.namaSiswa}
                </span>
                {profile.nisn && (
                  <span className="text-xs text-slate-500 tabular-nums">NISN {profile.nisn}</span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                {profile.kelasJurusan || 'Peserta PKL'} ·{' '}
                <span className="font-medium text-slate-800">
                  {profile.namaDudi || 'Instansi DU/DI'}
                </span>
              </p>
            </div>
            <div className="text-xs text-slate-600 space-y-0.5 sm:text-right">
              {profile.pembimbingSekolah && (
                <p>
                  Pembimbing Sekolah:{' '}
                  <span className="font-semibold text-slate-800">{profile.pembimbingSekolah}</span>
                </p>
              )}
              {profile.pembimbingDudi && (
                <p>
                  Pembimbing DU/DI:{' '}
                  <span className="font-semibold text-slate-800">{profile.pembimbingDudi}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
            <div className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Capaian Program Materi</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                <AnimatedNumber value={persenMateri} formatter={(v) => `${Math.round(v)}%`} />
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                {totalJamTerpenuhi} dari {totalTargetJam} jam praktik terpenuhi
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Modul Kompetensi</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                <AnimatedNumber
                  value={materiSelesai}
                  formatter={(v) => `${Math.round(v)} / ${materi.length}`}
                />
              </p>
              <p className="text-xs text-slate-600">Kompetensi berstatus selesai</p>
            </div>

            <div className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Jurnal &amp; Paraf DU/DI</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                <AnimatedNumber value={kegiatan.length} formatter={(v) => `${Math.round(v)} Hari`} />
              </p>
              <p className="text-xs text-[#047857] font-medium inline-flex items-center gap-1 tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {kegiatanTerparaf} kegiatan sudah diparaf
              </p>
            </div>
          </div>
        </div>

        {/* Competency Progress + Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Rincian Progres Materi Keahlian
              </h3>
            </div>
            {materi.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500">
                Belum ada modul materi yang ditambahkan.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {materi.map((m, idx) => {
                  const pct =
                    m.targetJam > 0
                      ? Math.min(100, Math.round((m.jamTerpenuhi / m.targetJam) * 100))
                      : 0;
                  return (
                    <div key={m.id} className="px-5 py-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-slate-500 mr-2">
                            {m.kode}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">{m.judul}</span>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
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
                      <AnimatedProgressBar
                        percent={pct}
                        delay={0.04 * idx}
                        barClassName={m.status === 'Selesai' ? 'bg-[#047857]' : 'bg-[#1E3A8A]'}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col">
            <div className="border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Aktivitas Jurnal Terkini
              </h3>
            </div>
            <div className="divide-y divide-[#E2E8F0] flex-1">
              {recentKegiatan.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-slate-500">
                  Belum ada catatan aktivitas yang dipublikasikan.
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
                        {item.parafDudi ? 'Diparaf DU/DI' : 'Menunggu Paraf'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.uraian}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Promotional Value Proposition Section */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
        className="space-y-4"
      >
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Dirancang untuk Siswa, Pembimbing &amp; Industri
        </h2>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]">
          <div className="p-5 sm:p-6 space-y-2">
            <GraduationCap className="h-5 w-5 text-[#1E3A8A]" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Pemantauan Terbuka
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Guru pembimbing dapat langsung melihat perkembangan jam materi dan catatan kegiatan
              siswa dari beranda tanpa perlu akun tambahan.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-2">
            <ShieldCheck className="h-5 w-5 text-[#047857]" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Data Terisolasi per Akun
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Setiap siswa login dengan akun masing-masing. Jurnal, program materi, dan kas PKL
              tersimpan terpisah serta tersinkronisasi aman di Cloud Firestore.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-2">
            <FileText className="h-5 w-5 text-slate-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Laporan A4 Siap Cetak
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Seluruh rekapitulasi otomatis tersusun menjadi dokumen A4 resmi lengkap dengan kolom
              paraf DU/DI dan lembar pengesahan.
            </p>
          </div>
        </div>
      </motion.section>

      {/* Clean Footer */}
      <footer className="border-t border-[#E2E8F0] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5 text-[#1E3A8A]" />
          <span>
            Buku Saku PKL Digital · {profile.sekolah}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5" />
            {profile.namaDudi}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {new Date().getFullYear()}
          </span>
        </div>
      </footer>
    </div>
  );
}
