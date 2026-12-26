import React, { useState } from 'react';
import {
  Upload,
  FileText,
  Download,
  Trash2,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Sparkles,
  Calendar,
  UserCheck,
  Info,
  X,
  Search,
} from 'lucide-react';
import { useMedicine } from '../context/MedicineContext';
import { apiFetch, getFileDownloadUrl } from '../lib/api';
import { BlurText, SpotlightCard, AnimatedContent } from '../components/reactbits';

const Prescriptions = () => {
  const { prescriptions, refreshAll, addMedicine } = useMedicine();
  const [selectedRx, setSelectedRx] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [addingToSchedule, setAddingToSchedule] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Upload form
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'confirmed' | 'review'
  const [title, setTitle] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [manualText, setManualText] = useState('');

  // Editable review state for selected prescription
  const [draftMeds, setDraftMeds] = useState([]);
  const [draftText, setDraftText] = useState('');

  const openPrescription = (rx) => {
    setSelectedRx(rx);
    setDraftMeds(Array.isArray(rx.medicines) ? rx.medicines.map((m) => ({ ...m })) : []);
    setDraftText(rx.extractedText || '');
    setError('');
    setNotice('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF, JPG, PNG, or TXT prescription file.');
      return;
    }
    const allowedExt = /\.(pdf|jpg|jpeg|png|txt)$/i;
    if (!allowedExt.test(file.name)) {
      setError('Unsupported file format. Please upload PDF, JPG, PNG, or TXT.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File exceeds 10 MB limit.');
      return;
    }

    setUploading(true);
    setError('');
    setNotice('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (title.trim()) formData.append('title', title.trim());
      if (doctorName.trim()) formData.append('doctorName', doctorName.trim());
      if (manualText.trim()) formData.append('manualText', manualText.trim());

      const res = await apiFetch('/api/prescriptions/upload', {
        method: 'POST',
        body: formData,
      });

      await refreshAll();
      setFile(null);
      setTitle('');
      setDoctorName('');
      setManualText('');
      openPrescription(res.prescription);
      setNotice('Prescription uploaded. Please review and confirm the extracted details below.');
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const updateDraftMed = (idx, field, value) => {
    setDraftMeds((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  };

  const addDraftMedRow = () => {
    setDraftMeds((prev) => [...prev, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
  };

  const removeDraftMedRow = (idx) => {
    setDraftMeds((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleConfirmSave = async () => {
    if (!selectedRx) return;
    setError('');
    setNotice('');
    try {
      const res = await apiFetch(`/api/prescriptions/${selectedRx.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          extractedText: draftText,
          medicines: draftMeds.filter((m) => m.name && m.name.trim()),
          confirmed: true,
        }),
      });
      setSelectedRx(res.prescription);
      setDraftMeds(res.prescription.medicines || []);
      await refreshAll();
      setNotice('Prescription details confirmed and saved.');
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedRx) return;
    setAnalyzing(true);
    setError('');
    setNotice('');
    try {
      // Save current edits first so analysis checks latest draft
      await apiFetch(`/api/prescriptions/${selectedRx.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          extractedText: draftText,
          medicines: draftMeds.filter((m) => m.name && m.name.trim()),
        }),
      });
      const res = await apiFetch(`/api/prescriptions/${selectedRx.id}/analyze`, { method: 'POST' });
      setSelectedRx(res.prescription);
      await refreshAll();
      setNotice('AI-assisted safety review completed. Always verify findings with a pharmacist or doctor.');
    } catch (err) {
      setError(err.message || 'Analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAddAllToReminders = async () => {
    const valid = draftMeds.filter((m) => m.name && m.name.trim());
    if (valid.length === 0) return;
    setAddingToSchedule(true);
    setError('');
    try {
      for (const m of valid) {
        await addMedicine({
          name: m.name.trim(),
          dosage: m.dosage?.trim() || 'As directed',
          frequency: m.frequency?.trim() || 'Once daily',
          duration: m.duration?.trim() || 'Ongoing',
          instructions: m.instructions?.trim() || '',
          times: /twice/i.test(m.frequency || '') ? ['08:00', '20:00'] : /night/i.test(m.frequency || '') ? ['21:00'] : ['08:00'],
          reminderEnabled: true,
        });
      }
      setNotice(`Added ${valid.length} medication${valid.length === 1 ? '' : 's'} to your reminder schedule.`);
    } catch (err) {
      setError(err.message || 'Could not add medications to schedule.');
    } finally {
      setAddingToSchedule(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/api/prescriptions/${id}`, { method: 'DELETE' });
      if (selectedRx?.id === id) setSelectedRx(null);
      await refreshAll();
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  const analysis = selectedRx?.analysis;

  const filteredPrescriptions = prescriptions.filter((rx) => {
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'confirmed' && rx.confirmed) ||
      (filterStatus === 'review' && !rx.confirmed);
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (rx.title || '').toLowerCase().includes(q) ||
      (rx.doctorName || '').toLowerCase().includes(q) ||
      (rx.medicines || []).some((m) => (m.name || '').toLowerCase().includes(q));
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="hc-page">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          <BlurText text="Digital Prescriptions & AI Analysis" />
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Drag and drop prescriptions, review extracted details before saving, and screen for potential duplicates or interactions
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Upload + History */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleUpload} className="hc-card space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Upload size={18} className="text-emerald-600" />
              Upload Prescription
            </h2>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) setFile(dropped);
              }}
              className={`block border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-emerald-600 bg-emerald-50 scale-[1.01]'
                  : 'border-slate-300 hover:border-emerald-500 bg-slate-50/70'
              }`}
            >
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.txt"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="sr-only"
              />
              <FileText size={26} className={`mx-auto mb-2 transition-transform ${isDragging ? 'text-emerald-700 scale-110' : 'text-emerald-600'}`} />
              <div className="text-sm font-medium text-slate-800 break-words">
                {file ? file.name : isDragging ? 'Drop your prescription here' : 'Drag & drop or choose PDF, JPG, PNG'}
              </div>
              <div className="text-xs text-slate-500 mt-1">Max file size 10 MB • Stored securely</div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="hc-label" htmlFor="rx-title">Title</label>
                <input
                  id="rx-title"
                  className="hc-input"
                  placeholder="e.g. Monthly Refill Rx"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="hc-label" htmlFor="rx-doctor">Doctor name</label>
                <input
                  id="rx-doctor"
                  className="hc-input"
                  placeholder="e.g. Dr. Nair"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="hc-label" htmlFor="rx-text">
                OCR text override (optional)
              </label>
              <textarea
                id="rx-text"
                rows={3}
                className="hc-textarea text-sm"
                placeholder="Paste prescription text here if uploading a PDF or handwritten note (e.g. '1. Metformin 500 mg - Twice daily after meals - Ongoing')"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
              />
            </div>

            <button type="submit" disabled={uploading} className="hc-btn-primary w-full">
              <Upload size={16} />
              {uploading ? 'Uploading & extracting…' : 'Upload & Extract Details'}
            </button>
          </form>

          {/* Prescription History */}
          <SpotlightCard className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-slate-900">Prescription History</h2>
              <span className="hc-badge-slate">{filteredPrescriptions.length}</span>
            </div>

            <div className="space-y-2.5 mb-3">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search doctor, title, or medicine…"
                  className="hc-input h-9 pl-9 text-xs"
                />
              </div>
              <div className="flex gap-1.5">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'confirmed', label: 'Confirmed' },
                  { key: 'review', label: 'Needs Review' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterStatus(tab.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      filterStatus === tab.key
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredPrescriptions.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No matching prescriptions found.</p>
            ) : (
              <div className="space-y-2.5">
                {filteredPrescriptions.map((rx) => (
                  <div
                    key={rx.id}
                    onClick={() => openPrescription(rx)}
                    className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      selectedRx?.id === rx.id
                        ? 'border-emerald-500 bg-emerald-50/50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">{rx.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                          {rx.doctorName && <span className="inline-flex items-center gap-1"><UserCheck size={12} /> {rx.doctorName}</span>}
                          <span className="inline-flex items-center gap-1"><Calendar size={12} /> {rx.issuedDate}</span>
                        </div>
                      </div>
                      <span className={rx.confirmed ? 'hc-badge-emerald' : 'hc-badge-amber'}>
                        {rx.confirmed ? 'Confirmed' : 'Review'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                      <span className="text-xs text-slate-600">
                        {rx.medicines?.length || 0} medicines extracted
                        {rx.analysis ? ` • Risk: ${rx.analysis.riskLevel}` : ''}
                      </span>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={getFileDownloadUrl(rx.id)}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
                          title="Download prescription"
                        >
                          <Download size={14} />
                        </a>
                        <button
                          onClick={() => handleDelete(rx.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete prescription"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SpotlightCard>
        </div>

        {/* Right column: Review & AI Safety Analysis */}
        <div className="lg:col-span-7 space-y-6">
          {!selectedRx ? (
            <div className="hc-card text-center py-20">
              <Sparkles size={32} className="mx-auto text-slate-300 mb-3" />
              <h2 className="text-base font-semibold text-slate-900">Select or upload a prescription</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Review OCR-extracted medications, verify dosages before confirming, and run an AI-assisted interaction and duplicate check.
              </p>
            </div>
          ) : (
            <>
              {/* Editable Extracted Info */}
              <div className="hc-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{selectedRx.title}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedRx.originalName} • Review and edit extracted fields before saving
                    </p>
                  </div>
                  <a
                    href={getFileDownloadUrl(selectedRx.id)}
                    target="_blank"
                    rel="noreferrer"
                    className="hc-btn-secondary h-9 px-3.5 text-xs shrink-0"
                  >
                    <Download size={14} /> Download File
                  </a>
                </div>

                <div>
                  <label className="hc-label">Extracted Prescription Text</label>
                  <textarea
                    rows={3}
                    className="hc-textarea text-sm font-mono bg-slate-50"
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    placeholder="No text extracted yet — enter medication lines here."
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-slate-800">Structured Medication Records</h3>
                    <button
                      type="button"
                      onClick={addDraftMedRow}
                      className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} /> Add row
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {draftMeds.map((med, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <input
                          className="hc-input h-9 text-sm sm:col-span-3"
                          placeholder="Medicine"
                          value={med.name || ''}
                          onChange={(e) => updateDraftMed(idx, 'name', e.target.value)}
                        />
                        <input
                          className="hc-input h-9 text-sm sm:col-span-2"
                          placeholder="Dosage"
                          value={med.dosage || ''}
                          onChange={(e) => updateDraftMed(idx, 'dosage', e.target.value)}
                        />
                        <input
                          className="hc-input h-9 text-sm sm:col-span-2"
                          placeholder="Frequency"
                          value={med.frequency || ''}
                          onChange={(e) => updateDraftMed(idx, 'frequency', e.target.value)}
                        />
                        <input
                          className="hc-input h-9 text-sm sm:col-span-2"
                          placeholder="Duration"
                          value={med.duration || ''}
                          onChange={(e) => updateDraftMed(idx, 'duration', e.target.value)}
                        />
                        <div className="flex items-center gap-1.5 sm:col-span-3">
                          <input
                            className="hc-input h-9 text-sm flex-1"
                            placeholder="Instructions"
                            value={med.instructions || ''}
                            onChange={(e) => updateDraftMed(idx, 'instructions', e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => removeDraftMedRow(idx)}
                            className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="Remove row"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {draftMeds.length === 0 && (
                      <p className="text-xs text-slate-500 py-3 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        No structured medicines yet. Click “Add row” to enter details manually.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                  <button onClick={handleConfirmSave} className="hc-btn-primary h-10 px-4 text-xs">
                    <CheckCircle2 size={15} /> Confirm & Save
                  </button>
                  <button onClick={handleAnalyze} disabled={analyzing} className="hc-btn-secondary h-10 px-4 text-xs border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100">
                    <Sparkles size={15} /> {analyzing ? 'Analyzing…' : 'Run AI Safety Analysis'}
                  </button>
                  <button
                    onClick={handleAddAllToReminders}
                    disabled={addingToSchedule || draftMeds.length === 0}
                    className="hc-btn-secondary h-10 px-4 text-xs"
                  >
                    <Plus size={15} /> {addingToSchedule ? 'Adding…' : 'Add to Reminders'}
                  </button>
                </div>
              </div>

              {/* AI Analysis Result */}
              {analysis && (
                <div className="hc-card space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <ShieldAlert size={18} className="text-emerald-600" />
                        AI Prescription Safety Summary
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Generated {new Date(analysis.generatedAt).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={
                        analysis.riskLevel === 'High'
                          ? 'hc-badge-red'
                          : analysis.riskLevel === 'Moderate' || analysis.riskLevel === 'Review Needed'
                          ? 'hc-badge-amber'
                          : 'hc-badge-emerald'
                      }
                    >
                      {analysis.riskLevel} Risk Flag
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    {analysis.summary}
                  </p>

                  {analysis.interactions?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-red-700">
                        Possible Interactions (Confirm with Pharmacist / Doctor)
                      </h4>
                      {analysis.interactions.map((item, i) => (
                        <div key={i} className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm">
                          <div className="font-semibold text-red-900 flex items-center justify-between">
                            <span>{item.pair}</span>
                            <span className="hc-badge-red">{item.severity}</span>
                          </div>
                          <p className="text-red-800 text-xs mt-1">{item.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {analysis.duplicates?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                        Possible Duplicate Medicines
                      </h4>
                      {analysis.duplicates.map((item, i) => (
                        <div key={i} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                          <strong>{item.medicine}:</strong> {item.reason}
                        </div>
                      ))}
                    </div>
                  )}

                  {analysis.dosageWarnings?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                        Dosage Verification Notes
                      </h4>
                      {analysis.dosageWarnings.map((item, i) => (
                        <div key={i} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                          <strong>{item.medicine} ({item.dosage}):</strong> {item.message}
                        </div>
                      ))}
                    </div>
                  )}

                  {analysis.missingInfo?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Missing or Unclear Information
                      </h4>
                      {analysis.missingInfo.map((item, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                          <strong>{item.medicine}:</strong> {item.message}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
                    <div className="font-semibold mb-1">Next steps for professional verification:</div>
                    <ul className="list-disc pl-4 space-y-1">
                      {(analysis.recommendations || []).map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-start gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <Info size={14} className="shrink-0 mt-0.5 text-slate-400" />
                    <span>{analysis.disclaimer}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Prescriptions;
