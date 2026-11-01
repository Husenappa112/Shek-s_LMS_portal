import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  Lock,
  Mail,
  GraduationCap,
  Shield,
  Briefcase,
  Building,
  ArrowRight,
  Flame,
  Award,
  CheckCircle2,
  Phone,
} from 'lucide-react';
import type { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginAs, setActiveNavTab } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginWithEmail(email, password);
  };

  const handleRoleSelect = (role: UserRole) => {
    loginAs(role);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Side: Brand & Feature Highlights */}
        <div className="md:col-span-5 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden border border-amber-400/50 shadow-md bg-black shrink-0">
                <img
                  src={DEVELOPER_INFO.logoUrl}
                  alt="SHEK's LMS Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight text-white">
                  SHEK's<span className="text-amber-400">LMS</span>
                </span>
                <p className="text-[10px] text-amber-300 font-medium">{DEVELOPER_INFO.website}</p>
              </div>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Learner Workspace &amp; Progress Gateway
              </h2>
              <p className="text-xs text-amber-200/80 font-serif italic mt-1">
                "{DEVELOPER_INFO.motto}"
              </p>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Log in with your email to unlock your personalized learning dataset, streak metrics, assigned capstone projects, and official credentials.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Continuous Study Streak &amp; Gamified XP</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Real-Time Syllabus &amp; Video Progress Tracking</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Verifiable Course &amp; Capstone Project Certificates</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-3">
            <div className="w-10 h-12 rounded-xl overflow-hidden border border-amber-400/40 shrink-0 bg-black">
              <img
                src={DEVELOPER_INFO.avatarUrl}
                alt={DEVELOPER_INFO.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div>
              <p className="font-bold text-white text-xs">
                {DEVELOPER_INFO.name} ({DEVELOPER_INFO.gender})
              </p>
              <p className="text-[10px] text-amber-400 font-medium">Founder &amp; Chief Architect</p>
              <p className="flex items-center gap-1.5 mt-0.5 text-slate-300">
                <Phone className="w-3 h-3 text-amber-400" />
                <span>{DEVELOPER_INFO.phone}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Authentication Form & Quick Access */}
        <div className="md:col-span-7 p-6 sm:p-10 space-y-6">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Sign In to Your Account</h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter your email address to access your course progress and upcoming interviews.
            </p>
          </div>

          {/* 1-Click Quick Persona Selection */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Instant 1-Click Persona Sign-In:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleRoleSelect('LEARNER')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-amber-500 text-left transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">Arjun Verma</p>
                  <p className="text-[10px] text-amber-600 font-semibold">Active Learner</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('SUPER_ADMIN')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-purple-500 text-left transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">Shekanna H</p>
                  <p className="text-[10px] text-purple-600 font-semibold">Super Admin</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('TRAINER')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-left transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">Ananya Iyer</p>
                  <p className="text-[10px] text-emerald-600 font-semibold">Lead Trainer</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('ORG_ADMIN')}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-slate-200 hover:border-blue-500 text-left transition-all group"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Building className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">Vikram Rao</p>
                  <p className="text-[10px] text-blue-600 font-semibold">Org Admin</p>
                </div>
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <span className="w-full border-t border-slate-200" />
            <span className="bg-white px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
              Or sign in with email
            </span>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. arjun@cloudscale.com or your email"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <span className="text-[11px] text-slate-400">(Any password for demo)</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember this workstation</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
            >
              <span>Sign In &amp; Load My Learning Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Registration Redirect */}
          <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            <span>New student looking to join an upcoming batch? </span>
            <button
              onClick={() => setActiveNavTab('register')}
              className="font-bold text-blue-600 hover:underline"
            >
              Register for Courses (&lt; ₹800) →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
