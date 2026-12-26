import React, { useEffect, useState, useCallback } from 'react';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Bell,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Phone,
  Pill,
  X,
  RefreshCw,
} from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { apiFetch } from '../lib/api';
import { BlurText } from '../components/reactbits';

const Caregivers = () => {
  const { user, notifications, markNotificationRead } = useMedicine();
  const [loading, setLoading] = useState(true);
  const [caregivers, setCaregivers] = useState([]);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Invite caregiver form (patient only)
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('Family Caregiver');
  const [consentGranted, setConsentGranted] = useState(false);
  const [missedDoseAlerts, setMissedDoseAlerts] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Caregiver link-patient-by-email form
  const [patientEmailInput, setPatientEmailInput] = useState('');
  const [patientRelInput, setPatientRelInput] = useState('Family Caregiver');

  const handleLinkPatient = async (e) => {
    e.preventDefault();
    if (!patientEmailInput.trim()) return;
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await apiFetch('/api/caregivers', {
        method: 'POST',
        body: JSON.stringify({
          email: patientEmailInput.trim(),
          relationship: patientRelInput,
        }),
      });
      setPatientEmailInput('');
      await loadData();
      setNotice('Patient email synced! Details appear automatically once the patient account exists.');
    } catch (err) {
      setError(err.message || 'Could not link patient email.');
    } finally {
      setSubmitting(false);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/caregivers');
      if (res.role === 'caregiver') setPatients(res.patients || []);
      else setCaregivers(res.caregivers || []);
    } catch (err) {
      setError(err.message || 'Unable to load caregiver details.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!consentGranted) {
      setError('Please check the consent box to authorize sharing your medication information.');
      return;
    }
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await apiFetch('/api/caregivers', {
        method: 'POST',
        body: JSON.stringify({
          email,
          name,
          relationship,
          consentGranted,
          missedDoseAlerts,
        }),
      });
      setEmail('');
      setName('');
      setRelationship('Family Caregiver');
      setConsentGranted(false);
      setMissedDoseAlerts(true);
      await loadData();
      setNotice('Caregiver authorized successfully. You can update or revoke consent at any time.');
    } catch (err) {
      setError(err.message || 'Failed to add caregiver.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSetting = async (cg, field) => {
    try {
      await apiFetch(`/api/caregivers/${cg.id}`, {
        method: 'PUT',
        body: JSON.stringify({ [field]: !cg[field] }),
      });
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not update setting.');
    }
  };

  const revokeAccess = async (id) => {
    try {
      await apiFetch(`/api/caregivers/${id}`, { method: 'DELETE' });
      await loadData();
      setNotice('Caregiver access revoked.');
    } catch (err) {
      setError(err.message || 'Could not revoke access.');
    }
  };

  const missedAlerts = notifications.filter((n) => n.type === 'missed_dose');

  return (
    <div className="hc-page">
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            <BlurText text={user?.role === 'caregiver' ? 'Caregiver Monitoring Portal' : 'Caregivers & Consent'} />
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {user?.role === 'caregiver'
              ? 'View live medication adherence and missed-dose alerts synced with your patient'
              : 'Grant or revoke explicit consent for trusted family members to monitor your medication adherence'}
          </p>
        </div>
        <button
          onClick={loadData}
          className="hc-btn-secondary h-9 px-3 text-xs shrink-0"
          title="Refresh synced data"
        >
          <RefreshCw size={14} /> Sync
        </button>
      </header>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertTriangle size={16} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError('')} className="cursor-pointer"><X size={15} /></button>
        </div>
      )}

      {notice && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span className="flex-1">{notice}</span>
          <button onClick={() => setNotice('')} className="cursor-pointer"><X size={15} /></button>
        </div>
      )}

      {loading ? (
        <div className="hc-card py-16 text-center text-sm text-slate-500">Loading caregiver portal…</div>
      ) : user?.role === 'caregiver' ? (
        /* CAREGIVER DASHBOARD */
        <div className="space-y-6">
          {/* Link Patient by Email (bidirectional sync) */}
          <form onSubmit={handleLinkPatient} className="hc-card flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1 min-w-0">
              <label className="hc-label" htmlFor="link-patient-email">Link Patient by Email</label>
              <input
                id="link-patient-email"
                type="email"
                required
                className="hc-input"
                placeholder="patient@example.com"
                value={patientEmailInput}
                onChange={(e) => setPatientEmailInput(e.target.value)}
              />
            </div>
            <div className="sm:w-44">
              <label className="hc-label" htmlFor="link-patient-rel">Relationship</label>
              <select
                id="link-patient-rel"
                className="hc-input"
                value={patientRelInput}
                onChange={(e) => setPatientRelInput(e.target.value)}
              >
                <option>Daughter</option>
                <option>Son</option>
                <option>Spouse</option>
                <option>Family Caregiver</option>
                <option>Nurse / Caretaker</option>
              </select>
            </div>
            <button type="submit" disabled={submitting} className="hc-btn-primary h-11 px-4 shrink-0">
              <UserPlus size={16} />
              {submitting ? 'Syncing…' : 'Sync Patient'}
            </button>
          </form>

          {missedAlerts.length > 0 && (
            <div className="hc-card bg-red-50/50 border-red-200 space-y-2.5">
              <h2 className="text-sm font-bold text-red-900 flex items-center gap-2">
                <Bell size={16} className="text-red-600" />
                Missed-Dose Alerts
              </h2>
              {missedAlerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white border border-red-100 text-sm"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{alert.title}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{alert.message}</div>
                  </div>
                  {!alert.read && (
                    <button
                      onClick={() => markNotificationRead(alert.id)}
                      className="text-xs font-medium text-emerald-700 hover:underline shrink-0 cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {patients.length === 0 ? (
            <div className="hc-card text-center py-16">
              <Users size={30} className="mx-auto text-slate-300 mb-3" />
              <h2 className="text-base font-semibold text-slate-900">No linked patients yet</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Ask the patient to authorize your email ({user?.email}) from their Caregivers page with explicit consent.
              </p>
            </div>
          ) : (
            patients.map((entry) => (
              <div key={entry.linkId} className="hc-card space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-bold text-slate-900">
                        {entry.patient?.name || entry.patientEmail || 'Patient'}
                      </h2>
                      <span className="hc-badge-emerald">{entry.relationship}</span>
                      {entry.status === 'pending_signup' ? (
                        <span className="hc-badge-amber">Waiting for signup</span>
                      ) : (
                        entry.patient?.age && <span className="hc-badge-slate">Age {entry.patient.age}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {entry.patient?.email || entry.patientEmail}
                      {entry.patient?.phone ? ` • ${entry.patient.phone}` : ''}
                    </p>
                    {entry.patient?.conditions?.length > 0 && (
                      <p className="text-xs text-slate-500 mt-1">
                        Conditions: {entry.patient.conditions.join(', ')}
                      </p>
                    )}
                  </div>
                  {entry.patient?.emergencyContact && (
                    <div className="text-xs text-slate-600 flex items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                      <Phone size={13} className="text-emerald-600" />
                      <span>
                        Emergency: <strong>{entry.patient.emergencyContact.name}</strong> ({entry.patient.emergencyContact.phone})
                      </span>
                    </div>
                  )}
                </div>

                {!entry.consentGranted ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
                    The patient has paused sharing consent. Medication details are hidden until consent is restored.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Today’s Adherence</div>
                        <div className="text-2xl font-bold text-emerald-700 mt-0.5">{entry.summary.adherenceToday}%</div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Doses Taken Today</div>
                        <div className="text-2xl font-bold text-slate-900 mt-0.5">
                          {entry.summary.takenToday}/{entry.summary.totalToday}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Active Medicines</div>
                        <div className="text-2xl font-bold text-slate-900 mt-0.5">{entry.summary.totalMedicines}</div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs text-slate-500">Recent Missed</div>
                        <div className="text-2xl font-bold text-red-600 mt-0.5">{entry.summary.recentMissedCount}</div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-800 mb-2.5 flex items-center gap-1.5">
                        <Pill size={15} className="text-emerald-600" />
                        Current Medication Schedule
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {entry.medicines.map((med) => (
                          <div key={med.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                            <div>
                              <div className="font-semibold text-sm text-slate-900">{med.name} ({med.dosage})</div>
                              <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                <Clock size={12} /> {(med.times || []).join(', ')} • {med.frequency}
                              </div>
                            </div>
                            <span className={med.quantity <= med.refillThreshold ? 'hc-badge-amber' : 'hc-badge-slate'}>
                              {med.quantity} left
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        /* PATIENT VIEW: Authorize & Manage Caregivers */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5">
            <form onSubmit={handleInvite} className="hc-card space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus size={18} className="text-emerald-600" />
                Authorize a Caregiver
              </h2>

              <div>
                <label className="hc-label" htmlFor="cg-name">Caregiver name</label>
                <input
                  id="cg-name"
                  className="hc-input"
                  placeholder="e.g. Priya Nair"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="hc-label" htmlFor="cg-email">Caregiver email *</label>
                <input
                  id="cg-email"
                  type="email"
                  className="hc-input"
                  placeholder="caregiver@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="hc-label" htmlFor="cg-rel">Relationship</label>
                <select
                  id="cg-rel"
                  className="hc-input"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                >
                  <option>Daughter</option>
                  <option>Son</option>
                  <option>Spouse</option>
                  <option>Family Caregiver</option>
                  <option>Nurse / Caretaker</option>
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                <label className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentGranted}
                    onChange={(e) => setConsentGranted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-emerald-600 shrink-0"
                  />
                  <span>
                    <strong>I give explicit consent</strong> to share my medication schedule and adherence history with this caregiver.
                  </span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={missedDoseAlerts}
                    onChange={(e) => setMissedDoseAlerts(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 shrink-0"
                  />
                  <span>Notify caregiver when important doses are missed</span>
                </label>
              </div>

              <button type="submit" disabled={submitting} className="hc-btn-primary w-full">
                <ShieldCheck size={16} />
                {submitting ? 'Authorizing…' : 'Grant Caregiver Access'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <div className="hc-card">
              <h2 className="text-base font-bold text-slate-900 mb-4">Authorized Caregivers</h2>
              {caregivers.length === 0 ? (
                <p className="text-sm text-slate-500 py-10 text-center">
                  No caregivers authorized yet. Your medication information remains private until you grant consent.
                </p>
              ) : (
                <div className="space-y-3">
                  {caregivers.map((cg) => (
                    <div key={cg.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-slate-900">{cg.caregiverName}</span>
                          <span className="hc-badge-slate">{cg.relationship}</span>
                          <span className={cg.consentGranted ? 'hc-badge-emerald' : 'hc-badge-amber'}>
                            {cg.consentGranted ? 'Consent Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{cg.caregiverEmail}</p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => toggleSetting(cg, 'consentGranted')}
                          className="hc-btn-secondary h-9 px-3 text-xs"
                        >
                          {cg.consentGranted ? 'Pause Sharing' : 'Resume Sharing'}
                        </button>
                        <button
                          onClick={() => toggleSetting(cg, 'missedDoseAlerts')}
                          className={`hc-btn-secondary h-9 px-3 text-xs ${cg.missedDoseAlerts ? 'text-emerald-700 border-emerald-200' : ''}`}
                        >
                          <Bell size={13} /> {cg.missedDoseAlerts ? 'Alerts On' : 'Alerts Off'}
                        </button>
                        <button
                          onClick={() => revokeAccess(cg.id)}
                          className="hc-btn-danger h-9 w-9 p-0"
                          title="Revoke access"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Caregivers;
