import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { apiFetch, getToken, setToken } from '../lib/api';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { supabase, isSupabaseConfigured, handleOAuthCallbackUrl } from '../lib/supabase';
import { requestAlarmPermission, syncMedicineAlarms, sendRefillAlert } from '../lib/notifications';

const MedicineContext = createContext();

export const useMedicine = () => useContext(MedicineContext);

export const MedicineProvider = ({ children }) => {
  const [user, setUserState] = useState({ loggedIn: false, role: 'patient', name: '', email: '' });
  const [authLoading, setAuthLoading] = useState(true);
  const [medicines, setMedicines] = useState([]);
  const [logs, setLogs] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);

  const setUser = useCallback((nextUser) => {
    setUserState(nextUser);
    if (nextUser?.largeTextMode) {
      document.documentElement.classList.add('large-text-mode');
    } else {
      document.documentElement.classList.remove('large-text-mode');
    }
  }, []);

  const refreshAll = useCallback(async () => {
    if (!getToken()) return;
    setDataLoading(true);
    try {
      const [medRes, logRes, rxRes, notifRes, analyticsRes] = await Promise.all([
        apiFetch('/api/medicines').catch(() => ({ medicines: [] })),
        apiFetch('/api/logs').catch(() => ({ logs: [] })),
        apiFetch('/api/prescriptions').catch(() => ({ prescriptions: [] })),
        apiFetch('/api/notifications').catch(() => ({ notifications: [] })),
        apiFetch('/api/analytics').catch(() => null),
      ]);
      setMedicines(medRes.medicines || []);
      setLogs(logRes.logs || []);
      setPrescriptions(rxRes.prescriptions || []);
      setNotifications(notifRes.notifications || []);
      setAnalytics(analyticsRes);
    } finally {
      setDataLoading(false);
    }
  }, []);

  // Ask for notification/alarm permission immediately on app launch (Android 13+)
  useEffect(() => {
    requestAlarmPermission();
  }, []);

  // Keep native Android AlarmManager synced whenever the medication schedule changes
  useEffect(() => {
    if (user?.loggedIn) {
      syncMedicineAlarms(medicines);
    }
  }, [medicines, user?.loggedIn]);

  // Hydrate Supabase Google OAuth sessions automatically when returning from redirect
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let active = true;

    const hydrateOAuthUser = async (session) => {
      if (!session?.user || !active) return;
      try {
        const pendingRole = localStorage.getItem('dosyn_pending_oauth_role') || 'patient';
        const email = (session.user.email || '').toLowerCase();
        const name =
          session.user.user_metadata?.full_name ||
          session.user.user_metadata?.name ||
          email.split('@')[0];

        let existingProfile = null;
        try {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();
          existingProfile = data || null;

          if (!existingProfile) {
            await supabase.from('profiles').upsert({
              id: session.user.id,
              email,
              name,
              role: pendingRole === 'caregiver' ? 'caregiver' : 'patient',
            });
          }
        } catch (profileErr) {
          console.warn('Profile sync warning:', profileErr);
        }

        if (!active) return;
        const finalProfile = existingProfile || { id: session.user.id, email, name, role: pendingRole };
        localStorage.removeItem('dosyn_pending_oauth_role');
        localStorage.setItem('dm_auth_provider', 'supabase');
        setToken(session.access_token);
        setUser({
          id: finalProfile.id || session.user.id,
          email: finalProfile.email || email,
          name: finalProfile.name || name,
          phone: finalProfile.phone || '',
          role: finalProfile.role || pendingRole,
          age: finalProfile.age || null,
          conditions: finalProfile.conditions || [],
          allergies: finalProfile.allergies || [],
          emergencyContact: finalProfile.emergency_contact || null,
          preferredLanguage: finalProfile.preferred_language || 'en',
          largeTextMode: Boolean(finalProfile.large_text_mode),
          provider: 'google',
          loggedIn: true,
        });

        // Remove OAuth hash fragment cleanly after Supabase captures the session
        if (window.location.hash && window.location.hash.includes('access_token')) {
          window.history.replaceState(null, '', window.location.pathname || '/');
        }
        await refreshAll();
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) hydrateOAuthUser(data.session);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) hydrateOAuthUser(session);
    });

    // Listen for Android deep-link redirects (com.dosemitra.app://login-callback)
    let appUrlListener = null;
    if (Capacitor.isNativePlatform()) {
      const processDeepLink = async (url) => {
        if (!url || !url.startsWith('com.dosemitra.app://')) return;
        const result = await handleOAuthCallbackUrl(url);
        if (result?.error) {
          console.error('OAuth callback error:', result.error);
          if (active) setAuthLoading(false);
        }
      };

      CapacitorApp.addListener('appUrlOpen', ({ url }) => {
        processDeepLink(url);
      }).then((handle) => {
        appUrlListener = handle;
      });

      // Handle cold start from OAuth redirect
      CapacitorApp.getLaunchUrl().then((launch) => {
        if (launch?.url) processDeepLink(launch.url);
      });
    }

    return () => {
      active = false;
      sub?.subscription?.unsubscribe?.();
      appUrlListener?.remove?.();
    };
  }, [setUser]);

  // Hydrate existing session on load (skip Express /api/auth/me for Supabase OAuth sessions!)
  useEffect(() => {
    let active = true;
    const init = async () => {
      const token = getToken();
      const provider = localStorage.getItem('dm_auth_provider');
      const hasOAuthHash = window.location.hash?.includes('access_token') || window.location.search?.includes('code=');
      if (provider === 'supabase' || hasOAuthHash) {
        if (hasOAuthHash) return; // let Supabase listener finish hydration
        if (active) setAuthLoading(false);
        return;
      }
      if (!token) {
        if (active) setAuthLoading(false);
        return;
      }
      try {
        const res = await apiFetch('/api/auth/me');
        if (active && res.user) {
          setUser({ ...res.user, loggedIn: true });
          await refreshAll();
        }
      } catch {
        setToken('');
        if (active) setUser({ loggedIn: false, role: 'patient', name: '', email: '' });
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    init();
    return () => { active = false; };
  }, [refreshAll, setUser]);

  // --- Auth ---
  const login = async (email, password) => {
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      setUser({ ...res.user, loggedIn: true });
      await refreshAll();
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const register = async (userData) => {
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      setToken(res.token);
      setUser({ ...res.user, loggedIn: true });
      await refreshAll();
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('dm_auth_provider');
    if (supabase) supabase.auth.signOut().catch(() => {});
    setToken('');
    setUser({ loggedIn: false, role: 'patient', name: '', email: '' });
    setMedicines([]);
    setLogs([]);
    setPrescriptions([]);
    setNotifications([]);
    setAnalytics(null);
  };

  const updateProfile = async (patch) => {
    const res = await apiFetch('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setUser({ ...res.user, loggedIn: true });
    return res.user;
  };

  // --- Medicines ---
  const addMedicine = async (med) => {
    const res = await apiFetch('/api/medicines', {
      method: 'POST',
      body: JSON.stringify(med),
    });
    await refreshAll();
    return res.medicine;
  };

  const updateMedicine = async (id, patch) => {
    const res = await apiFetch(`/api/medicines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    await refreshAll();
    return res.medicine;
  };

  const deleteMedicine = async (id) => {
    await apiFetch(`/api/medicines/${id}`, { method: 'DELETE' });
    await refreshAll();
  };

  const refillMedicine = async (id, amount) => {
    const res = await apiFetch(`/api/medicines/${id}/refill`, {
      method: 'POST',
      body: JSON.stringify(amount ? { amount } : {}),
    });
    await refreshAll();
    return res.medicine;
  };

  // --- Dose Logs ---
  const logDose = async (medicineId, status = 'taken', scheduledTime = '', notes = '') => {
    const res = await apiFetch('/api/logs', {
      method: 'POST',
      body: JSON.stringify({ medicineId, status, scheduledTime, notes }),
    });
    if (status === 'taken' && res?.medicine && Number(res.medicine.quantity) <= Number(res.medicine.refillThreshold ?? 5)) {
      sendRefillAlert(res.medicine);
    }
    await refreshAll();
    return res.log;
  };

  // --- Notifications ---
  const markNotificationRead = async (id) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  // --- Computed helpers ---
  const getDailyProgress = () => analytics?.daily?.completionPercent ?? 0;
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <MedicineContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        dataLoading,
        medicines,
        logs,
        prescriptions,
        notifications,
        unreadCount,
        analytics,
        login,
        register,
        logout,
        updateProfile,
        refreshAll,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        refillMedicine,
        logDose,
        markNotificationRead,
        getDailyProgress,
      }}
    >
      {children}
    </MedicineContext.Provider>
  );
};
