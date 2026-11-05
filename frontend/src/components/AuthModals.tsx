import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Shield, Building, Briefcase, GraduationCap, Lock, Mail, User, Phone, KeyRound, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import type { UserRole } from '../types';

export const AuthModals: React.FC = () => {
  const { authModalType, setAuthModalType, loginWithEmail, registerUser, setActiveNavTab } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('LEARNER');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!authModalType) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);
    try {
      const res = await loginWithEmail(email.trim(), password);
      if (res && !res.success) {
        setError(res.error?.message || 'Login failed. Please verify credentials.');
      } else {
        setAuthModalType(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to authenticate');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || !name.trim()) return;
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);
    const parts = name.trim().split(' ');
    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ') || 'Learner';
    try {
      const res = await registerUser({
        firstName,
        lastName,
        email: email.trim(),
        password,
        phone,
        role,
      });
      if (res.success) {
        setSuccessMsg(res.message || 'Registration successful! Please check your email to verify your account.');
      } else {
        setError(res.error?.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err?.message || 'Registration error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillCredentials = (fillEmail: string, fillPass: string = 'password123') => {
    setEmail(fillEmail);
    setPassword(fillPass);
    setError('');
    setSuccessMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-slate-100 animate-in fade-in zoom-in-95">
        <button
          onClick={() => {
            setAuthModalType(null);
            setError('');
            setSuccessMsg('');
          }}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {authModalType === 'login' ? (
          <div>
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">Sign in to SHEK'sLMS</h3>
              <p className="text-xs text-slate-500 mt-1">Enterprise Cloud Learning Management System</p>
            </div>

            {/* Fill Demo Credentials Section */}
            <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-2 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                <span>Fill Demo Credentials (Requires Password Validation):</span>
              </p>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => fillCredentials('shekannah2003@gmail.com', 'password123')}
                  className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-slate-200 hover:border-amber-500 text-left transition-all cursor-pointer"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 truncate">Shekanna H</p>
                    <p className="text-[9px] text-amber-600 font-semibold">Learner</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fillCredentials('shekannah2003@gmail.com', 'password123')}
                  className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-slate-200 hover:border-purple-500 text-left transition-all cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 truncate">Shekanna H</p>
                    <p className="text-[9px] text-purple-600 font-semibold">Super Admin</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fillCredentials('trainer@cloudscale.com', 'password123')}
                  className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-left transition-all cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 truncate">Ananya Iyer</p>
                    <p className="text-[9px] text-emerald-600 font-semibold">Trainer</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fillCredentials('admin@cloudscale.com', 'password123')}
                  className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-slate-200 hover:border-blue-500 text-left transition-all cursor-pointer"
                >
                  <Building className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 truncate">Vikram Rao</p>
                    <p className="text-[9px] text-blue-600 font-semibold">Org Admin</p>
                  </div>
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !email.trim() || !password}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Sign In with Credentials</span>
                )}
              </button>
            </form>

            <div className="mt-5 text-center text-xs text-slate-500">
              Don't have an account?{' '}
              <button
                onClick={() => {
                  setAuthModalType('signup');
                  setError('');
                }}
                className="font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">Create SHEK'sLMS Account</h3>
              <p className="text-xs text-slate-500 mt-1">Join corporate training &amp; industrial tracks</p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            {successMsg ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-xs font-bold text-emerald-900">{successMsg}</p>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalType(null);
                    setActiveNavTab('verify-email');
                  }}
                  className="w-full py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                >
                  Verify Email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ramesh@example.com"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="7022615394"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="LEARNER">Learner / Corporate Student</option>
                    <option value="TRAINER">Trainer / Technical Instructor</option>
                    <option value="ORG_ADMIN">Organization / Department Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password (min 8 chars, mixed case, num &amp; symbol)</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password@123"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all mt-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Registering...' : 'Create Account & Verify'}
                </button>
              </form>
            )}

            <div className="mt-4 text-center text-xs text-slate-500">
              Already have an account?{' '}
              <button
                onClick={() => {
                  setAuthModalType('login');
                  setError('');
                }}
                className="font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
