import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Download, Check, X, SkipForward, Activity, Calendar, Flame, Copy, CheckCircle2 } from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { BlurText, CountUp, SpotlightCard, AnimatedContent } from '../components/reactbits';

const History = () => {
  const { analytics, logs, medicines, user } = useMedicine();
  const [reportText, setReportText] = useState('');
  const [copied, setCopied] = useState(false);

  const daily = analytics?.daily || { completionPercent: 0, taken: 0, totalScheduled: 0, missed: 0, skipped: 0 };
  const overall = analytics?.overall || { totalTaken: 0, totalMissed: 0, totalSkipped: 0, adherencePercent: 0, streak: 0 };
  const weekly = analytics?.weekly || [];
  const monthly = analytics?.monthly || [];
  const byMedicine = analytics?.byMedicine || [];

  const handleExportReport = () => {
    const title = `Dosyn Medication Adherence Report (${new Date().toISOString().slice(0, 10)})`;
    const lines = [
      title,
      `Patient: ${user?.name || 'Patient'} (${user?.email || ''})`,
      `Generated: ${new Date().toLocaleString()}`,
      ``,
      `SUMMARY`,
      `Daily Completion: ${daily.completionPercent}% (${daily.taken}/${daily.totalScheduled})`,
      `Overall Adherence: ${overall.adherencePercent}%`,
      `Total Taken: ${overall.totalTaken}`,
      `Total Missed: ${overall.totalMissed}`,
      `Total Skipped: ${overall.totalSkipped}`,
      `Current Streak: ${overall.streak} days`,
      ``,
      `PER-MEDICATION BREAKDOWN`,
      ...(byMedicine.length > 0
        ? byMedicine.map(
            (m) => `- ${m.name} (${m.dosage}): ${m.adherence}% adherence (Taken: ${m.taken}, Missed: ${m.missed}, Skipped: ${m.skipped}, Stock: ${m.quantity})`
          )
        : ['- No medications recorded yet.']),
    ];
    const text = lines.join('\n');
    setReportText(text);

    // Native Android Share/Save sheet inside the APK (since WebView blocks blob downloads)
    if (window.DosynShare?.shareReport) {
      window.DosynShare.shareReport(title, text);
      return;
    }

    // Desktop browser download
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Dosyn_Report_${new Date().toISOString().slice(0, 10)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // modal preview still shown below
    }
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="hc-page">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            <BlurText text="Health Analytics & Reports" />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time daily, weekly, and monthly medication activity summaries
          </p>
        </div>

        <button onClick={handleExportReport} className="hc-btn-secondary h-10 px-4">
          <Download size={16} />
          <span>Export Report</span>
        </button>
      </header>

      {reportText && (
        <div className="hc-card mb-6 bg-emerald-50/60 border-emerald-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Report Generated
            </span>
            <div className="flex items-center gap-2">
              <button onClick={handleCopyReport} className="hc-btn-secondary h-8 px-3 text-xs">
                <Copy size={13} /> {copied ? 'Copied!' : 'Copy'}
              </button>
              <button onClick={() => setReportText('')} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={16} />
              </button>
            </div>
          </div>
          <pre className="text-xs text-slate-700 bg-white border border-emerald-100 rounded-xl p-3 overflow-x-auto whitespace-pre-wrap font-mono">
            {reportText}
          </pre>
        </div>
      )}

      {/* Summary KPI Row */}
      <AnimatedContent delay={0.05} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <SpotlightCard className="p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Today</p>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-700 mt-1">
            <CountUp to={daily.completionPercent} suffix="%" />
          </div>
          <p className="text-xs text-slate-500 mt-1">{daily.taken} of {daily.totalScheduled} doses</p>
        </SpotlightCard>
        <SpotlightCard className="p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Overall</p>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            <CountUp to={overall.adherencePercent} suffix="%" />
          </div>
          <p className="text-xs text-slate-500 mt-1">{overall.totalTaken} doses taken</p>
        </SpotlightCard>
        <SpotlightCard className="p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Missed Doses</p>
          <div className="text-2xl sm:text-3xl font-bold text-red-600 mt-1">
            <CountUp to={overall.totalMissed} />
          </div>
          <p className="text-xs text-slate-500 mt-1">{overall.totalSkipped} skipped</p>
        </SpotlightCard>
        <SpotlightCard className="p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <Flame size={13} className="text-emerald-600" /> Streak
          </p>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            <CountUp to={overall.streak} />
          </div>
          <p className="text-xs text-slate-500 mt-1">Consecutive days</p>
        </SpotlightCard>
      </AnimatedContent>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="hc-card">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Activity size={16} className="text-emerald-600" />
            Weekly Adherence Trend (%)
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekly}>
                <defs>
                  <linearGradient id="dmGreenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Adherence']}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '10px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="adherence" stroke="#059669" strokeWidth={2.5} fill="url(#dmGreenGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="hc-card">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Calendar size={16} className="text-emerald-600" />
            Monthly Dose Outcomes
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="taken" stackId="a" fill="#059669" name="Taken" maxBarSize={36} />
                <Bar dataKey="skipped" stackId="a" fill="#D97706" name="Skipped" maxBarSize={36} />
                <Bar dataKey="missed" stackId="a" fill="#DC2626" radius={[6, 6, 0, 0]} name="Missed" maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-5 mt-3 text-xs text-slate-600">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" /> Taken</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-600" /> Skipped</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-red-600" /> Missed</span>
          </div>
        </div>
      </div>

      {/* Per-Medication Table */}
      <div className="hc-card mb-6 overflow-x-auto">
        <h2 className="text-sm font-bold text-slate-900 mb-4">Medication Adherence Breakdown</h2>
        {byMedicine.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No medications tracked yet.</p>
        ) : (
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Medication</th>
                <th className="py-2.5 px-3">Adherence</th>
                <th className="py-2.5 px-3">Taken</th>
                <th className="py-2.5 px-3">Missed</th>
                <th className="py-2.5 px-3">Skipped</th>
                <th className="py-2.5 pl-3 text-right">Stock</th>
              </tr>
            </thead>
            <tbody>
              {byMedicine.map((m) => (
                <tr key={m.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.dosage}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${m.adherence}%` }} />
                      </div>
                      <span className="font-semibold text-slate-800">{m.adherence}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-emerald-700 font-medium">{m.taken}</td>
                  <td className="py-3 px-3 text-red-600 font-medium">{m.missed}</td>
                  <td className="py-3 px-3 text-amber-700 font-medium">{m.skipped}</td>
                  <td className="py-3 pl-3 text-right">
                    <span className={m.quantity <= m.refillThreshold ? 'hc-badge-amber' : 'hc-badge-slate'}>
                      {m.quantity} left
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Recent Logs */}
      <div className="hc-card">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Recent Medication History</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No dose logs recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.slice(0, 15).map((log) => {
              const med = medicines.find((m) => m.id === log.medicineId);
              return (
                <div key={log.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        log.status === 'taken'
                          ? 'bg-emerald-50 text-emerald-700'
                          : log.status === 'missed'
                          ? 'bg-red-50 text-red-600'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {log.status === 'taken' ? <Check size={15} /> : log.status === 'missed' ? <X size={15} /> : <SkipForward size={14} />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {med ? `${med.name} (${med.dosage})` : 'Medication'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(log.timestamp).toLocaleString()}
                        {log.notes ? ` • ${log.notes}` : ''}
                      </div>
                    </div>
                  </div>
                  <span
                    className={
                      log.status === 'taken'
                        ? 'hc-badge-emerald'
                        : log.status === 'missed'
                        ? 'hc-badge-red'
                        : 'hc-badge-amber'
                    }
                  >
                    {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
