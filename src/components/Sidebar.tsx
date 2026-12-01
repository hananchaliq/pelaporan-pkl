import {
  BookOpen,
  ClipboardList,
  Download,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Printer,
  RotateCcw,
  Settings2,
  Share,
  Smartphone,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { usePwaInstall } from '../hooks/usePwaInstall';
import type { PklProfile, TabId } from '../types/pkl';
import { MotionModal } from './MotionPrimitives';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  profile: PklProfile;
  userEmail?: string | null;
  onOpenProfileModal: () => void;
  onExportJson: () => void;
  onResetData: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  shortLabel: string;
  desc: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'home', label: 'Beranda', shortLabel: 'Beranda', desc: 'Portal & ringkasan PKL', icon: Home },
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Ringkas', desc: 'Analitik & ikhtisar data', icon: LayoutDashboard },
  { id: 'materi', label: 'Program Materi', shortLabel: 'Materi', desc: 'Kompetensi & silabus', icon: BookOpen },
  { id: 'keuangan', label: 'Keuangan PKL', shortLabel: 'Kas', desc: 'Pemasukan & pengeluaran', icon: Wallet },
  { id: 'kegiatan', label: 'Kegiatan Harian', shortLabel: 'Jurnal', desc: 'Jurnal & paraf DUDI', icon: ClipboardList },
  { id: 'laporan', label: 'Cetak Laporan', shortLabel: 'Laporan', desc: 'Pratinjau & simpan PDF', icon: FileText },
];

/** Mobile bottom bar: 5 tabs. Laporan lives in the top bar, so nothing is navigable twice. */
const MOBILE_TABS: TabId[] = ['home', 'dashboard', 'materi', 'kegiatan', 'keuangan'];

function BrandEmblem({ sizeClass = 'h-9 w-9' }: { sizeClass?: string }) {
  return (
    <div className={`${sizeClass} shrink-0 overflow-hidden rounded-xl`}>
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <rect width="64" height="64" rx="14" fill="#064E3B" />
        <rect x="11" y="11" width="42" height="42" rx="4" fill="#F8FAFC" />
        <path d="M11 15C11 12.7909 12.7909 11 15 11H19V53H15C12.7909 53 11 51.2091 11 49V15Z" fill="#059669" />
        <rect x="24" y="22" width="22" height="4" rx="2" fill="#064E3B" />
        <rect x="24" y="31" width="22" height="3.5" rx="1.75" fill="#94A3B8" />
        <rect x="24" y="39" width="15" height="3.5" rx="1.75" fill="#94A3B8" />
        <path d="M41 11H48V23L44.5 19.5L41 23V11Z" fill="#10B981" />
      </svg>
    </div>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  profile,
  userEmail,
  onOpenProfileModal,
  onExportJson,
  onResetData,
  onSignOut,
}: SidebarProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const { canInstallNative, isIosInstallable, promptInstall } = usePwaInstall();

  const closeThen = (fn: () => void) => () => {
    setSettingsOpen(false);
    fn();
  };

  const utilityButtons = (
    <div className="space-y-1.5">
      {canInstallNative && (
        <button
          type="button"
          onClick={() => void promptInstall()}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#064E3B] px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 active:scale-[0.98] transition-all"
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>Install Aplikasi ke HP</span>
        </button>
      )}
      {isIosInstallable && (
        <button
          type="button"
          onClick={() => setShowIosGuide((v) => !v)}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-[#064E3B] active:scale-[0.98] transition-transform"
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>Install di iPhone / iPad</span>
        </button>
      )}
      {showIosGuide && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5 text-[11px] leading-relaxed text-slate-700">
          Ketuk ikon <Share className="inline h-3 w-3 text-[#064E3B]" /> <strong>Bagikan</strong> di
          Safari, lalu pilih <strong>Tambah ke Layar Utama</strong>.
        </div>
      )}
      <button
        type="button"
        onClick={closeThen(onOpenProfileModal)}
        className="lg:hidden w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 active:scale-[0.98] transition-all"
      >
        <UserRound className="h-3.5 w-3.5 text-slate-500" />
        <span>Ubah Identitas PKL</span>
      </button>
      <button
        type="button"
        onClick={closeThen(onExportJson)}
        className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 active:scale-[0.98] transition-all"
      >
        <Download className="h-3.5 w-3.5 text-slate-500" />
        <span>Ekspor Cadangan (JSON)</span>
      </button>
      <button
        type="button"
        onClick={closeThen(onResetData)}
        className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50 active:scale-[0.98] transition-all"
      >
        <RotateCcw className="h-3.5 w-3.5 text-rose-600" />
        <span>Reset ke Data Contoh</span>
      </button>
      <button
        type="button"
        onClick={closeThen(onSignOut)}
        className="w-full flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 active:scale-[0.98] transition-all"
      >
        <span className="inline-flex items-center gap-2 truncate">
          <LogOut className="h-3.5 w-3.5 text-slate-500 shrink-0" />
          <span className="truncate">{userEmail ? `Keluar (${userEmail})` : 'Keluar'}</span>
        </span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar (hidden on mobile) */}
      <aside className="no-print hidden lg:block lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-[100dvh]">
        <div className="flex h-full flex-col justify-between bg-white border-r border-[#E2E8F0]">
          <div>
            <div className="border-b border-[#E2E8F0] px-5 py-5">
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                className="flex items-center gap-3 text-left"
              >
                <BrandEmblem />
                <div>
                  <h1 className="font-display text-base font-semibold text-slate-900 leading-tight">
                    Buku Saku PKL
                  </h1>
                  <p className="text-xs font-medium text-slate-500">{profile.sekolah}</p>
                </div>
              </button>

              <div className="mt-4 flex items-start justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{profile.namaSiswa}</p>
                  <p className="truncate text-xs text-slate-600">{profile.kelasJurusan}</p>
                  <p className="mt-1 truncate text-xs font-semibold text-[#064E3B]">{profile.namaDudi}</p>
                </div>
                <button
                  type="button"
                  onClick={onOpenProfileModal}
                  title="Edit Identitas PKL"
                  className="shrink-0 rounded-lg border border-[#E2E8F0] bg-white p-1.5 text-slate-600 hover:text-slate-900 active:scale-95 transition-all"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <nav className="space-y-1 px-3 py-4" aria-label="Menu utama">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`relative w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      isActive ? 'text-[#064E3B]' : 'text-slate-700 hover:bg-slate-100/70'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-sidebar-pill"
                        transition={{ type: 'spring', duration: 0.3, bounce: 0.12 }}
                        className="absolute inset-0 rounded-xl bg-emerald-50/90 border border-emerald-200/80"
                      />
                    )}
                    <Icon className={`relative z-10 h-4 w-4 shrink-0 ${isActive ? 'text-[#064E3B]' : 'text-slate-500'}`} />
                    <div className="relative z-10 min-w-0">
                      <div className="text-sm font-semibold leading-tight">{item.label}</div>
                      <div className={`text-[11px] truncate ${isActive ? 'text-emerald-900/75' : 'text-slate-500'}`}>
                        {item.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="border-t border-[#E2E8F0] p-3">{utilityButtons}</div>
        </div>
      </aside>

      {/* Mobile top bar: brand + report + settings (actions, not navigation) */}
      <header className="no-print pt-safe sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md px-3.5 lg:hidden">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 text-left min-w-0 active:scale-[0.98] transition-transform"
        >
          <BrandEmblem sizeClass="h-8 w-8" />
          <div className="min-w-0">
            <p className="font-display text-[15px] font-semibold text-slate-900 leading-tight truncate">
              Buku Saku PKL
            </p>
            <p className="text-[11px] text-slate-500 truncate">{profile.sekolah}</p>
          </div>
        </button>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('laporan')}
            aria-label="Cetak Laporan"
            className={`rounded-lg border p-2 transition-colors active:scale-95 ${
              activeTab === 'laporan'
                ? 'border-emerald-200 bg-emerald-50 text-[#064E3B]'
                : 'border-[#E2E8F0] bg-white text-slate-700'
            }`}
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Pengaturan"
            className="rounded-lg border border-[#E2E8F0] bg-white p-2 text-slate-700 active:scale-95 transition-transform"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile settings sheet */}
      <AnimatePresence>
        {settingsOpen && (
          <MotionModal onClose={() => setSettingsOpen(false)} maxWidthClass="max-w-md">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="font-display text-base font-semibold text-slate-900">Pengaturan</h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Tutup"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-3 overflow-y-auto">{utilityButtons}</div>
          </MotionModal>
        )}
      </AnimatePresence>

      {/* Mobile bottom navigation: the only mobile nav */}
      <nav
        aria-label="Navigasi utama mobile"
        className="no-print pb-safe fixed bottom-0 inset-x-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5 px-1.5 py-1">
          {NAV_ITEMS.filter((i) => MOBILE_TABS.includes(i.id)).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors active:scale-95 ${
                  isActive ? 'text-[#064E3B]' : 'text-slate-500'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-mobile-tab"
                    transition={{ type: 'spring', duration: 0.28, bounce: 0.14 }}
                    className="absolute inset-x-1.5 inset-y-1 rounded-xl bg-emerald-50/95 border border-emerald-200/70 -z-10"
                  />
                )}
                <Icon className="h-4 w-4" />
                <span className="leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
