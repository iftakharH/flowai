import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import useAuthContext from './useAuthContext';
import { defaultSettings, SettingsContext } from './settingsStore';

export const SettingsProvider = ({ children }) => {
  const { isSignedIn, user } = useAuthContext();
  const uid = user?.uid || '';
  const [settings, setSettings] = useState(defaultSettings);
  const [loadedUid, setLoadedUid] = useState(null);

  useEffect(() => {
    if (!isSignedIn) return undefined;

    let active = true;
    api.get('/settings')
      .then(({ data }) => { if (active) setSettings({ ...defaultSettings, ...data }); })
      .catch((error) => console.error('FlowAI: failed to load settings', error))
      .finally(() => { if (active) setLoadedUid(uid); });

    return () => { active = false; };
  }, [isSignedIn, uid]);

  // Settings are ready when the latest signed-in user's fetch has finished.
  // Public pages never wait.
  const loading = isSignedIn && loadedUid !== uid;
  const visibleSettings = isSignedIn ? settings : defaultSettings;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = visibleSettings.theme || 'light';
    root.dataset.accent = visibleSettings.accent || 'sage';
    root.dataset.currency = visibleSettings.currency || 'USD';
    root.dataset.locale = visibleSettings.locale || 'en-US';
  }, [visibleSettings]);

  const saveSettings = async (updates) => {
    const { data } = await api.put('/settings', updates);
    setSettings((current) => ({ ...current, ...data }));
    return data;
  };

  const value = useMemo(
    () => ({ settings: visibleSettings, loading, saveSettings, setSettings }),
    [visibleSettings, loading],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};
