// ============================================================
// ReportIncidentView.jsx — Public Incident Reporting Portal
// ============================================================
import { useState, useRef } from 'react';
import { AlertTriangle, MapPin, Upload, User, Shield, ChevronRight, ChevronLeft, Check, X, FileText, Camera } from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import TacticalMap from '../components/TacticalMap';
import { ConfirmationReceipt } from '../components/Modal';

const INCIDENT_TYPES = [
  { value: 'Violent', label: '⚔️ Violent Crime', categories: ['Assault', 'Armed Robbery', 'Domestic Violence', 'Homicide', 'Kidnapping'] },
  { value: 'Property', label: '🏠 Property Crime', categories: ['Burglary', 'Vehicle Break-In', 'Shoplifting', 'Vandalism', 'Catalytic Converter Theft'] },
  { value: 'Traffic', label: '🚗 Traffic Incident', categories: ['Hit and Run', 'DUI', 'Reckless Driving', 'Pedestrian Collision', 'Road Rage'] },
  { value: 'Suspicious Activity', label: '👁️ Suspicious Activity', categories: ['Unattended Package', 'Stalking', 'Loitering', 'Illegal Dumping', 'Cyber Crime'] },
];

const STEPS = [
  { id: 1, label: 'Incident Details', icon: AlertTriangle },
  { id: 2, label: 'Location & Time', icon: MapPin },
  { id: 3, label: 'Description & Evidence', icon: FileText },
  { id: 4, label: 'Identity', icon: User },
];

const INITIAL_FORM = {
  type: '', category: '', date: '2026-06-02', time: '',
  location: '', zip: '', coordinates: null,
  description: '', files: [], suspectMedia: [],
  anonymous: true, contact: '', email: '',
  severity: 'Medium',
};

function generateHash() {
  return Array.from({ length: 64 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
}

export default function ReportIncidentView() {
  const { addIncident, setActiveView } = useSystem();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [dragOver, setDragOver] = useState(false);
  const [suspectDragOver, setSuspectDragOver] = useState(false);
  const [errors, setErrors] = useState({});
  const [receipt, setReceipt] = useState(null);
  
  const fileInputRef = useRef();
  const suspectMediaInputRef = useRef();

  const typeObj = INCIDENT_TYPES.find(t => t.value === form.type);

  const validate = () => {
    const e = {};
    if (step === 1) {
      if (!form.type) e.type = 'Please select an incident type';
      if (!form.category) e.category = 'Please select a category';
      if (!form.severity) e.severity = 'Please select severity';
    }
    if (step === 2) {
      if (!form.date) e.date = 'Please enter date';
      if (!form.time) e.time = 'Please enter time';
      if (!form.location) e.location = 'Please describe the location';
    }
    if (step === 3) {
      if (!form.description || form.description.length < 20) e.description = 'Please provide at least 20 characters of description';
    }
    if (step === 4 && !form.anonymous) {
      if (!form.contact) e.contact = 'Please provide your name or alias';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep(s => Math.min(s + 1, 4)); };
  const prev = () => { setStep(s => Math.max(s - 1, 1)); setErrors({}); };

  const handleSubmit = () => {
    if (!validate()) return;
    
    // Clean up local preview object URLs and File references before submitting JSON
    const cleanForm = {
      ...form,
      suspectMedia: form.suspectMedia.map(m => ({
        name: m.name,
        size: m.size,
        type: m.type
      }))
    };
    
    const incId = addIncident(cleanForm);
    const hash = generateHash();
    setReceipt({ id: incId, hash });
  };

  const handleFile = (files) => {
    const newFiles = Array.from(files).map(f => ({ name: f.name, size: f.size, type: f.type }));
    setForm(prev => ({ ...prev, files: [...prev.files, ...newFiles] }));
  };

  const handleSuspectMedia = (files) => {
    const newMedia = Array.from(files).map(f => ({
      name: f.name,
      size: f.size,
      type: f.type,
      preview: URL.createObjectURL(f)
    }));
    setForm(prev => ({ ...prev, suspectMedia: [...prev.suspectMedia, ...newMedia] }));
  };

  const update = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-[#051424]">
      <div className="max-w-3xl mx-auto w-full p-4 space-y-4">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-500 animate-pulse" />
            Secure Incident Registry
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">Confidential encryption protocol. Submissions are processed immediately by dispatch hubs.</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-0">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <div key={s.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`step-circle ${isActive ? 'step-active' : isDone ? 'step-done' : 'step-pending'}`}>
                    {isDone ? <Check className="w-4 h-4" /> : s.id}
                  </div>
                  <div className={`text-[10px] font-bold mt-1 text-center ${isActive ? 'text-cyan-400' : isDone ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {s.label}
                  </div>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 mb-5 ${isDone ? 'bg-emerald-500/40' : 'bg-slate-800/80'}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Step content */}
        <div className="panel rounded-xl p-6 animate-fade-in shadow-2xl">
          {/* Step 1: Incident Type */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="text-slate-300 text-sm font-semibold block mb-2">Select Incident Sector *</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {INCIDENT_TYPES.map(t => (
                    <button
                      key={t.value}
                      onClick={() => update('type', t.value)}
                      className={`p-3 rounded-xl text-left border transition-all duration-150
                        ${form.type === t.value
                          ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.15)]'
                          : 'border-slate-800 text-slate-400 hover:border-cyan-500/20 hover:text-cyan-400 bg-slate-900/30'
                        }`}
                    >
                      <div className="font-bold text-sm">{t.label}</div>
                    </button>
                  ))}
                </div>
                {errors.type && <p className="text-red-400 text-xs mt-1">{errors.type}</p>}
              </div>

              {typeObj && (
                <div>
                  <label className="text-slate-300 text-sm font-semibold block mb-2">Specific Category *</label>
                  <select
                    className="form-input"
                    value={form.category}
                    onChange={e => update('category', e.target.value)}
                  >
                    <option value="">Select a category...</option>
                    {typeObj.categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category}</p>}
                </div>
              )}

              <div>
                <label className="text-slate-300 text-sm font-semibold block mb-2">Initial Threat Index *</label>
                <div className="grid grid-cols-4 gap-2">
                  {['Low', 'Medium', 'High', 'Critical'].map(s => (
                    <button
                      key={s}
                      onClick={() => update('severity', s)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${
                        form.severity === s
                          ? s === 'Critical' ? 'border-red-500/50 bg-red-500/10 text-red-400 shadow-[0_0_8px_rgba(239,68,68,0.15)]'
                          : s === 'High' ? 'border-amber-500/50 bg-amber-500/10 text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.15)]'
                          : s === 'Medium' ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.15)]'
                          : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)]'
                          : 'border-slate-800 text-slate-500 hover:border-slate-700 bg-slate-900/30'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Location & Time */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 text-sm font-semibold block mb-2">Incident Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.date}
                    onChange={e => update('date', e.target.value)}
                  />
                  {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date}</p>}
                </div>
                <div>
                  <label className="text-slate-300 text-sm font-semibold block mb-2">Incident Time *</label>
                  <input
                    type="time"
                    className="form-input"
                    value={form.time}
                    onChange={e => update('time', e.target.value)}
                  />
                  {errors.time && <p className="text-red-400 text-xs mt-1">{errors.time}</p>}
                </div>
              </div>

              <div>
                <label className="text-slate-300 text-sm font-semibold block mb-2">Location Coordinates Description *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Corner of 5th Ave and Riverside Dr, near the main hub entrance..."
                  value={form.location}
                  onChange={e => update('location', e.target.value)}
                />
                {errors.location && <p className="text-red-400 text-xs mt-1">{errors.location}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 text-sm font-semibold block mb-2">ZIP Sector Code</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 400001"
                    maxLength={8}
                    value={form.zip}
                    onChange={e => update('zip', e.target.value)}
                  />
                </div>
              </div>

              {/* Interactive Map Picker */}
              <div>
                <label className="text-slate-300 text-sm font-semibold block mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  Tactical Geocode coordinates (Click to pin)
                </label>
                <div className="rounded-xl overflow-hidden border border-cyan-500/10 shadow-2xl" style={{ height: '240px' }}>
                  <TacticalMap
                    interactive
                    onLocationSelect={coords => update('coordinates', coords)}
                    selectedCoords={form.coordinates}
                  />
                </div>
                {form.coordinates && (
                  <div className="text-emerald-400 text-xs font-mono mt-2 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Node registered at coordinates: X: {form.coordinates.x.toFixed(2)}, Y: {form.coordinates.y.toFixed(2)}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Description & Evidence */}
          {step === 3 && (
            <div className="space-y-6">
              {/* Detailed narrative */}
              <div>
                <label className="text-slate-300 text-sm font-semibold block mb-2">
                  Detailed Forensic Narrative *
                  <span className="text-slate-500 font-normal ml-2">(minimum 20 characters)</span>
                </label>
                <textarea
                  className="form-input resize-none text-slate-200 bg-[#081321] border border-cyan-500/10 rounded-xl"
                  rows={5}
                  placeholder="Provide an exact account of the incident. Note physical details, assets involved, IP targets if cyber-related, or other critical parameters..."
                  value={form.description}
                  onChange={e => update('description', e.target.value)}
                />
                <div className="flex justify-between mt-1">
                  {errors.description && <p className="text-red-400 text-xs">{errors.description}</p>}
                  <span className={`text-xs font-mono ml-auto ${form.description.length < 20 ? 'text-slate-500' : 'text-cyan-400'}`}>
                    {form.description.length} characters
                  </span>
                </div>
              </div>

              {/* Suspect Photo & Video Upload */}
              <div className="border-t border-cyan-500/10 pt-4">
                <label className="text-slate-300 text-sm font-bold block mb-2 flex items-center gap-2 tracking-tight">
                  <Camera className="w-4 h-4 text-cyan-400 animate-pulse" />
                  Suspect & Criminal Visual Evidence (Photo / Video)
                </label>
                <div
                  className={`drop-zone p-6 text-center cursor-pointer transition-all ${
                    suspectDragOver ? 'drag-over border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)]' : 'border-cyan-500/15'
                  } bg-[#0b1624]/60 border-2 border-dashed rounded-xl`}
                  onDragOver={e => { e.preventDefault(); setSuspectDragOver(true); }}
                  onDragLeave={() => setSuspectDragOver(false)}
                  onDrop={e => { e.preventDefault(); setSuspectDragOver(false); handleSuspectMedia(e.dataTransfer.files); }}
                  onClick={() => suspectMediaInputRef.current?.click()}
                >
                  <Camera className="w-8 h-8 text-cyan-400/40 mx-auto mb-2" />
                  <div className="text-slate-300 text-xs font-semibold">Drop suspect images/videos here or click to select</div>
                  <div className="text-slate-500 text-[10px] mt-0.5">Specifically upload faces, physical build, or action sequences (Max 100MB)</div>
                  <input
                    ref={suspectMediaInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={e => handleSuspectMedia(e.target.files)}
                  />
                </div>

                {/* Previews */}
                {form.suspectMedia.length > 0 && (
                  <div className="grid grid-cols-4 gap-3 mt-3">
                    {form.suspectMedia.map((m, i) => (
                      <div key={i} className="relative group rounded-xl overflow-hidden border border-cyan-500/25 bg-[#030d17] aspect-square shadow-lg">
                        {m.type.startsWith('image/') ? (
                          <img src={m.preview} alt={m.name} className="w-full h-full object-cover" />
                        ) : (
                          <video src={m.preview} className="w-full h-full object-cover" muted loops playsInline />
                        )}
                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                          <span className="text-[9px] text-slate-300 truncate font-mono font-bold leading-tight">{m.name}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setForm(prev => ({
                                ...prev,
                                suspectMedia: prev.suspectMedia.filter((_, j) => j !== i)
                              }));
                            }}
                            className="self-end p-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/40 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* General Evidence Logs */}
              <div className="border-t border-cyan-500/10 pt-4">
                <label className="text-slate-300 text-sm font-semibold block mb-2 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-cyan-400" />
                  Additional Evidence Logs & Documents (Optional)
                </label>
                <div
                  className={`drop-zone p-5 text-center cursor-pointer transition-all ${
                    dragOver ? 'drag-over border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)]' : 'border-cyan-500/15'
                  } bg-[#0b1624]/60 border-2 border-dashed rounded-xl`}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files); }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-6 h-6 text-slate-500/40 mx-auto mb-2" />
                  <div className="text-slate-300 text-xs font-semibold">Drop additional text logs, PDFs, or audit trails</div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    className="hidden"
                    onChange={e => handleFile(e.target.files)}
                  />
                </div>

                {form.files.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {form.files.map((f, i) => (
                      <div key={i} className="flex items-center gap-3 bg-[#030c17]/80 rounded-lg px-3 py-2 border border-cyan-500/10">
                        <FileText className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                        <span className="text-white text-sm flex-1 truncate">{f.name}</span>
                        <span className="text-slate-500 text-xs font-mono">{(f.size / 1024).toFixed(1)} KB</span>
                        <button
                          onClick={() => setForm(prev => ({ ...prev, files: prev.files.filter((_, j) => j !== i) }))}
                          className="text-slate-500 hover:text-red-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Identity */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="bg-[#030c17]/60 border border-cyan-500/10 rounded-xl p-4">
                <h3 className="text-white font-semibold mb-1 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  Reporters Security Protocol
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed">Anonymous reports are processed without tracing metadata. Encrypted hash generated upon submission.</p>
              </div>

              {/* Toggle */}
              <div className="flex items-center justify-between p-4 bg-[#030c17]/60 border border-cyan-500/10 rounded-xl">
                <div>
                  <div className="text-white font-semibold text-sm">File Anonymously</div>
                  <div className="text-slate-400 text-xs mt-0.5">Strip identity parameters and geolocation identifiers</div>
                </div>
                <div
                  className={`toggle-track ${form.anonymous ? 'on' : ''}`}
                  onClick={() => update('anonymous', !form.anonymous)}
                >
                  <div className="toggle-thumb" />
                </div>
              </div>

              {!form.anonymous && (
                <div className="space-y-4 animate-fade-in bg-slate-900/30 p-4 rounded-xl border border-cyan-500/5">
                  <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs">
                    ⚠ Contact credentials will only be referenced by assigned dispatch units for verification logic.
                  </div>
                  <div>
                    <label className="text-slate-300 text-sm font-semibold block mb-2">Reporter Signature / Alias *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter name or alias"
                      value={form.contact}
                      onChange={e => update('contact', e.target.value)}
                    />
                    {errors.contact && <p className="text-red-400 text-xs mt-1">{errors.contact}</p>}
                  </div>
                  <div>
                    <label className="text-slate-300 text-sm font-semibold block mb-2">Contact Link (Email/Phone)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="phone link or email address"
                      value={form.email}
                      onChange={e => update('email', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="bg-[#030c17]/60 border border-cyan-500/10 rounded-xl p-4 space-y-2.5">
                <div className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-3 font-bold">Submission Summary</div>
                {[
                  ['Sector ID', `${form.type} — ${form.category}`],
                  ['Threat Index', form.severity],
                  ['Timestamp', `${form.date} • ${form.time}`],
                  ['Geoloc Descr', form.location],
                  ['Suspect Visuals', `${form.suspectMedia.length} photo/video log(s) attached`],
                  ['Additional Logs', `${form.files.length} document(s) attached`],
                  ['Privacy', form.anonymous ? 'ZKP Anonymous' : form.contact],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-3">
                    <span className="text-slate-500 text-xs font-mono w-28 flex-shrink-0">{k}</span>
                    <span className="text-white text-xs truncate">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between">
          <button
            onClick={prev}
            disabled={step === 1}
            className="btn-ghost flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          {step < 4 ? (
            <button onClick={next} className="btn-cyan flex items-center gap-2 text-xs">
              Next Step
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} className="btn-crimson flex items-center gap-2 px-6 text-xs">
              <Shield className="w-4 h-4" />
              Submit Encrypted Report
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Receipt */}
      <ConfirmationReceipt
        isOpen={!!receipt}
        onClose={() => { setReceipt(null); setActiveView('dashboard'); setForm(INITIAL_FORM); setStep(1); }}
        incidentId={receipt?.id}
        trackingHash={receipt?.hash}
      />
    </div>
  );
}
