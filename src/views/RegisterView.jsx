// ============================================================
// views/RegisterView.jsx — Citizen Registration Page
// ============================================================
import { useState } from 'react';
import { Shield, Mail, Lock, Eye, EyeOff, User, Phone, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterView({ onNavigate }) {
  const { register, loading } = useAuth();
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim() || formData.fullName.length < 2) errs.fullName = 'Full name required (min 2 chars)';
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Valid email required';
    if (!formData.password || formData.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(formData.password)) errs.password = 'Password must contain letters and numbers';
    if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});

    const result = await register({
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone || undefined,
      password: formData.password,
    });

    if (result.success) {
      setSuccess(true);
      setTimeout(() => onNavigate?.('dashboard'), 1500);
    } else {
      setErrors({ submit: result.error });
    }
  };

  const update = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  if (success) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <div className="text-center animate-fade-in flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-950/45 border border-emerald-500/25 mb-4 shadow-lg shadow-emerald-500/10 animate-bounce">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-black text-white mb-2">Account Created!</h2>
          <p className="text-slate-400">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        
        {/* Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 mb-4 shadow-lg shadow-cyan-500/20">
            <Shield className="w-7 h-7 text-[#051424]" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">Create Citizen Account</h1>
          <p className="text-slate-400 text-sm mt-1">Join CyberReport to report and track incidents</p>
        </div>

        <div className="bg-gradient-to-br from-[#051a30]/80 to-[#020b14]/90 border border-cyan-500/15 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.submit && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-950/45 border border-red-500/35">
                <AlertCircle className="w-4.5 h-4.5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-xs font-semibold">{errors.submit}</p>
              </div>
            )}

            {/* Full Name */}
            <div>
              <label className="block text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  id="register-name"
                  type="text"
                  value={formData.fullName}
                  onChange={e => update('fullName', e.target.value)}
                  placeholder="Your full name"
                  className={`form-input pl-10 ${errors.fullName ? 'border-red-500/30' : ''}`}
                />
              </div>
              {errors.fullName && <p className="text-red-400 text-xs mt-1">{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  id="register-email"
                  type="email"
                  value={formData.email}
                  onChange={e => update('email', e.target.value)}
                  placeholder="your@email.com"
                  className={`form-input pl-10 ${errors.email ? 'border-red-500/30' : ''}`}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Phone (optional) */}
            <div>
              <label className="block text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">
                Phone <span className="text-slate-400 normal-case">(optional)</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  id="register-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={e => update('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="form-input pl-10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={e => update('password', e.target.value)}
                  placeholder="Min 8 chars, letters + numbers"
                  className={`form-input pl-10 pr-10 ${errors.password ? 'border-red-500/30' : ''}`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  id="register-confirm-password"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  placeholder="Re-enter password"
                  className={`form-input pl-10 ${errors.confirmPassword ? 'border-red-500/30' : ''}`}
                />
              </div>
              {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* Privacy notice */}
            <p className="text-slate-500 text-[10px] leading-relaxed">
              By creating an account, you agree to our privacy policy. Anonymous reporting is always available without credentials.
            </p>

            {/* Submit */}
            <button
              id="register-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3 flex items-center justify-center gap-2 mt-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-[#051424] font-bold rounded-lg transition-all shadow-lg shadow-cyan-500/20"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin text-slate-800" /> Initializing Profile...</> : 'Register Account'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-slate-800/85 text-center">
            <p className="text-slate-400 text-sm">
              Already have an account?{' '}
              <button onClick={() => onNavigate?.('login')} className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
                Sign in
              </button>
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate?.('landing')}
          className="w-full mt-6 text-slate-400 hover:text-cyan-400 text-sm font-semibold transition-colors text-center"
        >
          ← Back to home
        </button>
      </div>
    </div>
  );
}
