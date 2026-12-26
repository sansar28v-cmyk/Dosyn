import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Clock,
  FileText,
  Sparkles,
  Users,
  BarChart3,
  UserCircle,
  LogOut,
  Plus,
  Bell,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/reminders', label: 'My Medications & Reminders', shortLabel: 'Reminders', icon: Clock },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/prescriptions', label: 'Prescriptions & Analysis', shortLabel: 'Prescriptions', icon: FileText },
      { to: '/assistant', label: 'AI Medicine Assistant', shortLabel: 'AI Assistant', icon: Sparkles },
    ],
  },
  {
    label: 'Care & Insights',
    items: [
      { to: '/caregivers', label: 'Caregivers', icon: Users },
      { to: '/analytics', label: 'Health Analytics', shortLabel: 'Analytics', icon: BarChart3 },
      { to: '/profile', label: 'Settings', icon: UserCircle },
    ],
  },
];

const Navigation = () => {
  const { user, logout, unreadCount } = useMedicine();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Desktop Expandable Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 bg-white border-r border-slate-200/90 h-screen sticky top-0 transition-[width] duration-300 ease-out ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-64'
        }`}
      >
        <div className={`p-4 flex items-center ${collapsed ? 'justify-center' : 'justify-between'} border-b border-slate-100`}>
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/dosyn-logo.png"
              alt="Dosyn logo"
              className="w-9 h-9 object-contain shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-bold text-slate-900 text-lg leading-tight tracking-tight">Dosyn</div>
                <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                  <ShieldCheck size={11} /> AI Medication Care
                </div>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={16} />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              onClick={() => setCollapsed(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen size={16} />
            </button>
          </div>
        )}

        <nav className="flex-1 p-3 space-y-5 overflow-y-auto custom-scrollbar" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map(({ to, label, shortLabel, icon: Icon, end }) => {
                  const active = end ? location.pathname === to : location.pathname.startsWith(to);
                  return (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      title={label}
                      className={`relative flex items-center ${
                        collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                      } py-2.5 rounded-xl text-sm font-medium transition-colors group ${
                        active ? 'text-emerald-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="dm-sidebar-active"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 bg-emerald-50 border border-emerald-200/80 rounded-xl"
                        />
                      )}
                      <Icon
                        size={18}
                        strokeWidth={2}
                        className={`relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                          active ? 'text-emerald-600' : 'text-slate-500 group-hover:text-slate-800'
                        }`}
                      />
                      {!collapsed && (
                        <span className="relative z-10 truncate">{shortLabel || label}</span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-slate-100">
            <NavLink
              to="/add"
              title="Add Medicine"
              className={`flex items-center justify-center ${
                collapsed ? 'h-10 w-10 mx-auto px-0' : 'gap-2 h-10 px-3'
              } rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-sm shadow-emerald-600/20`}
            >
              <Plus size={18} />
              {!collapsed && <span>Add Medicine</span>}
            </NavLink>
          </div>
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-1.5">
          <NavLink
            to="/profile"
            className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3 px-2.5'} py-2 rounded-xl hover:bg-slate-50 transition-colors`}
            title={user?.name || 'Account'}
          >
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold text-sm shrink-0">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-900 truncate">{user?.name || 'Account'}</div>
                <div className="text-xs text-slate-500 capitalize flex items-center gap-1.5">
                  {user?.role || 'patient'}
                  {unreadCount > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-700 font-medium">
                      • <Bell size={10} /> {unreadCount}
                    </span>
                  )}
                </div>
              </div>
            )}
          </NavLink>

          <button
            onClick={handleLogout}
            title="Sign out"
            className={`w-full flex items-center ${
              collapsed ? 'justify-center' : 'gap-3 px-3'
            } py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 px-1.5 pb-[env(safe-area-inset-bottom)]"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 gap-0.5 py-1.5 max-w-lg mx-auto">
          {[
            { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
            { to: '/reminders', label: 'Schedule', icon: Clock },
            { to: '/prescriptions', label: 'Rx', icon: FileText },
            { to: '/assistant', label: 'AI Help', icon: Sparkles },
            { to: '/profile', label: 'More', icon: UserCircle },
          ].map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-medium transition-colors ${
                  isActive ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <Icon size={20} strokeWidth={2} />
              <span className="mt-0.5 truncate">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
};

export default Navigation;
