import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  X,
  SkipForward,
  Plus,
  Clock,
  AlertTriangle,
  Flame,
  Activity,
  FileText,
  Sparkles,
  Users,
  Bell,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useMedicine } from '../context/MedicineContext';
import {
  BlurText,
  CountUp,
  SpotlightCard,
  AnimatedContent,
  CircularProgress,
  ShinyBadge,
} from '../components/reactbits';

const Home = () => {
  const {
    user,
    medicines,
    logs,
    prescriptions,
    analytics,
    notifications,
    unreadCount,
    logDose,
    refillMedicine,
    markNotificationRead,
    updateProfile,
  } = useMedicine();
  const [busyId, setBusyId] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const todayDay = new Date().getDay();
  // Expand today's scheduled doses per medicine + time slot (respecting custom daysOfWeek)
  const todayDoses = medicines
    .filter((med) => {
      const days = Array.isArray(med.daysOfWeek) && med.daysOfWeek.length > 0 ? med.daysOfWeek : [0, 1, 2, 3, 4, 5, 6];
      return days.includes(todayDay);
    })
    .flatMap((med) => {
    const times = Array.isArray(med.times) && med.times.length > 0 ? med.times : ['08:00'];
    return times.map((time) => {
      // logs are sorted newest-first, so find returns the latest status for this slot
      const matchLog = logs.find(
        (l) => l.medicineId === med.id && l.date === todayStr && (l.scheduledTime === time || times.length === 1)
      );
      return {
        key: `${med.id}-${time}`,
        medicine: med,
        time,
        status: matchLog?.status || 'pending',
      };
    });
  }).sort((a, b) => a.time.localeCompare(b.time));

  const nextUpcomingDose = todayDoses.find((d) => d.status === 'pending') || null;

  const takenCount = todayDoses.filter((d) => d.status === 'taken').length;
  const missedCount = todayDoses.filter((d) => d.status === 'missed').length;
  const skippedCount = todayDoses.filter((d) => d.status === 'skipped').length;
  const daily = {
    totalScheduled: todayDoses.length,
    taken: takenCount,
    missed: missedCount,
    skipped: skippedCount,
    completionPercent: todayDoses.length > 0 ? Math.round((takenCount / todayDoses.length) * 100) : 0,
  };

  const overall = analytics?.overall || { adherencePercent: 0, streak: 0 };
  const weeklyData = analytics?.weekly || [];
  const lowStockMeds = medicines.filter((m) => m.quantity <= (m.refillThreshold || 5));

  const handleAction = async (medId, status, time) => {
    setBusyId(`${medId}-${time}`);
    try {
      await logDose(medId, status, time);
    } finally {
      setBusyId('');
    }
  };

  const toggleEasyRead = async () => {
    try {
      await updateProfile({ largeTextMode: !user.largeTextMode });
    } catch {
      // ignore if offline
    }
  };

  return (
    <div className="hc-page">
      {/* Desktop Header (mobile uses compact Spotify-style sticky MobileHeader) */}
      <header className="hidden lg:flex items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{greeting}</span>
            <ShinyBadge>
              <Sparkles size={11} /> AI Care
            </ShinyBadge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            <BlurText text={user?.name || 'Welcome back'} />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <button
            onClick={toggleEasyRead}
            className={`hc-btn-secondary h-10 px-3 text-xs shrink-0 ${
              user?.largeTextMode ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : ''
            }`}
            title="Toggle larger text for easier reading"
          >
            {user?.largeTextMode ? 'A+ Easy: On' : 'A+ Easy Read'}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowNotifs((s) => !s)}
              className="hc-btn-secondary h-10 w-10 p-0 relative"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <>
                <div
                  className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px] z-40 sm:hidden"
                  onClick={() => setShowNotifs(false)}
                />
                <div className="fixed inset-x-3.5 top-20 sm:inset-x-auto sm:top-full sm:absolute sm:right-0 sm:mt-2 sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-3.5">
                  <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-100 mb-2">
                    <span className="text-sm font-semibold text-slate-900">Alerts & Notifications</span>
                    <button
                      onClick={() => setShowNotifs(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                      aria-label="Close notifications"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-6">You are all caught up.</p>
                  ) : (
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => !n.read && markNotificationRead(n.id)}
                          className={`w-full text-left p-3 rounded-xl text-xs transition-colors cursor-pointer break-words ${
                            n.read ? 'bg-slate-50 text-slate-500' : 'bg-emerald-50/70 text-slate-800 border border-emerald-100'
                          }`}
                        >
                          <div className="font-semibold text-slate-900">{n.title}</div>
                          <div className="mt-0.5 text-slate-600 leading-relaxed">{n.message}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <Link to="/add" className="hc-btn-primary h-10 px-4 shadow-sm shadow-emerald-600/20">
            <Plus size={16} />
            <span>Add Medicine</span>
          </Link>
        </div>
      </header>

      {/* Low Stock Alerts */}
      {lowStockMeds.length > 0 && (
        <AnimatedContent delay={0.04} className="mb-5 space-y-2.5">
          {lowStockMeds.map((med) => (
            <div
              key={med.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-amber-50 border border-amber-200 rounded-2xl shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Low stock: {med.name} ({med.dosage})
                  </p>
                  <p className="text-xs text-amber-800 mt-0.5">
                    {med.quantity} doses left (alert at {med.refillThreshold}). Schedule a refill soon.
                  </p>
                </div>
              </div>
              <button
                onClick={() => refillMedicine(med.id)}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw size={13} />
                Mark Refilled
              </button>
            </div>
          ))}
        </AnimatedContent>
      )}

      {/* Signature Emerald Hero Adherence Card */}
      <AnimatedContent delay={0.08} className="mb-5">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 text-white p-5 sm:p-7 shadow-[0_14px_34px_-12px_rgba(5,150,105,0.45)]">
          {/* Subtle mint highlight glow inside hero */}
          <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-emerald-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-teal-300/20 blur-3xl" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <CircularProgress value={daily.completionPercent} size={96} strokeWidth={9}>
                <div className="flex flex-col items-center justify-center leading-none">
                  <CountUp to={daily.completionPercent} suffix="%" className="text-[20px] font-bold text-white tabular-nums" />
                  <span className="text-[10px] text-emerald-100 mt-1 font-medium tracking-wide">Today</span>
                </div>
              </CircularProgress>

              <div className="min-w-0">
                <ShinyBadge variant="light" className="mb-2">
                  <ShieldCheck size={11} /> Daily Adherence
                </ShinyBadge>
                <h2 className="text-xl sm:text-2xl font-bold leading-tight">
                  {daily.taken} of {daily.totalScheduled} doses taken
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                  {daily.totalScheduled - daily.taken === 0 && daily.totalScheduled > 0
                    ? 'All medications completed for today. Great consistency!'
                    : `Missed: ${daily.missed}  •  Skipped: ${daily.skipped}  •  ${prescriptions.length} Active Rx`}
                </p>
              </div>
            </div>

            {nextUpcomingDose && (
              <div className="sm:max-w-[260px] w-full bg-white/14 backdrop-blur-md border border-white/20 rounded-2xl p-3.5">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-emerald-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse" />
                  Next Dose • {nextUpcomingDose.time}
                </div>
                <div className="text-sm font-bold text-white truncate mt-1">
                  {nextUpcomingDose.medicine.name} ({nextUpcomingDose.medicine.dosage})
                </div>
                <button
                  onClick={() => handleAction(nextUpcomingDose.medicine.id, 'taken', nextUpcomingDose.time)}
                  disabled={busyId === nextUpcomingDose.key}
                  className="mt-2.5 w-full h-9 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Check size={14} strokeWidth={2.5} /> Mark as Taken
                </button>
              </div>
            )}
          </div>
        </div>
      </AnimatedContent>

      {/* Secondary KPI Row */}
      <AnimatedContent delay={0.12} className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
        <SpotlightCard className="p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">Streak</span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Flame size={15} />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <CountUp to={overall.streak} className="text-xl sm:text-3xl font-bold text-slate-900" />
            <span className="text-[11px] sm:text-xs text-slate-500">days</span>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">Overall</span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Activity size={15} />
            </span>
          </div>
          <div className="mt-2">
            <CountUp to={overall.adherencePercent} suffix="%" className="text-xl sm:text-3xl font-bold text-slate-900" />
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500">Active Rx</span>
            <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <FileText size={15} />
            </span>
          </div>
          <div className="mt-2">
            <CountUp to={prescriptions.length} className="text-xl sm:text-3xl font-bold text-slate-900" />
          </div>
        </SpotlightCard>
      </AnimatedContent>

      {/* Main Grid: Timeline Schedule + Weekly Chart & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Today’s Medication Timeline</h2>
            <Link to="/reminders" className="text-sm font-medium text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1">
              Full schedule <ChevronRight size={15} />
            </Link>
          </div>

          {todayDoses.length === 0 ? (
            <SpotlightCard className="text-center py-12 px-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <Clock size={24} />
              </div>
              <h3 className="text-base font-semibold text-slate-900">No medications scheduled yet</h3>
              <p className="text-sm text-slate-500 mt-1 mb-5">
                Add your first medicine or upload a prescription to create reminders automatically.
              </p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <Link to="/add" className="hc-btn-primary">
                  <Plus size={16} /> Add Medicine
                </Link>
                <Link to="/prescriptions" className="hc-btn-secondary">
                  <FileText size={16} /> Upload Prescription
                </Link>
              </div>
            </SpotlightCard>
          ) : (
            <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-[9px] before:top-4 before:bottom-4 before:w-0.5 before:bg-emerald-200/80">
              {todayDoses.map((item, idx) => {
                const isTaken = item.status === 'taken';
                const isMissed = item.status === 'missed';
                const isSkipped = item.status === 'skipped';
                const isNext = nextUpcomingDose?.key === item.key;
                const isBusy = busyId === item.key;

                return (
                  <AnimatedContent key={item.key} delay={0.05 * Math.min(idx, 6)} className="relative">
                    {/* Timeline Node Dot */}
                    <span
                      className={`absolute -left-6 top-5 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
                        isTaken
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : isMissed
                          ? 'bg-red-500 border-red-500 text-white'
                          : isSkipped
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : isNext
                          ? 'bg-white border-emerald-600 ring-4 ring-emerald-100'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {isTaken && <Check size={11} strokeWidth={3} />}
                      {isMissed && <X size={11} strokeWidth={3} />}
                    </span>

                    <SpotlightCard
                      className={`p-4 sm:p-5 ${
                        isTaken
                          ? 'bg-emerald-50/45 border-emerald-200'
                          : isMissed
                          ? 'bg-red-50/40 border-red-200'
                          : isNext
                          ? 'border-emerald-400 shadow-[0_6px_24px_-8px_rgba(5,150,105,0.22)]'
                          : ''
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg">
                              {item.time}
                            </span>
                            <h3 className={`font-bold text-base text-slate-900 ${isTaken ? 'line-through text-slate-500' : ''}`}>
                              {item.medicine.name}
                            </h3>
                            <span className="hc-badge-slate">{item.medicine.dosage}</span>
                            {isTaken && <span className="hc-badge-emerald">Taken</span>}
                            {isMissed && <span className="hc-badge-red">Missed</span>}
                            {isSkipped && <span className="hc-badge-amber">Skipped</span>}
                            {isNext && <span className="hc-badge-emerald">Up next</span>}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                            {item.medicine.frequency}
                            {item.medicine.instructions ? ` • ${item.medicine.instructions}` : ''}
                          </p>
                        </div>

                        {item.status === 'pending' ? (
                          <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 w-full sm:w-auto shrink-0">
                            <button
                              disabled={isBusy}
                              onClick={() => handleAction(item.medicine.id, 'taken', item.time)}
                              className="hc-btn-primary h-10 px-2.5 sm:px-3.5 text-xs w-full sm:w-auto"
                            >
                              <Check size={14} /> Taken
                            </button>
                            <button
                              disabled={isBusy}
                              onClick={() => handleAction(item.medicine.id, 'skipped', item.time)}
                              className="hc-btn-secondary h-10 px-2.5 sm:px-3 text-xs w-full sm:w-auto"
                            >
                              <SkipForward size={14} /> Skip
                            </button>
                            <button
                              disabled={isBusy}
                              onClick={() => handleAction(item.medicine.id, 'missed', item.time)}
                              className="hc-btn-danger h-10 px-2.5 sm:px-3 text-xs w-full sm:w-auto"
                            >
                              <X size={14} /> Missed
                            </button>
                          </div>
                        ) : (
                          <Link
                            to={`/edit/${item.medicine.id}`}
                            className="text-xs font-medium text-slate-500 hover:text-emerald-700 shrink-0"
                          >
                            Edit
                          </Link>
                        )}
                      </div>
                    </SpotlightCard>
                  </AnimatedContent>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Sidebar: Weekly Chart + Quick Actions */}
        <aside className="space-y-6">
          <SpotlightCard className="p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">7-Day Adherence</h3>
              <Link to="/analytics" className="text-xs font-medium text-emerald-700 hover:underline">
                Details
              </Link>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Adherence']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="adherence" radius={[8, 8, 0, 0]} maxBarSize={28}>
                    {weeklyData.map((entry, idx) => (
                      <Cell key={entry.date || idx} fill={entry.adherence >= 80 ? '#059669' : entry.adherence > 0 ? '#34D399' : '#E2E8F0'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-4 sm:p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Quick Actions</h3>
            <div className="space-y-2.5">
              <Link to="/prescriptions" className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/40 border border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0 shadow-xs">
                  <FileText size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900">Upload Prescription</div>
                  <div className="text-xs text-slate-500">OCR scan & AI safety review</div>
                </div>
                <ChevronRight size={16} className="text-emerald-600" />
              </Link>

              <Link to="/assistant" className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 border border-slate-200 flex items-center justify-center shrink-0 shadow-xs">
                  <Sparkles size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900">AI Medicine Assistant</div>
                  <div className="text-xs text-slate-500">Ask in English or Tamil</div>
                </div>
                <ChevronRight size={16} className="text-slate-400" />
              </Link>

              <Link to="/caregivers" className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 border border-slate-200 flex items-center justify-center shrink-0 shadow-xs">
                  <Users size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900">Caregiver Access</div>
                  <div className="text-xs text-slate-500">Manage consent & alerts</div>
                </div>
                <ChevronRight size={16} className="text-slate-400" />
              </Link>
            </div>
          </SpotlightCard>
        </aside>
      </div>
    </div>
  );
};

export default Home;
