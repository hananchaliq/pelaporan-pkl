import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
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
  Printer,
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

function MiniRadialGauge({
  percent,
  color,
  label,
  sublabel,
}: {
  percent: number;
  color: string;
  label: string;
  sublabel: string;
}) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, percent)) / 100) * c;
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-[0_6px_20px_-8px_rgba(6,78,59,0.08)] flex items-center gap-3.5">
      <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r={r} fill="none" stroke="#ECFDF5" strokeWidth="5.5" />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <span className="absolute font-display text-xs font-bold text-slate-900 tabular-nums">
          {percent}%
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-900 truncate">{label}</p>
        <p className="text-[11px] text-slate-500 truncate">{sublabel}</p>
      </div>
    </div>
  );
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
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  })();

  const materiMap = new Map(materi.map((m) => [m.id, m]));
  const recentKegiatan = [...kegiatan]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 3);

  const period = computePeriodProgress(profile.periodeMulai, profile.periodeSelesai);
  const sekolahLabel = profile.sekolah || 'Sekolah Kejuruan';
  const dudiLabel = profile.namaDudi || 'Instansi / Tempat PKL belum diatur';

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

  useGSAP(
    () => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) return;

      gsap.from('.bento-hero', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      ScrollTrigger.batch('.bento-card', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        },
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.to('.bento-col-offset', {
          y: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: '.bento-grid',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="py-3 sm:py-7 pb-10">
      {/* Elevated Pinterest-style Bento Showcase Frame */}
      <div className="rounded-[24px] sm:rounded-[30px] border border-emerald-200/80 bg-white/90 backdrop-blur-md shadow-[0_24px_64px_-20px_rgba(6,78,59,0.14)] overflow-hidden">
        {/* Top Bar inside Frame */}
        {!isAuthenticated && (
          <header className="flex h-16 items-center justify-between border-b border-emerald-100 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl shadow-xs">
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
                  <path d="M41 11H48V23L44.5 19.5L41 23V11Z" fill="#34D399" />
                </svg>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-slate-900 leading-tight">
                  Buku Saku PKL
                </p>
                <p className="text-[11px] font-medium text-emerald-800">{sekolahLabel}</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
              <a href="#progres-bento" className="hover:text-[#064E3B] transition-colors">
                Progres Siswa
              </a>
              <a href="#panduan-pkl" className="hover:text-[#064E3B] transition-colors">
                Panduan Penggunaan
              </a>
            </nav>

            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk Siswa</span>
            </button>
          </header>
        )}

        <div className="p-4 sm:p-8 space-y-8 sm:space-y-10">
          {/* Row 1: Asymmetric Bento Hero + 3 Floating Highlight Cards */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="bento-hero inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-[#064E3B]">
                <GraduationCap className="h-3.5 w-3.5 text-[#059669]" />
                <span>{sekolahLabel} · Pemantauan PKL</span>
              </div>

              <h1 className="bento-hero font-display text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-slate-900 leading-[1.08]">
                Halo, Pembimbing! Ini Progres PKL Terkini
              </h1>

              <p className="bento-hero text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-lg">
                Pantau capaian kompetensi, jurnal kegiatan harian, dan rekapitulasi kas{' '}
                <strong className="text-slate-900">{profile.namaSiswa}</strong> di{' '}
                <strong className="text-[#064E3B]">{dudiLabel}</strong> tanpa perlu login.
              </p>

              <div className="bento-hero flex flex-col sm:flex-row gap-2.5 pt-1">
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
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-5 py-2.5 text-sm font-semibold text-[#064E3B] hover:bg-emerald-100 active:scale-[0.98] transition-all"
                    >
                      <ClipboardList className="h-4 w-4" />
                      <span>Catat Jurnal</span>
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
                      <span>Masuk sebagai Siswa</span>
                    </button>
                    <a
                      href="#progres-bento"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-5 py-2.5 text-sm font-semibold text-[#064E3B] hover:bg-emerald-100 active:scale-[0.98] transition-all"
                    >
                      <span>Lihat Rincian Progres</span>
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* 3 Elevated Feature/Metric Cards (matching reference top-right trio) */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bento-hero rounded-2xl border border-emerald-100 bg-[#F2FBF7] p-4 space-y-2.5 shadow-[0_10px_28px_-12px_rgba(6,78,59,0.12)]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#064E3B] text-white">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">
                    <AnimatedNumber value={persenMateri} formatter={(v) => `${Math.round(v)}%`} />
                  </p>
                  <p className="text-xs font-semibold text-slate-800">Capaian Materi</p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {totalJamTerpenuhi}/{totalTargetJam} jam praktik
                  </p>
                </div>
              </div>

              <div className="bento-hero rounded-2xl border border-emerald-100 bg-white p-4 space-y-2.5 shadow-[0_10px_28px_-12px_rgba(6,78,59,0.12)]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-[#064E3B]">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">
                    <AnimatedNumber
                      value={kegiatan.length}
                      formatter={(v) => `${Math.round(v)} Hari`}
                    />
                  </p>
                  <p className="text-xs font-semibold text-slate-800">Jurnal Harian</p>
                  <p className="text-[11px] text-[#059669] font-medium tabular-nums">
                    {kegiatanTerparaf} diparaf DU/DI
                  </p>
                </div>
              </div>

              <div className="bento-hero rounded-2xl border border-emerald-100 bg-white p-4 space-y-2.5 shadow-[0_10px_28px_-12px_rgba(6,78,59,0.12)]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-[#064E3B]">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-900">
                    {period.totalDays > 0 ? `${period.percent}%` : `${materi.length}`}
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    {period.totalDays > 0 ? 'Durasi PKL' : 'Modul Aktif'}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {period.totalDays > 0
                      ? `Hari ${period.elapsedDays}/${period.totalDays}`
                      : `${materiSelesai} selesai`}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Row 2: 3-Column Bento Workspace Grid */}
          <section
            id="progres-bento"
            className="bento-grid grid grid-cols-1 lg:grid-cols-12 gap-5 scroll-mt-20 items-start"
          >
            {/* Column 1 (4 cols): Program Materi Keahlian */}
            <div className="bento-card lg:col-span-4 rounded-2xl border border-emerald-100 bg-[#F8FDFB] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Program Materi
                </h2>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#064E3B] tabular-nums">
                  {materiSelesai}/{materi.length} Selesai
                </span>
              </div>

              {materi.length === 0 ? (
                <div className="rounded-xl border border-dashed border-emerald-200 bg-white p-6 text-center text-xs text-slate-500">
                  Belum ada modul materi yang diisi.
                </div>
              ) : (
                <div className="space-y-3">
                  {materi.map((m, idx) => {
                    const pct =
                      m.targetJam > 0
                        ? Math.min(100, Math.round((m.jamTerpenuhi / m.targetJam) * 100))
                        : 0;
                    return (
                      <div
                        key={m.id}
                        className="rounded-xl border border-emerald-100 bg-white p-3.5 space-y-2 shadow-[0_4px_14px_-8px_rgba(6,78,59,0.08)]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold tracking-wide text-[#059669]">
                              {m.kode}
                            </span>
                            <p className="text-xs font-bold text-slate-900 leading-snug">
                              {m.judul}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] font-semibold text-slate-600 tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <AnimatedProgressBar
                          percent={pct}
                          delay={0.04 * idx}
                          trackClassName="bg-emerald-50"
                          barClassName={m.status === 'Selesai' ? 'bg-[#064E3B]' : 'bg-[#10B981]'}
                        />
                        <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                          <span>
                            {m.jamTerpenuhi}/{m.targetJam} jam
                          </span>
                          <span>{m.status}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Column 2 (4 cols, subtle parallax offset on desktop): Jurnal Harian + Highlight CTA Card */}
            <div className="bento-col-offset lg:col-span-4 space-y-5">
              <div className="bento-card rounded-2xl border border-emerald-100 bg-white p-5 space-y-4 shadow-[0_10px_30px_-14px_rgba(6,78,59,0.1)]">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Jurnal Terkini
                  </h2>
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    {totalJamKegiatan} jam kerja
                  </span>
                </div>

                {recentKegiatan.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-emerald-200 bg-[#F8FDFB] p-6 text-center text-xs text-slate-500">
                    Belum ada catatan kegiatan harian.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentKegiatan.map((item) => {
                      const mat = materiMap.get(item.materiId);
                      const durasi = hitungDurasiJam(item.jamMasuk, item.jamPulang);
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl border border-slate-100 bg-[#F8FDFB] p-3.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold text-slate-800">
                              {formatHariTanggalIndo(item.tanggal)}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 font-semibold ${
                                item.parafDudi
                                  ? 'bg-emerald-100 text-[#064E3B]'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.parafDudi ? 'Diparaf' : 'Menunggu'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                            {item.uraian}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {item.jamMasuk}–{item.jamPulang} ({durasi}j)
                            </span>
                            {mat && (
                              <span className="font-semibold text-[#059669]">· {mat.kode}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Solid Forest Emerald Feature CTA Card (inspired by reference solid accent card) */}
              <div className="bento-card rounded-2xl bg-[#064E3B] p-6 text-white space-y-4 shadow-[0_16px_36px_-12px_rgba(6,78,59,0.45)]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <Printer className="h-5 w-5 text-emerald-300" />
                  </span>
                  <span className="rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    1 Akun = 1 Data
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold">
                    {isAuthenticated ? 'Siap Cetak Laporan A4' : 'Kelola Jurnal & Laporan'}
                  </h3>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">
                    {isAuthenticated
                      ? 'Seluruh catatan materi, kas, dan jurnal Anda otomatis tersusun dalam format A4 siap cetak.'
                      : 'Masuk dengan akun Google atau email untuk mengisi jurnal harian dan mencetak laporan A4.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => (isAuthenticated ? onNavigate('laporan') : onOpenLogin())}
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#064E3B] hover:bg-emerald-50 active:scale-[0.98] transition-all"
                >
                  <span>{isAuthenticated ? 'Buka Pratinjau A4' : 'Masuk Sekarang'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Column 3 (4 cols): Identity, 2 Radial Gauges, & Kas Summary */}
            <div className="bento-card lg:col-span-4 space-y-4">
              {/* Student & Supervisors Identity Card */}
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 space-y-3 shadow-[0_10px_30px_-14px_rgba(6,78,59,0.1)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[11px] font-semibold text-[#059669]">Peserta PKL</p>
                    <h2 className="font-display text-lg font-bold text-slate-900 truncate">
                      {profile.namaSiswa}
                    </h2>
                    <p className="text-xs text-slate-600 truncate">
                      {profile.kelasJurusan || 'Program Keahlian'}
                    </p>
                  </div>
                  {profile.nisn && (
                    <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-[#064E3B] tabular-nums">
                      {profile.nisn}
                    </span>
                  )}
                </div>

                <div className="border-t border-emerald-100 pt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                    <span className="font-semibold text-slate-800 truncate">{dudiLabel}</span>
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                    <span>
                      {formatTanggalIndo(profile.periodeMulai)} –{' '}
                      {formatTanggalIndo(profile.periodeSelesai)}
                    </span>
                  </p>
                  {profile.pembimbingSekolah && (
                    <p className="flex items-center gap-2">
                      <UserRound className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                      <span className="truncate">Guru: {profile.pembimbingSekolah}</span>
                    </p>
                  )}
                  {profile.pembimbingDudi && (
                    <p className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                      <span className="truncate">DU/DI: {profile.pembimbingDudi}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 2 Side-by-Side Radial Gauges (matching reference 90% & 65% gauges) */}
              <div className="grid grid-cols-2 gap-3">
                <MiniRadialGauge
                  percent={persenMateri}
                  color="#059669"
                  label="Materi"
                  sublabel={`${materiBerjalan + materiSelesai} aktif`}
                />
                <MiniRadialGauge
                  percent={persenParaf}
                  color="#064E3B"
                  label="Paraf"
                  sublabel={`${kegiatanTerparaf}/${kegiatan.length} sah`}
                />
              </div>

              {/* Compact Kas PKL Card */}
              <div className="rounded-2xl border border-emerald-100 bg-[#F8FDFB] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 inline-flex items-center gap-1.5">
                    <Wallet className="h-4 w-4 text-[#059669]" />
                    Rekap Kas PKL
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    Masuk {formatRupiah(totalPemasukan)}
                  </span>
                </div>
                <p
                  className={`font-display text-2xl font-bold tabular-nums ${
                    saldoKas >= 0 ? 'text-slate-900' : 'text-[#B91C1C]'
                  }`}
                >
                  {formatRupiah(saldoKas)}
                </p>
                {expenseCategories.length > 0 && (
                  <div className="border-t border-emerald-100 pt-2.5 space-y-2">
                    {expenseCategories.map(([kat, total]) => {
                      const pct =
                        totalPengeluaran > 0 ? Math.round((total / totalPengeluaran) * 100) : 0;
                      return (
                        <div key={kat} className="space-y-1">
                          <div className="flex justify-between text-[11px] text-slate-600 tabular-nums">
                            <span className="truncate">{kat}</span>
                            <span className="font-semibold text-slate-800">
                              {formatRupiah(total)}
                            </span>
                          </div>
                          <AnimatedProgressBar
                            percent={pct}
                            trackClassName="bg-emerald-100"
                            barClassName="bg-[#059669]"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Row 3: Usage Guide Module */}
          <div id="panduan-pkl" className="bento-card scroll-mt-20">
            <UsageGuideSection />
          </div>

          {/* Footer inside Frame */}
          <footer className="border-t border-emerald-100 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-[#059669]" />
              <span>
                Buku Saku PKL Digital · {sekolahLabel}
              </span>
            </div>
            <span>
              {dudiLabel} · {new Date().getFullYear()}
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
