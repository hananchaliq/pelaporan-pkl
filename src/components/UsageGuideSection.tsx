import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  HelpCircle,
  Smartphone,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from './MotionPrimitives';

interface UsageGuideSectionProps {
  compact?: boolean;
}

type GuideRole = 'siswa' | 'guru' | 'pwa';

const GUIDE_TABS: { id: GuideRole; label: string; icon: typeof GraduationCap }[] = [
  { id: 'siswa', label: 'Untuk Siswa', icon: GraduationCap },
  { id: 'guru', label: 'Untuk Guru / Pembimbing', icon: UserCheck },
  { id: 'pwa', label: 'Install di HP (PWA)', icon: Smartphone },
];

const SISWA_STEPS = [
  {
    icon: UserCheck,
    title: '1. Lengkapi Identitas & Tempat PKL',
    desc: 'Buka Pengaturan Profil untuk mengisi nama, NISN, program keahlian, nama instansi/DU-DI, pembimbing, serta periode PKL Anda.',
  },
  {
    icon: BookOpen,
    title: '2. Atur Program Materi & Target Jam',
    desc: 'Tambahkan modul kompetensi kejuruan di menu Materi. Gunakan tombol +4j / +8j untuk mencatat realisasi jam praktik secara cepat.',
  },
  {
    icon: ClipboardList,
    title: '3. Catat Jurnal Harian & Paraf DU/DI',
    desc: 'Isi aktivitas harian beserta jam masuk-pulang, hasil output, dan kendala. Tandai status "Diparaf DU/DI" setelah diperiksa pembimbing lapangan.',
  },
  {
    icon: Wallet,
    title: '4. Kelola Buku Kas PKL',
    desc: 'Catat pemasukan (uang saku/insentif) dan pengeluaran harian agar saldo berjalan dan proporsi biaya terpantau rapi.',
  },
  {
    icon: FileText,
    title: '5. Cetak Laporan Resmi A4',
    desc: 'Buka menu Laporan (ikon printer) untuk melihat pratinjau dokumen A4 lengkap dengan lembar pengesahan, lalu simpan sebagai PDF atau cetak.',
  },
];

const GURU_STEPS = [
  {
    icon: GraduationCap,
    title: '1. Pantau Langsung dari Beranda',
    desc: 'Guru dan pembimbing DU/DI dapat langsung melihat persentase capaian jam materi, progres periode PKL, dan modul yang sudah selesai tanpa perlu login.',
  },
  {
    icon: CheckCircle2,
    title: '2. Periksa Verifikasi Paraf & Kendala',
    desc: 'Bagian rincian materi dan jurnal terkini menampilkan kendala yang dihadapi siswa di lapangan serta status paraf pembimbing DU/DI.',
  },
  {
    icon: FileText,
    title: '3. Evaluasi Dokumen Akhir',
    desc: 'Siswa dapat mencetak laporan formal A4 langsung dari akunnya untuk ditandatangani pada lembar pengesahan oleh Guru Pembimbing dan Pembimbing DU/DI.',
  },
];

const PWA_STEPS = [
  {
    icon: Smartphone,
    title: 'Android (Chrome / Edge)',
    desc: 'Buka situs ini di Chrome, lalu ketuk tombol "Install Aplikasi ke HP" di menu Pengaturan atau pilih "Tambahkan ke Layar Utama" pada menu browser.',
  },
  {
    icon: Smartphone,
    title: 'iPhone / iPad (Safari)',
    desc: 'Buka situs ini di Safari, ketuk ikon Bagikan (kotak dengan panah ke atas), lalu pilih "Tambah ke Layar Utama" (Add to Home Screen).',
  },
  {
    icon: CheckCircle2,
    title: 'Akses Cepat & Offline-Ready',
    desc: 'Setelah terpasang, aplikasi terbuka dalam mode layar penuh seperti aplikasi native dan tetap dapat diakses saat sinyal lemah di lokasi PKL.',
  },
];

export function UsageGuideSection({ compact = false }: UsageGuideSectionProps) {
  const [role, setRole] = useState<GuideRole>('siswa');
  const [expanded, setExpanded] = useState(!compact);

  const activeList = role === 'siswa' ? SISWA_STEPS : role === 'guru' ? GURU_STEPS : PWA_STEPS;

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#064E3B]">
            <HelpCircle className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Panduan Penggunaan Aplikasi
            </h2>
            <p className="text-xs text-slate-600">
              Alur kerja untuk siswa peserta PKL, guru pembimbing, dan instalasi mobile.
            </p>
          </div>
        </div>

        {compact && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="self-start sm:self-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#064E3B] hover:bg-slate-100 active:scale-95 transition-all"
          >
            {expanded ? 'Tutup Panduan' : 'Buka Panduan'}
          </button>
        )}
      </div>

      {expanded && (
        <div className="p-5 space-y-5">
          {/* Segmented Role Switcher */}
          <div className="inline-flex max-w-full overflow-x-auto no-scrollbar gap-1 rounded-xl bg-[#F1F5F9] p-1">
            {GUIDE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = role === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRole(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId={compact ? 'guide-pill-dash' : 'guide-pill-home'}
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-[#064E3B]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={role}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {activeList.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-[#064E3B]">
                      <Icon className="h-4 w-4 shrink-0" />
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
