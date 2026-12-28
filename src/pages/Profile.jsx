import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Save,
  LogOut,
  CheckCircle2,
  Users,
  BarChart3,
  FileText,
  Sparkles,
  Accessibility,
  ShieldCheck,
} from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { TechHeading } from '../components/reactbits';

const Profile = () => {
  const { user, updateProfile, logout } = useMedicine();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    age: user?.age || '',
    conditions: Array.isArray(user?.conditions) ? user.conditions.join(', ') : '',
    allergies: Array.isArray(user?.allergies) ? user.allergies.join(', ') : '',
    emergencyName: user?.emergencyContact?.name || '',
    emergencyPhone: user?.emergencyContact?.phone || '',
    emergencyRel: user?.emergencyContact?.relationship || '',
    preferredLanguage: user?.preferredLanguage || 'en',
    largeTextMode: Boolean(user?.largeTextMode),
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        age: form.age ? Number(form.age) : null,
        conditions: form.conditions.split(',').map((s) => s.trim()).filter(Boolean),
        allergies: form.allergies.split(',').map((s) => s.trim()).filter(Boolean),
        emergencyContact: form.emergencyName
          ? { name: form.emergencyName, phone: form.emergencyPhone, relationship: form.emergencyRel }
          : null,
        preferredLanguage: form.preferredLanguage,
        largeTextMode: form.largeTextMode,
      });
      setSavedMsg('Profile & accessibility preferences saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="hc-page max-w-4xl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-bold text-lg flex items-center justify-center">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1>
              <TechHeading text={user?.name || 'Profile'} size={26} height={40} />
            </h1>
            <p className="text-sm text-slate-500 capitalize">
              {user?.email} • {user?.role || 'patient'} account
            </p>
          </div>
        </div>
        <button onClick={handleLogout} className="hc-btn-danger h-10 px-4">
          <LogOut size={16} /> Sign out
        </button>
      </header>

      {/* Mobile-friendly quick navigation to secondary modules */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 lg:hidden">
        <Link to="/caregivers" className="hc-card p-3.5 text-center hover:border-emerald-300">
          <Users size={18} className="mx-auto text-emerald-600 mb-1" />
          <span className="text-xs font-semibold text-slate-800">Caregivers</span>
        </Link>
        <Link to="/analytics" className="hc-card p-3.5 text-center hover:border-emerald-300">
          <BarChart3 size={18} className="mx-auto text-emerald-600 mb-1" />
          <span className="text-xs font-semibold text-slate-800">Analytics</span>
        </Link>
        <Link to="/prescriptions" className="hc-card p-3.5 text-center hover:border-emerald-300">
          <FileText size={18} className="mx-auto text-emerald-600 mb-1" />
          <span className="text-xs font-semibold text-slate-800">Prescriptions</span>
        </Link>
        <Link to="/assistant" className="hc-card p-3.5 text-center hover:border-emerald-300">
          <Sparkles size={18} className="mx-auto text-emerald-600 mb-1" />
          <span className="text-xs font-semibold text-slate-800">AI Assistant</span>
        </Link>
      </div>

      {savedMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 size={16} /> {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="hc-card space-y-4">
          <h2 className="text-base font-bold text-slate-900">Patient Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="hc-label">Full name</label>
              <input className="hc-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="hc-label">Phone</label>
              <input className="hc-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="hc-label">Age</label>
              <input type="number" className="hc-input" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="hc-label">Chronic conditions (comma-separated)</label>
              <input
                className="hc-input"
                placeholder="e.g. Type 2 Diabetes, Hypertension"
                value={form.conditions}
                onChange={(e) => setForm({ ...form, conditions: e.target.value })}
              />
            </div>
            <div>
              <label className="hc-label">Known allergies (comma-separated)</label>
              <input
                className="hc-input"
                placeholder="e.g. Penicillin"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="hc-card space-y-4">
          <h2 className="text-base font-bold text-slate-900">Emergency Contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="hc-label">Contact name</label>
              <input
                className="hc-input"
                value={form.emergencyName}
                onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
              />
            </div>
            <div>
              <label className="hc-label">Phone number</label>
              <input
                className="hc-input"
                value={form.emergencyPhone}
                onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
              />
            </div>
            <div>
              <label className="hc-label">Relationship</label>
              <input
                className="hc-input"
                value={form.emergencyRel}
                onChange={(e) => setForm({ ...form, emergencyRel: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="hc-card space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Accessibility size={18} className="text-emerald-600" />
            Accessibility & Language
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="hc-label">Preferred AI Assistant Language</label>
              <select
                className="hc-input"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
              >
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>
            <label className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer mt-2 sm:mt-6">
              <input
                type="checkbox"
                checked={form.largeTextMode}
                onChange={(e) => setForm({ ...form, largeTextMode: e.target.checked })}
                className="w-4 h-4 accent-emerald-600"
              />
              <div>
                <div className="text-sm font-semibold text-slate-900">Easy-Read Large Text Mode</div>
                <div className="text-xs text-slate-500">Recommended for elderly patients</div>
              </div>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck size={15} className="text-emerald-600" />
            <span>Your health records are protected with role-based access and explicit consent.</span>
          </div>
          <button type="submit" disabled={saving} className="hc-btn-primary">
            <Save size={16} />
            {saving ? 'Saving…' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
