import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MedicineProvider, useMedicine } from './context/MedicineContext';
import Navigation from './components/Navigation';
import MobileHeader from './components/MobileHeader';

import Home from './pages/Home';
import AddMedicine from './pages/AddMedicine';
import Reminder from './pages/Reminder';
import Prescriptions from './pages/Prescriptions';
import Assistant from './pages/Assistant';
import Caregivers from './pages/Caregivers';
import History from './pages/History';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Signup from './pages/Signup';

const RequireAuth = ({ children }) => {
  const { user, authLoading } = useMedicine();
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading Dosyn…</p>
        </div>
      </div>
    );
  }
  if (!user?.loggedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const PageTransition = ({ children }) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return children;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

const AppContent = () => {
  const { user, authLoading } = useMedicine();
  const location = useLocation();
  const isAuthPage = ['/login', '/signup'].includes(location.pathname);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6FAF8]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading Dosyn…</p>
        </div>
      </div>
    );
  }

  if (isAuthPage) {
    if (user?.loggedIn) {
      return <Navigate to={user?.role === 'caregiver' ? '/caregivers' : '/'} replace />;
    }
    return (
      <Routes location={location}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F6FAF8] text-slate-900">
      <Navigation />
      <div className="flex-1 w-full min-w-0 flex flex-col">
        <MobileHeader />
        <main className="flex-1 w-full min-w-0 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<RequireAuth><PageTransition><Home /></PageTransition></RequireAuth>} />
              <Route path="/reminders" element={<RequireAuth><PageTransition><Reminder /></PageTransition></RequireAuth>} />
              <Route path="/reminder" element={<Navigate to="/reminders" replace />} />
              <Route path="/add" element={<RequireAuth><PageTransition><AddMedicine /></PageTransition></RequireAuth>} />
              <Route path="/edit/:id" element={<RequireAuth><PageTransition><AddMedicine /></PageTransition></RequireAuth>} />
              <Route path="/prescriptions" element={<RequireAuth><PageTransition><Prescriptions /></PageTransition></RequireAuth>} />
              <Route path="/assistant" element={<RequireAuth><PageTransition><Assistant /></PageTransition></RequireAuth>} />
              <Route path="/caregivers" element={<RequireAuth><PageTransition><Caregivers /></PageTransition></RequireAuth>} />
              <Route path="/analytics" element={<RequireAuth><PageTransition><History /></PageTransition></RequireAuth>} />
              <Route path="/history" element={<Navigate to="/analytics" replace />} />
              <Route path="/profile" element={<RequireAuth><PageTransition><Profile /></PageTransition></RequireAuth>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <MedicineProvider>
      <AppContent />
    </MedicineProvider>
  );
}

export default App;
