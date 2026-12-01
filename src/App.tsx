import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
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
import { createEmptyPklData, DEFAULT_PKL_DATA } from './data/defaultData';
import { auth } from './lib/firebase';
import {
  ensureUserPklDocument,
  isOwnerUser,
  loadLocalPklData,
  saveLocalPklData,
  saveUserPklDocument,
  subscribePublicShowcase,
  subscribeUserPklDocument,
} from './services/pklStore';
import type { PklStoreData, TabId } from './types/pkl';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [publicData, setPublicData] = useState<PklStoreData>(DEFAULT_PKL_DATA);
  const [userData, setUserData] = useState<PklStoreData>(() => createEmptyPklData());

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Subscribe to public student showcase for teachers/visitors on Home
  useEffect(() => {
    const unsub = subscribePublicShowcase((remote) => {
      setPublicData(remote);
    });
    return () => unsub();
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setShowLogin(false);
        setUserData(loadLocalPklData(nextUser.uid));
        try {
          const initial = await ensureUserPklDocument(nextUser);
          setUserData(initial);
          saveLocalPklData(initial, nextUser.uid);
        } catch {
          // Keep cached local data if offline
        }
      } else {
        setActiveTab('home');
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to real-time Firestore updates for signed-in user
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeUserPklDocument(user.uid, (remoteData) => {
      setUserData(remoteData);
      saveLocalPklData(remoteData, user.uid);
    });
    return () => unsub();
  }, [user]);

  const updateUserStore = useCallback(
    (updater: PklStoreData | ((prev: PklStoreData) => PklStoreData)) => {
      if (!user) return;
      setUserData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveLocalPklData(next, user.uid);
        void saveUserPklDocument(user, next);
        return next;
      });
    },
    [user],
  );

  const handleExportJson = () => {
    const activeData = user ? userData : publicData;
    const blob = new Blob([JSON.stringify(activeData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-pkl-${activeData.profile.namaSiswa.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    if (!user) return;
    const msg = isOwnerUser(user)
      ? 'Kembalikan seluruh data ke contoh awal? Perubahan Anda akan ditimpa.'
      : 'Kosongkan seluruh data akun ini? Perubahan Anda akan dihapus.';
    if (window.confirm(msg)) {
      const fresh = isOwnerUser(user) ? DEFAULT_PKL_DATA : createEmptyPklData(user.displayName);
      updateUserStore(fresh);
    }
  };

  const handleSignOut = async () => {
    if (auth && user) {
      await signOut(auth);
    }
    setActiveTab('home');
  };

  const activeHomeData = user ? userData : publicData;

  return (
    <MotionConfig reducedMotion="user">
      <AmbientBackdrop />
      <AppLaunchSplash
        visible={showSplash}
        sekolah={activeHomeData.profile.sekolah}
        onComplete={() => setShowSplash(false)}
      />

      {showLogin && !user ? (
        <LoginView onBackToHome={() => setShowLogin(false)} />
      ) : !user ? (
        /* Public Home View (Teacher-facing showcase, no login wall) */
        <div className="min-h-[100dvh]">
          <main className="mx-auto max-w-6xl px-3.5 sm:px-6 lg:px-8">
            <HomeView
              data={publicData}
              isAuthenticated={false}
              onNavigate={() => setShowLogin(true)}
              onOpenLogin={() => setShowLogin(true)}
            />
          </main>
        </div>
      ) : (
        /* Authenticated Student Workspace */
        <div className="min-h-[100dvh] flex flex-col lg:flex-row">
          <Sidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            profile={userData.profile}
            userEmail={user.email}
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
                      data={userData}
                      isAuthenticated
                      onNavigate={setActiveTab}
                      onOpenLogin={() => setShowLogin(false)}
                    />
                  )}
                  {activeTab === 'dashboard' && (
                    <DashboardView data={userData} onNavigate={setActiveTab} />
                  )}
                  {activeTab === 'materi' && (
                    <MateriView
                      items={userData.materi}
                      onChange={(materi) => updateUserStore((prev) => ({ ...prev, materi }))}
                    />
                  )}
                  {activeTab === 'keuangan' && (
                    <KeuanganView
                      items={userData.keuangan}
                      onChange={(keuangan) => updateUserStore((prev) => ({ ...prev, keuangan }))}
                    />
                  )}
                  {activeTab === 'kegiatan' && (
                    <KegiatanView
                      items={userData.kegiatan}
                      materiList={userData.materi}
                      onChange={(kegiatan) => updateUserStore((prev) => ({ ...prev, kegiatan }))}
                    />
                  )}
                  {activeTab === 'laporan' && <LaporanPrintView data={userData} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>

          <AnimatePresence>
            {profileModalOpen && (
              <ProfileModal
                profile={userData.profile}
                onSave={(profile) => updateUserStore((prev) => ({ ...prev, profile }))}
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
