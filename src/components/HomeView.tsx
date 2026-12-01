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
  Clock,
  FileText,
  GraduationCap,
  LogIn,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { PklStoreData } from '../types/pkl';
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

export function HomeView({ data, onOpenLogin }: HomeViewProps) {
  const { profile, materi, keuangan, kegiatan } = data;
  const rootRef = useRef<HTMLDivElement>(null);

  const totalTargetJam = materi.reduce((s, m) => s + m.targetJam, 0);
  const totalJamTerpenuhi = materi.reduce((s, m) => s + m.jamTerpenuhi, 0);
  const persenMateri =
    totalTargetJam > 0 ? Math.min(100, Math.round((totalJamTerpenuhi / totalTargetJam) * 100)) : 0;

  const materiSelesai = materi.filter((m) => m.status === 'Selesai').length;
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

  const materiMap = new Map(materi.map((m) => [m.id, m]));
  const recentKegiatan = [...kegiatan]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 4);

  const period = computePeriodProgress(profile.periodeMulai, profile.periodeSelesai);
  const sekolahLabel = profile.sekolah || 'Sekolah Kejuruan';
  const dudiLabel = profile.namaDudi || 'Instansi / Tempat PKL';

  // Lenis smooth scroll synced to GSAP ticker (skipped on reduced-motion)
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
    });

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
    };
  }, []);

  useGSAP(
    () => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) return;

      gsap.from('.web-hero-line', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.to('.web-hero-parallax', {
          y: -28,
          ease: 'none',
          scrollTrigger: {
            trigger: '.web-hero-band',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      });

      ScrollTrigger.batch('.web-reveal', {
        start: 'top 86%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
          );
        },
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="min-h-[100dvh] flex flex-col">
      {/* Full-Bleed Sticky Website Navbar */}
      <header className="sticky top-0 z-30 w-full border-b border-emerald-950/10 bg-[#F2FBF7]/85 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl">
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
              <p className="font-display text-base font-bold text-slate-900 leading-tight">
                Buku Saku PKL
              </p>
              <p className="text-[11px] font-medium text-emerald-900/75">{sekolahLabel}</p>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-700">
            <a href="#progres-siswa" className="hover:text-[#064E3B] transition-colors">
              Progres Siswa
            </a>
            <a href="#kompetensi" className="hover:text-[#064E3B] transition-colors">
              Kompetensi &amp; Jurnal
            </a>
            <a href="#panduan" className="hover:text-[#064E3B] transition-colors">
              Panduan
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#064E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Masuk Siswa</span>
          </button>
        </div>
      </header>

      {/* Band 1: Full-Bleed Editorial Hero */}
      <section className="web-hero-band mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-20 sm:pb-20">
        <div className="max-w-4xl space-y-6">
          <p className="web-hero-line inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#059669] uppercase">
            <GraduationCap className="h-4 w-4" />
            <span>{sekolahLabel} · Laporan &amp; Pemantauan PKL</span>
          </p>

          <h1 className="web-hero-line font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-[-0.03em] text-slate-900 leading-[1.05]">
            Dokumentasi Praktik Kerja Lapangan yang Terbuka &amp; Terukur.
          </h1>

          <p className="web-hero-line text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            Dirancang agar guru pembimbing dan pihak industri dapat memantau capaian materi,
            kehadiran, dan jurnal harian{' '}
            <strong className="text-slate-900">{profile.namaSiswa}</strong> di{' '}
            <strong className="text-[#064E3B]">{dudiLabel}</strong> secara langsung tanpa login.
          </p>

          <div className="web-hero-line flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk ke Workspace Siswa</span>
            </button>
            <a
              href="#progres-siswa"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-emerald-900/20 bg-white/80 px-6 py-3 text-sm font-semibold text-[#064E3B] hover:bg-white active:scale-[0.98] transition-all"
            >
              <span>Lihat Progres Siswa</span>
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Full-Width Architectural Stat Band (Zero Cards, Pure Typography + Hairlines) */}
        <div className="web-hero-parallax mt-12 sm:mt-16 border-y border-emerald-950/15 py-6 sm:py-8 grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8">
          <div>
            <p className="text-xs font-medium text-slate-600">Capaian Program Materi</p>
            <p className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#064E3B]">
              <AnimatedNumber value={persenMateri} formatter={(v) => `${Math.round(v)}%`} />
            </p>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {totalJamTerpenuhi} / {totalTargetJam} jam terpenuhi
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600">Jurnal Kegiatan</p>
            <p className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900">
              <AnimatedNumber value={kegiatan.length} formatter={(v) => `${Math.round(v)} Hari`} />
            </p>
            <p className="mt-0.5 text-xs text-[#059669] font-medium tabular-nums">
              {totalJamKegiatan} jam kerja tercatat
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600">Verifikasi Paraf DU/DI</p>
            <p className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900">
              <AnimatedNumber value={persenParaf} formatter={(v) => `${Math.round(v)}%`} />
            </p>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {kegiatanTerparaf} dari {kegiatan.length} jurnal sah
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600">Progres Waktu PKL</p>
            <p className="mt-1 font-display text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
              {period.totalDays > 0 ? `${period.percent}%` : `${materiSelesai}/${materi.length}`}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {period.totalDays > 0
                ? `Hari ke-${period.elapsedDays} dari ${period.totalDays}`
                : 'Modul selesai'}
            </p>
          </div>
        </div>
      </section>

      {/* Band 2: Full-Width White Editorial Surface for Teacher Inspection */}
      <section
        id="progres-siswa"
        className="w-full border-y border-emerald-950/10 bg-white/95 py-12 sm:py-16 scroll-mt-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Student & Industry Editorial Summary Strip */}
          <div className="web-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#059669]">Profil Peserta PKL</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {profile.namaSiswa}
                {profile.nisn ? (
                  <span className="ml-2 text-base font-normal text-slate-500 tabular-nums">
                    ({profile.nisn})
                  </span>
                ) : null}
              </h2>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-4 w-4 text-[#059669]" />
                  {profile.kelasJurusan || 'Program Keahlian'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-[#059669]" />
                  {dudiLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="h-4 w-4 text-[#059669]" />
                  {formatTanggalIndo(profile.periodeMulai)} –{' '}
                  {formatTanggalIndo(profile.periodeSelesai)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs text-slate-600 shrink-0">
              {profile.pembimbingSekolah && (
                <div>
                  <span className="text-slate-400 block">Pembimbing Sekolah</span>
                  <span className="font-semibold text-slate-900">{profile.pembimbingSekolah}</span>
                </div>
              )}
              {profile.pembimbingDudi && (
                <div>
                  <span className="text-slate-400 block">Pembimbing DU/DI</span>
                  <span className="font-semibold text-slate-900">{profile.pembimbingDudi}</span>
                </div>
              )}
            </div>
          </div>

          {/* 2-Column Ruled Editorial Content (No Nested Cards) */}
          <div id="kompetensi" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 scroll-mt-20">
            {/* Left 7 Cols: Program Materi Progress List */}
            <div className="web-reveal lg:col-span-7 space-y-5">
              <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Capaian Program Materi
                </h3>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {materiSelesai} dari {materi.length} selesai
                </span>
              </div>

              {materi.length === 0 ? (
                <p className="py-6 text-sm text-slate-500">
                  Belum ada modul materi yang ditambahkan oleh siswa.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {materi.map((m, idx) => {
                    const pct =
                      m.targetJam > 0
                        ? Math.min(100, Math.round((m.jamTerpenuhi / m.targetJam) * 100))
                        : 0;
                    return (
                      <div key={m.id} className="py-5 first:pt-1 space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
                          <div>
                            <span className="text-xs font-bold text-[#059669] mr-2">
                              {m.kode}
                            </span>
                            <span className="text-sm sm:text-base font-bold text-slate-900">
                              {m.judul}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-slate-700 tabular-nums shrink-0">
                            {m.jamTerpenuhi}/{m.targetJam} jam ({pct}%)
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {m.kompetensiDasar}
                        </p>
                        <AnimatedProgressBar
                          percent={pct}
                          delay={0.04 * idx}
                          trackClassName="bg-emerald-100"
                          barClassName={m.status === 'Selesai' ? 'bg-[#064E3B]' : 'bg-[#10B981]'}
                        />
                        {m.kendalaSolusi && (
                          <p className="text-xs text-slate-500 pt-0.5">
                            <strong className="text-slate-700">Evaluasi:</strong> {m.kendalaSolusi}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 5 Cols: Timeline Jurnal & Rekap Kas */}
            <div className="web-reveal lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    Aktivitas Jurnal Terkini
                  </h3>
                  <span className="text-xs font-semibold text-[#059669] tabular-nums">
                    {kegiatanTerparaf} diparaf
                  </span>
                </div>

                {recentKegiatan.length === 0 ? (
                  <p className="py-4 text-sm text-slate-500">
                    Belum ada catatan aktivitas harian.
                  </p>
                ) : (
                  <ol className="relative border-l border-emerald-200 ml-2 space-y-6 pl-5">
                    {recentKegiatan.map((item) => {
                      const mat = materiMap.get(item.materiId);
                      const durasi = hitungDurasiJam(item.jamMasuk, item.jamPulang);
                      return (
                        <li key={item.id} className="relative space-y-1">
                          <span
                            className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                              item.parafDudi ? 'bg-[#059669]' : 'bg-amber-500'
                            }`}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-slate-900">
                              {formatHariTanggalIndo(item.tanggal)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                              <Clock className="h-3 w-3" />
                              {item.jamMasuk}–{item.jamPulang} ({durasi}j)
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            {item.uraian}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            {mat && (
                              <span className="font-semibold text-[#064E3B]">{mat.kode}</span>
                            )}
                            <span>·</span>
                            <span className={item.parafDudi ? 'text-[#059669] font-semibold' : ''}>
                              {item.parafDudi ? 'Diparaf DU/DI' : 'Menunggu Paraf'}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>

              {/* Minimal Ledger Summary */}
              <div className="border-t border-slate-200 pt-6 space-y-2">
                <p className="text-xs font-semibold text-slate-500">Rekapitulasi Kas PKL</p>
                <p
                  className={`font-display text-2xl font-bold tabular-nums ${
                    saldoKas >= 0 ? 'text-slate-900' : 'text-[#B91C1C]'
                  }`}
                >
                  {formatRupiah(saldoKas)}
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  Pemasukan {formatRupiah(totalPemasukan)} · Pengeluaran{' '}
                  {formatRupiah(totalPengeluaran)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Usage Guide & Value Pillars */}
      <section id="panduan" className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12 scroll-mt-16">
        <div className="web-reveal">
          <UsageGuideSection />
        </div>

        <div className="web-reveal grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-emerald-950/10 pt-10">
          <div className="space-y-2">
            <CheckCircle2 className="h-5 w-5 text-[#059669]" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Terbuka untuk Pembimbing
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Guru sekolah dan pembimbing lapangan dapat memantau perkembangan jam praktik tanpa
              harus membuat akun.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="h-5 w-5 text-[#064E3B]" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              1 Akun = 1 Ruang Data
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Setiap siswa mengelola jurnal, materi, dan keuangan di ruang Firestore pribadinya
              masing-masing secara aman.
            </p>
          </div>
          <div className="space-y-2">
            <FileText className="h-5 w-5 text-slate-800" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Siap Cetak Format A4
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Rekapitulasi laporan otomatis tersusun menjadi dokumen A4 resmi lengkap dengan kolom
              pengesahan.
            </p>
          </div>
        </div>
      </section>

      {/* Band 4: Full-Bleed Emerald CTA Band */}
      <section className="w-full bg-[#064E3B] text-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Siap mencatat kegiatan PKL hari ini?
            </h2>
            <p className="text-sm text-emerald-100/90">
              Masuk dengan akun Google atau email untuk mengelola program materi, jurnal harian,
              kas PKL, dan mencetak laporan A4 Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#064E3B] hover:bg-emerald-50 active:scale-[0.98] transition-all"
          >
            <span>Masuk Siswa</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Website Footer */}
      <footer className="w-full border-t border-emerald-950/10 bg-[#F2FBF7] py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5 text-[#064E3B]" />
            <span>Buku Saku PKL Digital · {sekolahLabel}</span>
          </div>
          <span>
            {dudiLabel} · {new Date().getFullYear()}
          </span>
        </div>
      </footer>
    </div>
  );
}
