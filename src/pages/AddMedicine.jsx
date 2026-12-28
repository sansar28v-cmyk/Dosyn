import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, AlertCircle } from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { TechHeading } from '../components/reactbits';

const DAYS_OPTIONS = [
  { id: 1, short: 'Mon' },
  { id: 2, short: 'Tue' },
  { id: 3, short: 'Wed' },
  { id: 4, short: 'Thu' },
  { id: 5, short: 'Fri' },
  { id: 6, short: 'Sat' },
  { id: 0, short: 'Sun' },
];

const AddMedicine = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { medicines, addMedicine, updateMedicine } = useMedicine();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    dosage: '',
    frequency: 'Once daily',
    duration: 'Ongoing (Chronic)',
    instructions: '',
    category: 'General',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '',
    quantity: 30,
    refillThreshold: 5,
    reminderEnabled: true,
    isLongTerm: false,
    times: ['08:00'],
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
  });

  useEffect(() => {
    if (!isEditing) return;
    const found = medicines.find((m) => m.id === id);
    if (found) {
      setForm({
        name: found.name || '',
        dosage: found.dosage || '',
        frequency: found.frequency || 'Once daily',
        duration: found.duration || 'Ongoing',
        instructions: found.instructions || '',
        category: found.category || 'General',
        startDate: found.startDate || new Date().toISOString().slice(0, 10),
        endDate: found.endDate || '',
        quantity: found.quantity ?? 30,
        refillThreshold: found.refillThreshold ?? 5,
        reminderEnabled: found.reminderEnabled !== false,
        isLongTerm: Boolean(found.isLongTerm),
        times: Array.isArray(found.times) && found.times.length > 0 ? found.times : ['08:00'],
        daysOfWeek: Array.isArray(found.daysOfWeek) && found.daysOfWeek.length > 0 ? found.daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
      });
    }
  }, [id, isEditing, medicines]);

  const handleTimeChange = (idx, value) => {
    setForm((prev) => {
      const next = [...prev.times];
      next[idx] = value;
      return { ...prev, times: next };
    });
  };

  const addTimeSlot = () => {
    setForm((prev) => ({ ...prev, times: [...prev.times, '20:00'] }));
  };

  const removeTimeSlot = (idx) => {
    setForm((prev) => ({
      ...prev,
      times: prev.times.length > 1 ? prev.times.filter((_, i) => i !== idx) : prev.times,
    }));
  };

  const toggleDay = (dayId) => {
    setForm((prev) => {
      const exists = prev.daysOfWeek.includes(dayId);
      const next = exists
        ? prev.daysOfWeek.filter((d) => d !== dayId)
        : [...prev.daysOfWeek, dayId];
      return { ...prev, daysOfWeek: next.length > 0 ? next : [dayId] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.dosage.trim()) {
      setError('Medicine name and dosage are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        totalQuantity: Number(form.quantity),
        refillThreshold: Number(form.refillThreshold),
        endDate: form.endDate || null,
        times: form.times.filter(Boolean),
      };
      if (isEditing) {
        await updateMedicine(id, payload);
      } else {
        await addMedicine(payload);
      }
      navigate('/reminders');
    } catch (err) {
      setError(err.message || 'Unable to save medicine.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="hc-page max-w-3xl">
      <header className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="hc-btn-secondary h-10 w-10 p-0"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <h1>
            <TechHeading text={isEditing ? 'Edit Medication' : 'Add Medication'} size={26} height={40} />
          </h1>
          <p className="text-sm text-slate-500">
            Configure dosage instructions, reminder times, and inventory alerts
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="hc-card space-y-5">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="hc-label" htmlFor="med-name">Medicine name *</label>
            <input
              id="med-name"
              className="hc-input"
              placeholder="e.g. Metformin"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="hc-label" htmlFor="med-dosage">Dosage *</label>
            <input
              id="med-dosage"
              className="hc-input"
              placeholder="e.g. 500 mg"
              value={form.dosage}
              onChange={(e) => setForm({ ...form, dosage: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="hc-label" htmlFor="med-freq">Frequency</label>
            <select
              id="med-freq"
              className="hc-input"
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            >
              <option>Once daily</option>
              <option>Twice daily</option>
              <option>Three times daily</option>
              <option>Every 8 hours</option>
              <option>Specific days</option>
              <option>Weekly</option>
              <option>As needed</option>
            </select>
          </div>
          <div>
            <label className="hc-label" htmlFor="med-duration">Duration</label>
            <input
              id="med-duration"
              className="hc-input"
              placeholder="e.g. 30 days or Ongoing"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </div>
          <div>
            <label className="hc-label" htmlFor="med-cat">Category</label>
            <select
              id="med-cat"
              className="hc-input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option>General</option>
              <option>Diabetes</option>
              <option>Blood Pressure</option>
              <option>Cholesterol</option>
              <option>Heart Health</option>
              <option>Thyroid</option>
              <option>Pain Relief</option>
              <option>Supplement</option>
            </select>
          </div>
        </div>

        {/* Custom Days of Week Selector */}
        {(form.frequency === 'Specific days' || form.frequency === 'Weekly' || form.daysOfWeek.length < 7) && (
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="hc-label mb-0 text-emerald-900">Select Days of the Week</label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, daysOfWeek: [1, 3, 5] }))}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  Mon/Wed/Fri
                </button>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, daysOfWeek: [2, 4, 6] }))}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  Tue/Thu/Sat
                </button>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }))}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Every day
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAYS_OPTIONS.map((d) => {
                const active = form.daysOfWeek.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDay(d.id)}
                    className={`h-10 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    {d.short}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Reminder Time Slots */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="hc-label mb-0">Reminder times</label>
            <button
              type="button"
              onClick={addTimeSlot}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={14} /> Add another time
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {form.times.map((t, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="time"
                  className="hc-input"
                  value={t}
                  onChange={(e) => handleTimeChange(idx, e.target.value)}
                />
                {form.times.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTimeSlot(idx)}
                    className="hc-btn-danger h-11 w-11 p-0 shrink-0"
                    aria-label="Remove time"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="hc-label" htmlFor="med-inst">Dosage instructions (from doctor/pharmacist)</label>
          <input
            id="med-inst"
            className="hc-input"
            placeholder="e.g. Take after meals with a full glass of water"
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="hc-label" htmlFor="med-start">Start date</label>
            <input
              id="med-start"
              type="date"
              className="hc-input"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="hc-label" htmlFor="med-end">End date (optional)</label>
            <input
              id="med-end"
              type="date"
              className="hc-input"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <div>
            <label className="hc-label" htmlFor="med-qty">Stock qty</label>
            <input
              id="med-qty"
              type="number"
              min="0"
              className="hc-input"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </div>
          <div>
            <label className="hc-label" htmlFor="med-threshold">Refill alert at</label>
            <input
              id="med-threshold"
              type="number"
              min="0"
              className="hc-input"
              value={form.refillThreshold}
              onChange={(e) => setForm({ ...form, refillThreshold: e.target.value })}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.reminderEnabled}
              onChange={(e) => setForm({ ...form, reminderEnabled: e.target.checked })}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
            Enable scheduled reminders
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isLongTerm}
              onChange={(e) => setForm({ ...form, isLongTerm: e.target.checked })}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
            Long-term / chronic medication
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button type="button" onClick={() => navigate(-1)} className="hc-btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="hc-btn-primary">
            <Save size={16} />
            {saving ? 'Saving…' : isEditing ? 'Update Schedule' : 'Save Medication'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMedicine;
