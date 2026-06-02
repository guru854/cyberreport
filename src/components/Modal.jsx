// ============================================================
// Modal.jsx — Reusable Modal & Slide Panel
// ============================================================
import { X } from 'lucide-react';
import { useEffect } from 'react';

export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeMap = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className={`relative panel-elevated rounded-2xl w-full ${sizeMap[size]} animate-slide-in-up`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-slate-100 font-bold text-lg">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function SlidePanel({ isOpen, onClose, title, subtitle, children }) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fade-in"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div className={`slide-panel bg-slate-900 border-l border-slate-800 z-50 flex flex-col ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-slate-800 flex-shrink-0">
          <div>
            <h2 className="text-slate-100 font-bold text-lg">{title}</h2>
            {subtitle && <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors mt-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </>
  );
}

export function ConfirmationReceipt({ isOpen, onClose, incidentId, trackingHash }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay animate-fade-in" onClick={onClose}>
      <div
        className="relative panel-elevated rounded-2xl w-full max-w-md animate-slide-in-up text-center p-8"
        onClick={e => e.stopPropagation()}
      >
        {/* Success Icon */}
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto mb-5 glow-emerald">
          <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">Report Submitted</h2>
        <p className="text-slate-400 text-sm mb-6">Your incident has been securely submitted and is pending official review. You may use your tracking ID to follow up.</p>

        {/* Tracking ID */}
        <div className="bg-slate-950 border border-slate-700 rounded-xl p-4 mb-6">
          <div className="text-slate-500 text-xs font-mono uppercase tracking-widest mb-2">Incident ID</div>
          <div className="text-emerald-400 font-mono font-bold text-lg tracking-wider">{incidentId}</div>
          <div className="text-slate-500 text-xs font-mono mt-1 break-all">Hash: {trackingHash}</div>
        </div>

        <div className="text-slate-600 text-xs mb-6 font-mono">
          Response time: typically 15–45 minutes<br />
          Emergency situations: call 911 immediately
        </div>

        <button onClick={onClose} className="btn-primary w-full py-3 rounded-xl">
          Close & Return to Dashboard
        </button>
      </div>
    </div>
  );
}
