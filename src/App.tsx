import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppLaunchSplash } from './components/AppLaunchSplash';
import { DashboardView } from './components/DashboardView';
import { HomeView } from './components/HomeView';
import { KegiatanView } from './components/KegiatanView';
import { KeuanganView } from './components/KeuanganView';
import { LaporanPrintView } from './components/LaporanPrintView';
import { LoginView } from './components/LoginView';
import { MateriView } from './components/MateriView';
import { ProfileModal } from './components/ProfileModal';
import { Sidebar } from './components/Sidebar';
import { DEFAULT_PKL_DATA } from './data/defaultData';
import { auth, isFirebaseConfigured } from './lib/firebase';
import {
  ensureUserPklDocument,
  loadLocalPklData,
  saveLocalPklData,
  saveUserPklDocument,
  subscribeUserPklDocument,
} from './services/pklStore';
import type { PklStoreData, TabId } from './types/pkl';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(() => !isFirebaseConfigured);
  const [demoMode, setDemoMode] = useState(false);

  const [data, setData] = useState<PklStoreData>(loadLocalPklData);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [syncStatus, setSyncStatus] = useState<'cloud' | 'saving' | 'local'>('local');

  const skipNextRemoteWrite = useRef(false);

  // Listen to Firebase Auth state
  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setDemoMode(false);
        setActiveTab('home');
        setSyncStatus('cloud');
        try {
          const initial = await ensureUserPklDocument(nextUser);
          skipNextRemoteWrite.current = true;
          setData(initial);
          saveLocalPklData(initial);
        } catch {
          // Keep local fallback if offline
        }
      } else {
        setSyncStatus('local');
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Subscribe to real-time Firestore updates for signed-in user
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeUserPklDocument(user.uid, (remoteData) => {
      skipNextRemoteWrite.current = true;
      setData(remoteData);
      saveLocalPklData(remoteData);
      setSyncStatus('cloud');
    });
    return () => unsub();
  }, [user]);

  const updateStore = useCallback(
    (updater: PklStoreData | ((prev: PklStoreData) => PklStoreData)) => {
      setData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveLocalPklData(next);
        if (user) {
          setSyncStatus('saving');
          void saveUserPklDocument(user.uid, next)
            .then(() => setSyncStatus('cloud'))
            .catch(() => setSyncStatus('local'));
        }
        return next;
      });
    },
    [user],
  );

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
      updateStore(DEFAULT_PKL_DATA);
    }
  };

  const handleSignOut = async () => {
    if (auth && user) {
      await signOut(auth);
    }
    setDemoMode(false);
    setActiveTab('home');
  };

  const isAuthenticated = Boolean(user) || demoMode;

  return (
    <MotionConfig reducedMotion="user">
      <AppLaunchSplash
        visible={showSplash}
        sekolah={data.profile.sekolah}
        onComplete={() => setShowSplash(false)}
      />

      {!authReady ? (
        <div className="min-h-[100dvh] bg-[#F8FAFC]" />
      ) : !isAuthenticated ? (
        <LoginView onContinueDemo={() => setDemoMode(true)} />
      ) : (
        <div className="min-h-[100dvh] flex flex-col lg:flex-row bg-[#F8FAFC]">
          <Sidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            profile={data.profile}
            userEmail={user?.email}
            onOpenProfileModal={() => setProfileModalOpen(true)}
            onExportJson={handleExportJson}
            onResetData={handleResetData}
            onSignOut={() => void handleSignOut()}
          />

          <main className="flex-1 min-w-0 px-3.5 pt-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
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
                      syncStatus={syncStatus}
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
                      onChange={(materi) => updateStore((prev) => ({ ...prev, materi }))}
                    />
                  )}
                  {activeTab === 'keuangan' && (
                    <KeuanganView
                      items={data.keuangan}
                      onChange={(keuangan) => updateStore((prev) => ({ ...prev, keuangan }))}
                    />
                  )}
                  {activeTab === 'kegiatan' && (
                    <KegiatanView
                      items={data.kegiatan}
                      materiList={data.materi}
                      onChange={(kegiatan) => updateStore((prev) => ({ ...prev, kegiatan }))}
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
                onSave={(profile) => updateStore((prev) => ({ ...prev, profile }))}
                onClose={() => setProfileModalOpen(false)}
              />
            )}
          </AnimatePresence>
        </div>
      )}
    </MotionConfig>
  );
}

export default App;
