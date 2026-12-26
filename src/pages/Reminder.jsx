import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Clock,
  Check,
  X,
  SkipForward,
  Edit3,
  Trash2,
  Bell,
  BellOff,
  Calendar,
  Pill,
  RefreshCw,
} from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { BlurText, SpotlightCard } from '../components/reactbits';
import { scheduleTestAlarm } from '../lib/notifications';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Reminder = () => {
  const { medicines, logs, logDose, updateMedicine, deleteMedicine, refillMedicine } = useMedicine();
  const [view, setView] = useState('daily'); // 'daily' | 'weekly'
  const [deletingId, setDeletingId] = useState(null);
  const [testStatus, setTestStatus] = useState('');

  const handleTestAlarm = async () => {
    setTestStatus('Alarm set! Close the app — it will alert in 5 seconds.');
    const res = await scheduleTestAlarm();
    if (!res.ok) setTestStatus(res.message || 'Could not set test alarm.');
    setTimeout(() => setTestStatus(''), 6000);
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  const getStatusForToday = (medId, time) => {
    const match = logs.find(
      (l) => l.medicineId === medId && l.date === todayStr && l.scheduledTime === time
    );
    if (match) return match.status;
    const anyToday = logs.find((l) => l.medicineId === medId && l.date === todayStr);
    return anyToday?.status || 'pending';
  };

  const toggleReminder = async (med) => {
    await updateMedicine(med.id, { reminderEnabled: !med.reminderEnabled });
  };

  const handleDelete = async (id) => {
    await deleteMedicine(id);
    setDeletingId(null);
  };

  // Build 7-day weekly grid
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      dateStr: d.toISOString().slice(0, 10),
      dayName: DAYS[d.getDay()],
      dayNum: d.getDate(),
      isToday: d.toISOString().slice(0, 10) === todayStr,
    };
  });

  return (
    <div className="hc-page">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            <BlurText text="Medication Reminders" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Daily & weekly schedules, dose tracking, and refill inventory
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleTestAlarm}
            className="hc-btn-secondary h-10 px-3 text-xs border-emerald-200 text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100"
            title="Test ringing alarm in 5 seconds"
          >
            <Bell size={14} /> Test Alarm
          </button>
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setView('daily')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                view === 'daily' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setView('weekly')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                view === 'weekly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Weekly
            </button>
          </div>
          <Link to="/add" className="hc-btn-primary h-10 px-4">
            <Plus size={16} /> Add
          </Link>
        </div>
      </header>

      {testStatus && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          {testStatus}
        </div>
      )}

      {medicines.length === 0 ? (
        <div className="hc-card text-center py-14">
          <Pill size={28} className="mx-auto text-slate-300 mb-3" />
          <h2 className="text-base font-semibold text-slate-900">No medication schedules configured</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            Create your first schedule to track doses and receive timely reminders.
          </p>
          <Link to="/add" className="hc-btn-primary">
            <Plus size={16} /> Create Schedule
          </Link>
        </div>
      ) : view === 'daily' ? (
        <div className="space-y-4">
          {medicines.map((med) => {
            const times = Array.isArray(med.times) && med.times.length > 0 ? med.times : ['08:00'];
            const lowStock = med.quantity <= (med.refillThreshold || 5);

            return (
              <div key={med.id} className="hc-card">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-bold text-slate-900">{med.name}</h2>
                      <span className="hc-badge-emerald">{med.dosage}</span>
                      {med.isLongTerm && <span className="hc-badge-slate">Long-term</span>}
                      {lowStock && <span className="hc-badge-amber">Low stock: {med.quantity} left</span>}
                    </div>
                    <p className="text-sm text-slate-600 mt-1">
                      {med.frequency}
                      {Array.isArray(med.daysOfWeek) && med.daysOfWeek.length > 0 && med.daysOfWeek.length < 7
                        ? ` (${med.daysOfWeek.map((d) => DAYS[d]).join(', ')})`
                        : ''}
                      {' '}• Duration: {med.duration || 'Ongoing'}
                      {med.category ? ` • ${med.category}` : ''}
                    </p>
                    {med.instructions && (
                      <p className="text-sm text-slate-500 mt-1">{med.instructions}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      onClick={() => toggleReminder(med)}
                      className={`hc-btn-secondary h-9 px-3 text-xs ${
                        med.reminderEnabled ? 'text-emerald-700 border-emerald-200 bg-emerald-50/50' : 'text-slate-500'
                      }`}
                      title={med.reminderEnabled ? 'Reminders on' : 'Reminders muted'}
                    >
                      {med.reminderEnabled ? <Bell size={14} /> : <BellOff size={14} />}
                      {med.reminderEnabled ? 'On' : 'Muted'}
                    </button>
                    {lowStock && (
                      <button
                        onClick={() => refillMedicine(med.id)}
                        className="hc-btn-secondary h-9 px-3 text-xs text-amber-800 border-amber-300 bg-amber-50"
                      >
                        <RefreshCw size={13} /> Refill
                      </button>
                    )}
                    <Link to={`/edit/${med.id}`} className="hc-btn-secondary h-9 w-9 p-0" aria-label="Edit medicine">
                      <Edit3 size={15} />
                    </Link>
                    {deletingId === med.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleDelete(med.id)}
                          className="h-9 px-3 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeletingId(null)}
                          className="h-9 px-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeletingId(med.id)}
                        className="hc-btn-danger h-9 w-9 p-0"
                        aria-label="Delete medicine"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {times.map((time) => {
                    const status = getStatusForToday(med.id, time);
                    return (
                      <div
                        key={time}
                        className={`flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl border ${
                          status === 'taken'
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : status === 'missed'
                            ? 'bg-red-50/50 border-red-200'
                            : status === 'skipped'
                            ? 'bg-amber-50/50 border-amber-200'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Clock size={16} className="text-slate-500" />
                          <span className="font-semibold text-sm text-slate-900">{time}</span>
                          {status !== 'pending' && (
                            <span
                              className={
                                status === 'taken'
                                  ? 'hc-badge-emerald'
                                  : status === 'missed'
                                  ? 'hc-badge-red'
                                  : 'hc-badge-amber'
                              }
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => logDose(med.id, 'taken', time)}
                            className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check size={13} /> Take
                          </button>
                          <button
                            onClick={() => logDose(med.id, 'skipped', time)}
                            className="h-8 px-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs inline-flex items-center gap-1 cursor-pointer"
                            title="Skip dose"
                          >
                            <SkipForward size={13} />
                          </button>
                          <button
                            onClick={() => logDose(med.id, 'missed', time)}
                            className="h-8 px-2 rounded-lg bg-white border border-red-200 hover:bg-red-50 text-red-600 text-xs inline-flex items-center gap-1 cursor-pointer"
                            title="Mark missed"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="hc-card overflow-x-auto">
          <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-slate-900">
            <Calendar size={16} className="text-emerald-600" />
            <span>Last 7 Days Schedule Matrix</span>
          </div>
          <table className="w-full min-w-[600px] border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left text-xs font-semibold text-slate-500 uppercase py-3 pr-4">Medication</th>
                {weekDates.map((d) => (
                  <th
                    key={d.dateStr}
                    className={`text-center text-xs font-semibold py-3 px-2 ${
                      d.isToday ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    <div>{d.dayName}</div>
                    <div className={`text-sm mt-0.5 ${d.isToday ? 'font-bold' : ''}`}>{d.dayNum}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {medicines.map((med) => (
                <tr key={med.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-sm text-slate-900">{med.name}</div>
                    <div className="text-xs text-slate-500">{med.dosage} • {med.frequency}</div>
                  </td>
                  {weekDates.map((d) => {
                    const dayLogs = logs.filter((l) => l.medicineId === med.id && l.date === d.dateStr);
                    const hasMissed = dayLogs.some((l) => l.status === 'missed');
                    const hasTaken = dayLogs.some((l) => l.status === 'taken');
                    const hasSkipped = dayLogs.some((l) => l.status === 'skipped');
                    return (
                      <td key={d.dateStr} className="text-center py-3 px-2">
                        {hasMissed ? (
                          <span className="inline-flex w-8 h-8 rounded-full bg-red-50 text-red-600 border border-red-200 items-center justify-center" title="Missed">
                            <X size={15} />
                          </span>
                        ) : hasTaken ? (
                          <span className="inline-flex w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 items-center justify-center" title="Taken">
                            <Check size={15} strokeWidth={2.5} />
                          </span>
                        ) : hasSkipped ? (
                          <span className="inline-flex w-8 h-8 rounded-full bg-amber-50 text-amber-700 border border-amber-200 items-center justify-center" title="Skipped">
                            <SkipForward size={14} />
                          </span>
                        ) : (
                          <span className="inline-flex w-8 h-8 rounded-full bg-slate-50 text-slate-300 border border-slate-100 items-center justify-center">
                            –
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Reminder;
