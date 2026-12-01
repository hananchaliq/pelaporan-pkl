import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { PklStoreData, TabId } from '../types/pkl';
import { formatRupiah, formatTanggalIndo } from '../utils/format';
import { AnimatedNumber, EASE_OUT_EXPO, SpotlightCard } from './MotionPrimitives';

interface HomeViewProps {
  data: PklStoreData;
  onNavigate: (tab: TabId) => void;
  onOpenProfileModal: () => void;
}

export function HomeView({ data, onNavigate, onOpenProfileModal }: HomeViewProps) {
  const { profile, materi, keuangan, kegiatan } = data;

  const totalTargetJam = materi.reduce((s, m) => s + m.targetJam, 0);
  const totalJamTerpenuhi = materi.reduce((s, m) => s + m.jamTerpenuhi, 0);
  const persenMateri =
    totalTargetJam > 0 ? Math.min(100, Math.round((totalJamTerpenuhi / totalTargetJam) * 100)) : 0;

  const totalPemasukan = keuangan
    .filter((k) => k.tipe === 'pemasukan')
    .reduce((s, k) => s + k.nominal, 0);
  const totalPengeluaran = keuangan
    .filter((k) => k.tipe === 'pengeluaran')
    .reduce((s, k) => s + k.nominal, 0);
  const saldoKas = totalPemasukan - totalPengeluaran;
  const kegiatanTerparaf = kegiatan.filter((k) => k.parafDudi).length;

  const pillars: {
    id: TabId;
    title: string;
    desc: string;
    stat: string;
    icon: typeof BookOpen;
  }[] = [
    {
      id: 'materi',
      title: 'Program Materi',
      desc: 'Kelola kompetensi keahlian, target jam praktik, serta catatan kendala & solusi.',
      stat: `${materi.length} Modul Kompetensi`,
      icon: BookOpen,
    },
    {
      id: 'keuangan',
      title: 'Keuangan PKL',
      desc: 'Catat pemasukan uang saku/insentif dan pengeluaran harian dengan saldo berjalan.',
      stat: `Saldo ${formatRupiah(saldoKas)}`,
      icon: Wallet,
    },
    {
      id: 'kegiatan',
      title: 'Kegiatan Harian',
      desc: 'Jurnal aktivitas harian lengkap dengan jam kerja, output, dan status paraf DUDI.',
      stat: `${kegiatan.length} Hari Tercatat`,
      icon: ClipboardList,
    },
    {
      id: 'laporan',
      title: 'Cetak Laporan',
      desc: 'Pratinjau dokumen laporan formal A4 siap cetak atau simpan ke PDF beserta pengesahan.',
      stat: 'Format A4 Siap Cetak',
      icon: FileText,
    },
  ];

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;

  return (
    <div className="space-y-8">
      {/* Flagship Hero Portal */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
        className="relative overflow-hidden rounded-2xl border border-[#E2E0D8] bg-white bg-fieldbook-grid p-6 sm:p-10 shadow-xs"
      >
        {/* Subtle Ambient Blueprint Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-100/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-emerald-50/70 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.04, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-3 py-1 text-xs font-semibold text-[#1E3A8A]"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Portal Pelaporan PKL · {profile.sekolah}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15]"
            >
              Buku Saku &amp; Pelaporan Praktik Kerja Lapangan
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl"
            >
              Satu tempat terstruktur untuk mencatat capaian program materi keahlian, arus kas
              pemasukan dan pengeluaran, serta jurnal kegiatan harian selama PKL di{' '}
              <strong className="text-slate-800">{profile.namaDudi}</strong>.
            </motion.p>

            {/* Identity Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.16, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs text-slate-600"
            >
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {profile.namaDudi}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {formatTanggalIndo(profile.periodeMulai)} –{' '}
                {formatTanggalIndo(profile.periodeSelesai)}
              </span>
            </motion.div>

            {/* Primary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <motion.button
                type="button"
                onClick={() => onNavigate('dashboard')}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-900 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Buka Dashboard</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.button>
              <motion.button
                type="button"
                onClick={() => onNavigate('kegiatan')}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E2E0D8] bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-[#F8F7F4] transition-colors"
              >
                Catat Kegiatan Hari Ini
              </motion.button>
              <button
                type="button"
                onClick={onOpenProfileModal}
                className="text-xs font-semibold text-slate-600 hover:text-[#1E3A8A] px-2 py-2 transition-colors"
              >
                Ubah Identitas PKL
              </button>
            </motion.div>
          </div>

          {/* Live Animated Telemetry Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="lg:col-span-4 rounded-2xl border border-[#E2E0D8] bg-[#F8F7F4]/95 p-5 space-y-4"
          >
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="7"
                  />
                  <motion.circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="#1E3A8A"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{
                      strokeDashoffset:
                        ringCircumference - (persenMateri / 100) * ringCircumference,
                    }}
                    transition={{ duration: 0.9, delay: 0.25, ease: EASE_OUT_EXPO }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <AnimatedNumber
                    value={persenMateri}
                    formatter={(v) => `${Math.round(v)}%`}
                    className="text-lg font-bold text-slate-900"
                  />
                  <span className="text-[10px] font-medium text-slate-500">Materi</span>
                </div>
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-semibold text-slate-500">Peserta PKL</p>
                <p className="text-base font-bold text-slate-900 truncate">{profile.namaSiswa}</p>
                <p className="text-xs text-slate-600 truncate">{profile.kelasJurusan}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/80">
              <div className="rounded-xl bg-white border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500">Saldo Kas</p>
                <AnimatedNumber
                  value={saldoKas}
                  formatter={(v) => formatRupiah(Math.round(v))}
                  className="mt-0.5 block text-xs font-bold font-mono text-slate-900"
                />
              </div>
              <div className="rounded-xl bg-white border border-slate-200/80 p-3">
                <p className="text-[11px] text-slate-500">Paraf DUDI</p>
                <p className="mt-0.5 text-xs font-bold text-[#047857] inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <AnimatedNumber
                    value={kegiatanTerparaf}
                    formatter={(v) => `${Math.round(v)}/${kegiatan.length} Hari`}
                  />
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* 4 Module Spotlight Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Modul Pelaporan PKL</h2>
          <span className="text-xs text-slate-500">Pilih modul untuk mulai mengelola data</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pillars.map((item, index) => {
            const Icon = item.icon;
            return (
                <SpotlightCard
                key={item.id}
                onClick={() => onNavigate(item.id)}
                delay={0.06 * (index + 1)}
                className="group text-left rounded-xl border border-[#E2E0D8] bg-white p-5 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#1E3A8A] transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#F5F4EF] border border-[#E2E0D8] px-2.5 py-1 text-[11px] font-semibold text-slate-700 font-mono">
                    {item.stat}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#1E3A8A] transition-colors">
                    {item.title}
                  </h3>
                  <ArrowRight className="h-4 w-4 text-slate-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#1E3A8A] transition-all duration-200" />
                </div>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* 3-Step Workflow Guide */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.28, ease: EASE_OUT_EXPO }}
        className="rounded-xl border border-[#E2E0D8] bg-white p-6"
      >
        <h2 className="font-display text-sm font-bold text-slate-900 mb-4">Alur Penyusunan Laporan PKL</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            {
              step: '01 · Harian',
              title: 'Isi Jurnal & Kas',
              desc: 'Catat aktivitas teknis harian dan transaksi pemasukan/pengeluaran agar tidak lupa di akhir bulan.',
            },
            {
              step: '02 · Mingguan',
              title: 'Update Materi & Paraf',
              desc: 'Perbarui realisasi jam pada Program Materi Keahlian dan tandai paraf pembimbing DU/DI.',
            },
            {
              step: '03 · Akhir Periode',
              title: 'Cetak Laporan PDF',
              desc: 'Buka halaman Cetak Laporan untuk menghasilkan dokumen A4 lengkap dengan lembar pengesahan.',
            },
          ].map((s, idx) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, delay: 0.32 + idx * 0.05, ease: EASE_OUT_EXPO }}
              whileHover={{ y: -2 }}
              className="rounded-xl bg-[#F8F7F4] border border-[#E2E0D8] p-4 space-y-1 transition-colors hover:border-slate-300"
            >
              <span className="font-mono font-bold text-[#1E3A8A]">{s.step}</span>
              <p className="font-display font-semibold text-slate-900 text-sm">{s.title}</p>
              <p className="text-slate-600 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
