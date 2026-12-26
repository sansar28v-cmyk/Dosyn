import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Plus, Bell } from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';

const PAGE_TITLES = {
  '/': 'Dosyn',
  '/reminders': 'Reminders',
  '/add': 'Add Medicine',
  '/prescriptions': 'Prescriptions',
  '/assistant': 'AI Assistant',
  '/caregivers': 'Caregivers',
  '/analytics': 'Analytics',
  '/profile': 'Settings',
};

const FILTER_PILLS = [
  { to: '/', label: 'All', end: true },
  { to: '/reminders', label: 'Reminders' },
  { to: '/prescriptions', label: 'Rx' },
  { to: '/assistant', label: 'AI Help' },
  { to: '/caregivers', label: 'Care' },
  { to: '/analytics', label: 'Analytics' },
];

/**
 * Spotify-inspired compact sticky mobile header optimized for iPhone SE (375px+).
 * Generous vertical height prevents descender clipping (y, g, p) and pill truncation.
 */
const MobileHeader = () => {
  const { user, unreadCount } = useMedicine();
  const location = useLocation();

  const title = location.pathname.startsWith('/edit/')
    ? 'Edit Medicine'
    : PAGE_TITLES[location.pathname] || 'Dosyn';

  return (
    <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 w-full">
      {/* Row 1: Avatar + Page Title + Action Icons */}
      <div className="flex items-center justify-between gap-3 px-4 h-16">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link
            to="/profile"
            aria-label="Profile & settings"
            className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden shadow-xs"
          >
            {location.pathname === '/' ? (
              <img
                src="/dosyn-logo.png"
                alt="Dosyn"
                className="w-full h-full object-contain bg-white p-1"
              />
            ) : (
              (user?.name || 'D').charAt(0).toUpperCase()
            )}
          </Link>
          <h1 className="text-[21px] font-bold text-slate-900 tracking-tight leading-normal py-0.5 whitespace-nowrap">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Link
            to="/reminders"
            aria-label="Reminders & alerts"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <Bell size={20} strokeWidth={2} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-600 ring-2 ring-white" />
            )}
          </Link>
          <Link
            to="/add"
            aria-label="Add medication"
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <Plus size={22} strokeWidth={2.2} />
          </Link>
        </div>
      </div>

      {/* Row 2: Spacious horizontal pill switcher */}
      <div className="flex flex-nowrap items-center gap-2 px-4 pt-0.5 pb-3.5 overflow-x-auto no-scrollbar">
        {FILTER_PILLS.map((pill) => (
          <NavLink
            key={pill.to}
            to={pill.to}
            end={pill.end}
            className={({ isActive }) =>
              `shrink-0 min-w-fit h-9 px-4 rounded-full text-[13px] font-semibold inline-flex items-center justify-center whitespace-nowrap leading-normal transition-colors ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`
            }
          >
            {pill.label}
          </NavLink>
        ))}
      </div>
    </header>
  );
};

export default MobileHeader;
