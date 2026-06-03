// ============================================================
// views/LoginView.jsx — Authentication Login Page
// ============================================================
import { useState } from 'react';
import { Shield, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, ArrowRight, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginView({ onNavigate }) {
  const { login, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearError();
    
    if (!email || !password) {
      setLocalError('Please fill in all fields.');
      return;
    }

    const result = await login(email, password);
    if (result.success) {
      onNavigate?.('dashboard');
    } else {
      setLocalError(result.error);
    }
  };

  const fillDemo = (role) => {
    const demos = {
      admin: { email: 'admin@shieldpulse.gov.in', password: 'ShieldPulse@123' },
      police: { email: 'officer@shieldpulse.gov.in', password: 'ShieldPulse@123' },
      citizen: { email: 'citizen@example.com', password: 'ShieldPulse@123' },
    };
    setEmail(demos[role].email);
    setPassword(demos[role].password);
    setLocalError('');
  };

  const displayError = localError || error;

  return (
    <div className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        
        {/* Logo */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 mb-4 shadow-lg shadow-cyan-500/20">
            <Shield className="w-7 h-7 text-[#051424]" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">CyberReport Login</h1>
          <p className="text-slate-400 text-sm mt-1">Authorized personnel and registered citizens only</p>
        </div>

        {/* Demo Quick Access */}
        <div className="bg-[#051c33]/40 border border-cyan-500/15 rounded-xl p-4 mb-5 shadow-2xl backdrop-blur-md">
          <p className="text-cyan-400/80 text-[10px] font-mono uppercase tracking-widest mb-3 text-center font-bold">Quick Demo Access</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { role: 'admin', label: 'Admin Portal', color: 'rose', badge: '🛡️' },
              { role: 'police', label: 'Police Desk', color: 'cyan', badge: '👮' },
              { role: 'citizen', label: 'Citizen Portal', color: 'emerald', badge: '👤' },
            ].map(({ role, label, color, badge }) => (
              <button
                key={role}
                onClick={() => fillDemo(role)}
                className="flex flex-col items-center gap-1 p-2 rounded-lg border border-cyan-500/10 bg-[#051424]/50 hover:border-cyan-400/50 hover:bg-cyan-500/10 text-slate-400 hover:text-white transition-all duration-200"
              >
                <span className="text-lg">{badge}</span>
                <span className="text-[10px] font-bold">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="bg-gradient-to-br from-[#051a30]/80 to-[#020b14]/90 border border-cyan-500/15 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            {displayError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-950/45 border border-red-500/35">
                <AlertCircle className="w-4.5 h-4.5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-400 text-xs font-semibold">{displayError}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">
                Credential Identifier (Email)
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@agency.gov"
                  className="form-input pl-10"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-cyan-400/80 text-[10px] font-mono font-bold uppercase tracking-widest mb-1.5">
                Secure Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input pl-10 pr-10"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3 flex items-center justify-center gap-2 mt-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-505 text-[#051424] font-bold rounded-lg transition-all shadow-lg shadow-cyan-500/20"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin text-slate-800" /> Authenticating Core...</>
              ) : (
                <><UserCheck className="w-4 h-4" /> Initialize Session <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          {/* Register link */}
          <div className="mt-5 pt-5 border-t border-slate-800/85 text-center">
            <p className="text-slate-400 text-sm">
              New to CyberReport?{' '}
              <button
                onClick={() => onNavigate?.('register')}
                className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors"
              >
                Create Security Key
              </button>
            </p>
          </div>
        </div>

        {/* Back to landing */}
        <button
          onClick={() => onNavigate?.('landing')}
          className="w-full mt-6 text-slate-400 hover:text-cyan-400 text-sm font-semibold transition-colors text-center"
        >
          ← Return to Console Landing
        </button>
      </div>
    </div>
  );
}
