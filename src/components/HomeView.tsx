import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  ShieldCheck,
  UserRound,
  Wallet,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { PklStoreData, TabId } from '../types/pkl';
import {
  formatHariTanggalIndo,
  formatRupiah,
  formatTanggalIndo,
  hitungDurasiJam,
} from '../utils/format';
import { AnimatedNumber, AnimatedProgressBar } from './MotionPrimitives';
import { UsageGuideSection } from './UsageGuideSection';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HomeViewProps {
  data: PklStoreData;
  isAuthenticated: boolean;
  onNavigate: (tab: TabId) => void;
  onOpenLogin: () => void;
}

function computePeriodProgress(startStr: string, endStr: string) {
  const start = new Date(startStr).getTime();
  const end = new Date(endStr).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return { totalDays: 0, elapsedDays: 0, percent: 0 };
  }
  const dayMs = 86_400_000;
  const totalDays = Math.max(1, Math.round((end - start) / dayMs));
  const now = Date.now();
  const elapsedDays = Math.max(0, Math.min(totalDays, Math.round((now - start) / dayMs)));
  const percent = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
  return { totalDays, elapsedDays, percent };
}

export function HomeView({ data, isAuthenticated, onNavigate, onOpenLogin }: HomeViewProps) {
  const { profile, materi, keuangan, kegiatan } = data;
  const containerRef = useRef<HTMLDivElement>(null);

  const totalTargetJam = materi.reduce((s, m) => s + m.targetJam, 0);
  const totalJamTerpenuhi = materi.reduce((s, m) => s + m.jamTerpenuhi, 0);
  const persenMateri =
    totalTargetJam > 0 ? Math.min(100, Math.round((totalJamTerpenuhi / totalTargetJam) * 100)) : 0;

  const materiSelesai = materi.filter((m) => m.status === 'Selesai').length;
  const materiBerjalan = materi.filter((m) => m.status === 'Berjalan').length;
  const materiBelum = materi.filter((m) => m.status === 'Belum Mulai').length;

  const totalJamKegiatan = kegiatan.reduce(
    (s, k) => s + hitungDurasiJam(k.jamMasuk, k.jamPulang),
    0,
  );
  const kegiatanTerparaf = kegiatan.filter((k) => k.parafDudi).length;
  const persenParaf =
    kegiatan.length > 0 ? Math.round((kegiatanTerparaf / kegiatan.length) * 100) : 0;

  const totalPemasukan = keuangan
    .filter((k) => k.tipe === 'pemasukan')
    .reduce((s, k) => s + k.nominal, 0);
  const totalPengeluaran = keuangan
    .filter((k) => k.tipe === 'pengeluaran')
    .reduce((s, k) => s + k.nominal, 0);
  const saldoKas = totalPemasukan - totalPengeluaran;

  const expenseCategories = (() => {
    const map = new Map<string, number>();
    keuangan
      .filter((k) => k.tipe === 'pengeluaran')
      .forEach((k) => map.set(k.kategori, (map.get(k.kategori) ?? 0) + k.nominal));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  })();

  const materiMap = new Map(materi.map((m) => [m.id, m]));
  const recentKegiatan = [...kegiatan]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 4);

  const period = computePeriodProgress(profile.periodeMulai, profile.periodeSelesai);
  const sekolahLabel = profile.sekolah || 'Sekolah Kejuruan';
  const dudiLabel = profile.namaDudi || 'Instansi / Tempat PKL belum diatur';

  // Lenis smooth scroll synced to GSAP ticker (battery-safe: skipped on reduced-motion)
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
    });

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
    };
  }, []);

  // Scoped GSAP animations: hero entrance, dossier parallax, and ScrollTrigger.batch reveals
  useGSAP(
    () => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) return;

      // 1. Hero masked line entrance (GPU transform + opacity only)
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // 2. Hero dossier card parallax depth on scroll
      gsap.to('.hero-parallax-front', {
        y: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      gsap.to('.hero-parallax-back', {
        y: 24,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      // 3. Batch scroll reveals for sections & cards (runs once for battery efficiency)
      ScrollTrigger.batch('.scroll-reveal-card', {
        start: 'top 86%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.07,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        },
      });
    },
    { scope: containerRef },
  );

  // SVG gauge geometry for Hero Dossier
  const gaugeRadius = 42;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCirc - (persenMateri / 100) * gaugeCirc;

  return (
    <div ref={containerRef} className="space-y-10 sm:space-y-14 pb-10">
      {/* Public Top Bar (when visitor/teacher is not signed in) */}
      {!isAuthenticated && (
        <header className="sticky top-0 z-30 -mx-3.5 sm:-mx-6 lg:-mx-8 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md px-3.5 sm:px-6 lg:px-8 pt-safe">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg">
                <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
                  <rect width="64" height="64" rx="14" fill="#064E3B" />
                  <rect x="11" y="11" width="42" height="42" rx="4" fill="#F8FAFC" />
                  <path
                    d="M11 15C11 12.7909 12.7909 11 15 11H19V53H15C12.7909 53 11 51.2091 11 49V15Z"
                    fill="#059669"
                  />
                  <rect x="24" y="22" width="22" height="4" rx="2" fill="#064E3B" />
                  <rect x="24" y="31" width="22" height="3.5" rx="1.75" fill="#94A3B8" />
                  <rect x="24" y="39" width="15" height="3.5" rx="1.75" fill="#94A3B8" />
                  <path d="M41 11H48V23L44.5 19.5L41 23V11Z" fill="#10B981" />
                </svg>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-slate-900 leading-tight">
                  Buku Saku PKL
                </p>
                <p className="text-[11px] text-slate-500">{sekolahLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="#progres-siswa"
                className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                Progres Siswa
              </a>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Masuk Siswa</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Editorial Split Hero with Parallax Visual Dossier */}
      <section className="hero-section relative overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white px-5 py-8 sm:px-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Editorial Copy & CTAs */}
          <div className="lg:col-span-7 space-y-5">
            <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#064E3B]">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>{sekolahLabel} · Portal PKL Digital</span>
            </div>

            <h1 className="hero-reveal font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-slate-900 leading-[1.08]">
              Pantau Progres &amp; Jurnal PKL Secara Terstruktur
            </h1>

            <p className="hero-reveal text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Dokumentasi resmi capaian kompetensi keahlian, jurnal kegiatan harian, dan rekapitulasi
              kas siswa. Terbuka untuk dipantau guru pembimbing, terisolasi aman per akun siswa.
            </p>

            <div className="hero-reveal flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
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
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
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

          {/* Right: 2-Layer Parallax Visual PKL Dossier */}
          <div className="lg:col-span-5 relative py-2">
            {/* Back parallax layer */}
            <div
              aria-hidden="true"
              className="hero-parallax-back hidden sm:block absolute -right-2 top-6 left-6 bottom-0 rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9]"
            />

            {/* Front parallax layer */}
            <div className="hero-reveal hero-parallax-front relative rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                  <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#064E3B"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={gaugeCirc}
                      strokeDashoffset={gaugeOffset}
                      className="transition-[stroke-dashoffset] duration-700 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <AnimatedNumber
                      value={persenMateri}
                      formatter={(v) => `${Math.round(v)}%`}
                      className="font-display text-xl font-bold text-slate-900"
                    />
                    <span className="text-[10px] font-semibold text-slate-500">Materi</span>
                  </div>
                </div>

                <div className="min-w-0 space-y-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#047857]">
                    <CheckCircle2 className="h-3 w-3" />
                    {kegiatanTerparaf}/{kegiatan.length} Jurnal Diparaf
                  </span>
                  <p className="font-display text-lg font-bold text-slate-900 truncate">
                    {profile.namaSiswa}
                  </p>
                  <p className="text-xs text-slate-600 truncate">{dudiLabel}</p>
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] pt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-slate-500">Jam Praktik</p>
                  <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                    {totalJamTerpenuhi} / {totalTargetJam} jam
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Hari Pelaksanaan</p>
                  <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                    {period.totalDays > 0
                      ? `Hari ${period.elapsedDays} / ${period.totalDays}`
                      : `${kegiatan.length} hari tercatat`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Teacher-Facing Live Student Progress Showcase */}
      <section id="progres-siswa" className="space-y-5 scroll-mt-20">
        <div className="scroll-reveal-card flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Laporan Progres Siswa
            </h2>
            <p className="text-sm text-slate-600">
              Data diperbarui langsung dari isian peserta PKL untuk memudahkan evaluasi pembimbing.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Periode {formatTanggalIndo(profile.periodeMulai)} –{' '}
            {formatTanggalIndo(profile.periodeSelesai)}
          </span>
        </div>

        {/* Student Identity + Timeline + 4 Core Progress Metrics */}
        <div className="scroll-reveal-card rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <UserRound className="h-4 w-4 text-[#064E3B]" />
                    {profile.namaSiswa}
                  </span>
                  {profile.nisn && (
                    <span className="text-xs text-slate-500 tabular-nums">NISN {profile.nisn}</span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  {profile.kelasJurusan || 'Program Keahlian belum diatur'} ·{' '}
                  <span className="font-medium text-slate-800">{dudiLabel}</span>
                </p>
                {profile.alamatDudi && (
                  <p className="text-[11px] text-slate-500">{profile.alamatDudi}</p>
                )}
              </div>
              <div className="text-xs text-slate-600 space-y-0.5 sm:text-right">
                {profile.pembimbingSekolah && (
                  <p>
                    Pembimbing Sekolah:{' '}
                    <span className="font-semibold text-slate-800">
                      {profile.pembimbingSekolah}
                    </span>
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

            {period.totalDays > 0 && (
              <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                  <span>Progres Waktu Pelaksanaan PKL</span>
                  <span className="font-semibold text-slate-900">
                    Hari ke-{period.elapsedDays} dari {period.totalDays} hari ({period.percent}%)
                  </span>
                </div>
                <AnimatedProgressBar
                  percent={period.percent}
                  barClassName="bg-slate-800"
                  trackClassName="bg-[#E2E8F0]"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
            <div className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Capaian Jam Materi</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                <AnimatedNumber value={persenMateri} formatter={(v) => `${Math.round(v)}%`} />
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                {totalJamTerpenuhi} / {totalTargetJam} jam terpenuhi
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Status Modul</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                <AnimatedNumber
                  value={materiSelesai}
                  formatter={(v) => `${Math.round(v)} / ${materi.length}`}
                />
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                {materiBerjalan} berjalan · {materiBelum} belum mulai
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Kehadiran &amp; Paraf</p>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                <AnimatedNumber value={kegiatan.length} formatter={(v) => `${Math.round(v)} Hari`} />
              </p>
              <p className="text-xs text-[#047857] font-medium inline-flex items-center gap-1 tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {totalJamKegiatan}j · {kegiatanTerparaf} diparaf ({persenParaf}%)
              </p>
            </div>

            <div className="p-5 space-y-1">
              <p className="text-xs font-medium text-slate-500">Rekap Kas PKL</p>
              <p
                className={`font-display text-xl sm:text-2xl font-bold tabular-nums ${
                  saldoKas >= 0 ? 'text-slate-900' : 'text-[#B91C1C]'
                }`}
              >
                <AnimatedNumber value={saldoKas} formatter={(v) => formatRupiah(Math.round(v))} />
              </p>
              <p className="text-[11px] text-slate-600 tabular-nums">
                Masuk {formatRupiah(totalPemasukan)} · Keluar {formatRupiah(totalPengeluaran)}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Competency Breakdown */}
        <div className="scroll-reveal-card rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Detail Program Materi &amp; Evaluasi Kendala
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">{materi.length} Modul</span>
          </div>
          {materi.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-500">
              Belum ada modul materi yang ditambahkan oleh siswa.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {materi.map((m, idx) => {
                const pct =
                  m.targetJam > 0
                    ? Math.min(100, Math.round((m.jamTerpenuhi / m.targetJam) * 100))
                    : 0;
                return (
                  <div key={m.id} className="px-5 py-4 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            {m.kode}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{m.judul}</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {m.kompetensiDasar}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-slate-700 tabular-nums">
                          {m.jamTerpenuhi}/{m.targetJam}j
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                            m.status === 'Selesai'
                              ? 'bg-emerald-50 text-[#047857]'
                              : m.status === 'Berjalan'
                                ? 'bg-emerald-50 text-[#064E3B]'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {m.status} ({pct}%)
                        </span>
                      </div>
                    </div>
                    <AnimatedProgressBar
                      percent={pct}
                      delay={0.04 * idx}
                      barClassName={m.status === 'Selesai' ? 'bg-[#047857]' : 'bg-[#064E3B]'}
                    />
                    {(m.catatan || m.kendalaSolusi) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px] text-slate-600">
                        {m.catatan && (
                          <p>
                            <strong className="text-slate-800">Catatan:</strong> {m.catatan}
                          </p>
                        )}
                        {m.kendalaSolusi && (
                          <p>
                            <strong className="text-slate-800">Kendala &amp; Solusi:</strong>{' '}
                            {m.kendalaSolusi}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detailed Recent Journal + Expense Categories Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="scroll-reveal-card lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Aktivitas Jurnal Terkini
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {recentKegiatan.length} Terbaru
              </span>
            </div>
            <div className="divide-y divide-[#E2E8F0] flex-1">
              {recentKegiatan.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-slate-500">
                  Belum ada catatan aktivitas yang ditambahkan.
                </div>
              ) : (
                recentKegiatan.map((item) => {
                  const mat = materiMap.get(item.materiId);
                  const durasi = hitungDurasiJam(item.jamMasuk, item.jamPulang);
                  return (
                    <div key={item.id} className="px-5 py-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-900">
                            {formatHariTanggalIndo(item.tanggal)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded bg-[#F1F5F9] px-2 py-0.5 text-[11px] text-slate-700 tabular-nums">
                            <Clock className="h-3 w-3 text-slate-500" />
                            {item.jamMasuk}–{item.jamPulang} ({durasi}j)
                          </span>
                          {mat && (
                            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#064E3B]">
                              {mat.kode}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[11px] font-semibold ${
                            item.parafDudi ? 'text-[#047857]' : 'text-amber-700'
                          }`}
                        >
                          {item.parafDudi ? 'Diparaf DU/DI' : 'Menunggu Paraf'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                        {item.uraian}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        <strong className="text-slate-700">Output:</strong> {item.hasilOutput}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="scroll-reveal-card lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Proporsi Biaya Selama PKL
              </h3>
              <Wallet className="h-4 w-4 text-slate-500" />
            </div>
            <div className="p-5 flex-1 space-y-4">
              {expenseCategories.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Belum ada catatan pengeluaran keuangan.
                </div>
              ) : (
                expenseCategories.map(([kat, total], idx) => {
                  const pct =
                    totalPengeluaran > 0 ? Math.round((total / totalPengeluaran) * 100) : 0;
                  return (
                    <div key={kat} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{kat}</span>
                        <span className="text-slate-600 tabular-nums">
                          {formatRupiah(total)} ({pct}%)
                        </span>
                      </div>
                      <AnimatedProgressBar
                        percent={pct}
                        delay={0.05 * idx}
                        barClassName="bg-slate-800"
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Usage Guide Module */}
      <div className="scroll-reveal-card">
        <UsageGuideSection />
      </div>

      {/* Promotional Value Proposition Section */}
      <section className="scroll-reveal-card space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Dirancang untuk Siswa, Pembimbing &amp; Industri
        </h2>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]">
          <div className="p-5 sm:p-6 space-y-2">
            <GraduationCap className="h-5 w-5 text-[#064E3B]" />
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
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-[#E2E8F0] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5 text-[#064E3B]" />
          <span>Buku Saku PKL Digital · {sekolahLabel}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5" />
            {dudiLabel}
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
