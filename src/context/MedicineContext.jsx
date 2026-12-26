import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { apiFetch, getToken, setToken } from '../lib/api';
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

  // Hydrate existing session on load
  useEffect(() => {
    let active = true;
    const init = async () => {
      const token = getToken();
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
