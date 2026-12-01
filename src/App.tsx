import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { AppLaunchSplash } from './components/AppLaunchSplash';
import { DashboardView } from './components/DashboardView';
import { HomeView } from './components/HomeView';
import { KegiatanView } from './components/KegiatanView';
import { KeuanganView } from './components/KeuanganView';
import { LaporanPrintView } from './components/LaporanPrintView';
import { MateriView } from './components/MateriView';
import { ProfileModal } from './components/ProfileModal';
import { Sidebar } from './components/Sidebar';
import { DEFAULT_PKL_DATA } from './data/defaultData';
import type { PklStoreData, TabId } from './types/pkl';

const STORAGE_KEY = 'pelaporan_pkl_v1';

function loadInitialData(): PklStoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PKL_DATA;
    const parsed = JSON.parse(raw) as Partial<PklStoreData>;
    if (!parsed.profile || !parsed.materi || !parsed.keuangan || !parsed.kegiatan) {
      return DEFAULT_PKL_DATA;
    }
    return parsed as PklStoreData;
  } catch {
    return DEFAULT_PKL_DATA;
  }
}

export function App() {
  const [data, setData] = useState<PklStoreData>(loadInitialData);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-pkl-${data.profile.namaSiswa.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    if (window.confirm('Kembalikan seluruh data ke contoh awal? Perubahan Anda akan ditimpa.')) {
      setData(DEFAULT_PKL_DATA);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppLaunchSplash
        visible={showSplash}
        sekolah={data.profile.sekolah}
        onComplete={() => setShowSplash(false)}
      />

      <div className="min-h-[100dvh] flex flex-col lg:flex-row bg-[#F5F4EF]">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          profile={data.profile}
          onOpenProfileModal={() => setProfileModalOpen(true)}
          onExportJson={handleExportJson}
          onResetData={handleResetData}
        />

        <main className="flex-1 min-w-0 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              >
                {activeTab === 'home' && (
                  <HomeView
                    data={data}
                    onNavigate={setActiveTab}
                    onOpenProfileModal={() => setProfileModalOpen(true)}
                  />
                )}
                {activeTab === 'dashboard' && (
                  <DashboardView data={data} onNavigate={setActiveTab} />
                )}
                {activeTab === 'materi' && (
                  <MateriView
                    items={data.materi}
                    onChange={(materi) => setData((prev) => ({ ...prev, materi }))}
                  />
                )}
                {activeTab === 'keuangan' && (
                  <KeuanganView
                    items={data.keuangan}
                    onChange={(keuangan) => setData((prev) => ({ ...prev, keuangan }))}
                  />
                )}
                {activeTab === 'kegiatan' && (
                  <KegiatanView
                    items={data.kegiatan}
                    materiList={data.materi}
                    onChange={(kegiatan) => setData((prev) => ({ ...prev, kegiatan }))}
                  />
                )}
                {activeTab === 'laporan' && <LaporanPrintView data={data} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <AnimatePresence>
          {profileModalOpen && (
            <ProfileModal
              profile={data.profile}
              onSave={(profile) => setData((prev) => ({ ...prev, profile }))}
              onClose={() => setProfileModalOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
