import {
  BookOpen,
  ClipboardList,
  Download,
  FileText,
  Home,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Settings2,
  Share,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { usePwaInstall } from '../hooks/usePwaInstall';
import type { PklProfile, TabId } from '../types/pkl';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  profile: PklProfile;
  onOpenProfileModal: () => void;
  onExportJson: () => void;
  onResetData: () => void;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  shortLabel: string;
  desc: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'home', label: 'Beranda', shortLabel: 'Beranda', desc: 'Portal & ringkasan PKL', icon: Home },
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Ringkas',
    desc: 'Analitik & ikhtisar data',
    icon: LayoutDashboard,
  },
  {
    id: 'materi',
    label: 'Program Materi',
    shortLabel: 'Materi',
    desc: 'Kompetensi & silabus',
    icon: BookOpen,
  },
  {
    id: 'keuangan',
    label: 'Keuangan PKL',
    shortLabel: 'Kas',
    desc: 'Pemasukan & pengeluaran',
    icon: Wallet,
  },
  {
    id: 'kegiatan',
    label: 'Kegiatan Harian',
    shortLabel: 'Jurnal',
    desc: 'Jurnal & paraf DUDI',
    icon: ClipboardList,
  },
  {
    id: 'laporan',
    label: 'Cetak Laporan',
    shortLabel: 'Laporan',
    desc: 'Pratinjau & simpan PDF',
    icon: FileText,
  },
];

const MOBILE_BOTTOM_TABS: TabId[] = ['home', 'materi', 'kegiatan', 'keuangan', 'laporan'];

function BrandEmblem({ sizeClass = 'h-9 w-9' }: { sizeClass?: string }) {
  return (
    <div className={`${sizeClass} shrink-0 overflow-hidden rounded-xl`}>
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
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  profile,
  onOpenProfileModal,
  onExportJson,
  onResetData,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const { canInstallNative, isIosInstallable, promptInstall } = usePwaInstall();

  const handleSelect = (id: TabId) => {
    onSelectTab(id);
    setMobileOpen(false);
  };

  const bottomItems = NAV_ITEMS.filter((item) => MOBILE_BOTTOM_TABS.includes(item.id));

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-[#E2E0D8]">
      <div>
        {/* Brand Header */}
        <div className="border-b border-[#E2E0D8] px-5 py-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className="flex items-center gap-3 text-left active:scale-[0.98] transition-transform"
            >
              <BrandEmblem />
              <div>
                <h1 className="font-display text-sm font-bold text-slate-900 leading-tight tracking-tight">
                  Buku Saku PKL
                </h1>
                <p className="text-xs font-medium text-slate-500">{profile.sekolah}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 active:scale-95 transition-transform"
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Student & DUDI Summary */}
          <div className="mt-4 flex items-start justify-between gap-2 rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{profile.namaSiswa}</p>
              <p className="truncate text-xs text-slate-600">{profile.kelasJurusan}</p>
              <p className="mt-1 truncate text-xs font-semibold text-[#1E3A8A]">
                {profile.namaDudi}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenProfileModal();
              }}
              title="Edit Identitas PKL"
              className="shrink-0 rounded-lg border border-[#E2E0D8] bg-white p-1.5 text-slate-600 hover:border-slate-300 hover:text-slate-900 active:scale-95 transition-all"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 px-3 py-4" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors active:scale-[0.99] ${
                  isActive ? 'text-[#1E3A8A]' : 'text-slate-700 hover:bg-slate-100/70'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-sidebar-pill"
                    transition={{ type: 'spring', duration: 0.3, bounce: 0.12 }}
                    className="absolute inset-0 rounded-xl bg-blue-50/90 border border-blue-200/80"
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#1E3A8A]' : 'text-slate-500'
                  }`}
                />
                <div className="relative z-10 min-w-0">
                  <div className="text-sm font-semibold leading-tight">{item.label}</div>
                  <div
                    className={`text-[11px] truncate ${
                      isActive ? 'text-blue-900/75' : 'text-slate-500'
                    }`}
                  >
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Utilities */}
      <div className="border-t border-[#E2E0D8] p-3 space-y-1.5 pb-safe">
        {canInstallNative && (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-3 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 active:scale-[0.98] transition-all"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Install Aplikasi ke HP</span>
          </button>
        )}
        {isIosInstallable && (
          <button
            type="button"
            onClick={() => setShowIosGuide((v) => !v)}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1E3A8A] active:scale-[0.98] transition-transform"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Install di iPhone / iPad</span>
          </button>
        )}
        {showIosGuide && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-2.5 text-[11px] leading-relaxed text-slate-700">
            Ketuk ikon <Share className="inline h-3 w-3 text-[#1E3A8A]" /> <strong>Bagikan</strong>{' '}
            di Safari, lalu pilih <strong>Tambah ke Layar Utama</strong>.
          </div>
        )}
        <button
          type="button"
          onClick={onExportJson}
          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 active:scale-[0.98] transition-all"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          <span>Ekspor Cadangan (JSON)</span>
        </button>
        <button
          type="button"
          onClick={onResetData}
          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 active:scale-[0.98] transition-all"
        >
          <RotateCcw className="h-3.5 w-3.5 text-rose-600" />
          <span>Reset ke Data Contoh</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="no-print pt-safe sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E0D8] bg-white/95 backdrop-blur-md px-3.5 lg:hidden">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform min-w-0"
        >
          <BrandEmblem sizeClass="h-8 w-8" />
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-slate-900 leading-tight truncate">
              Buku Saku PKL
            </p>
            <p className="text-[11px] text-slate-500 truncate">{profile.sekolah}</p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {canInstallNative && (
            <button
              type="button"
              onClick={() => void promptInstall()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] px-2.5 py-1.5 text-[11px] font-semibold text-white active:scale-95 transition-transform"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Install</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            aria-label="Dashboard Ringkasan"
            className={`rounded-lg border p-2 transition-colors active:scale-95 ${
              activeTab === 'dashboard'
                ? 'border-blue-200 bg-blue-50 text-[#1E3A8A]'
                : 'border-[#E2E0D8] bg-white text-slate-700'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-[#E2E0D8] bg-white p-2 text-slate-700 active:scale-95 transition-transform"
            aria-label="Buka menu"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden lg:block lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-[100dvh]">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 w-72 max-w-[85vw] h-[100dvh]">{navContent}</div>
        </div>
      )}

      {/* Mobile Native 5-Tab Bottom Bar */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="no-print pb-safe fixed bottom-0 inset-x-0 z-30 border-t border-[#E2E0D8] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5 px-1.5 py-1">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors active:scale-95 ${
                  isActive ? 'text-[#1E3A8A]' : 'text-slate-500'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-mobile-tab"
                    transition={{ type: 'spring', duration: 0.28, bounce: 0.14 }}
                    className="absolute inset-x-1.5 inset-y-1 rounded-xl bg-blue-50/95 border border-blue-200/70 -z-10"
                  />
                )}
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#1E3A8A]' : 'text-slate-500'}`} />
                <span className="leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
