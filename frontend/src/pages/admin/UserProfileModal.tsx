import React from 'react';
import { X, Mail, Phone, Building, Briefcase, MapPin, Shield, Calendar, BookOpen, Award, CheckCircle2 } from 'lucide-react';
import type { ManagedUser } from './types';

interface UserProfileModalProps {
  user: ManagedUser | null;
  onClose: () => void;
  onEdit: (user: ManagedUser) => void;
  onToggleStatus: (user: ManagedUser) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user,
  onClose,
  onEdit,
  onToggleStatus,
}) => {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/30 border-2 border-white/20 text-white flex items-center justify-center text-2xl font-black shadow-inner">
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold">{user.name}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {user.status}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-200">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-blue-200 font-mono mt-0.5">{user.email}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">MongoDB ID: {user.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Key User Fields Grid (11 Required Fields) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-500" />
                Registered Email
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1 font-mono">{user.email}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-500" />
                Contact Phone
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1 font-mono">{user.phone || '7022615394'}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-purple-500" />
                Organization
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1">{user.organization || "SHEK's Global Platform"}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
                Department
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1">{user.department || 'Core Software Architecture'}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                Branch / Campus
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1">{user.branch || 'Bengaluru Campus'}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-rose-500" />
                Role &amp; Permissions
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1">{user.role}</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Registration Date
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active Member'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Last Login
              </span>
              <p className="text-xs font-bold text-slate-800 mt-1">{user.lastActive}</p>
            </div>
          </div>

          {/* User Enrollments in MongoDB */}
          {user.enrollments && user.enrollments.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                Active Course Enrollments ({user.enrollments.length})
              </h4>
              <div className="space-y-2">
                {user.enrollments.map((enr, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{enr.courseTitle}</p>
                      <span className="text-[10px] text-slate-500 font-mono">ID: {enr.courseId}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-blue-600">{enr.progress}%</span>
                      <p className="text-[10px] text-slate-400 uppercase">{enr.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* User Quiz Results in MongoDB */}
          {user.quizResults && user.quizResults.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-600" />
                Verified Quiz Attempts ({user.quizResults.length})
              </h4>
              <div className="space-y-2">
                {user.quizResults.map((q, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{q.subjectTitle}</p>
                      <span className="text-[10px] text-slate-500">
                        Submitted: {new Date(q.submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{q.score}%</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        PASSED
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={() => onToggleStatus(user)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
              user.status === 'ACTIVE'
                ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            {user.status === 'ACTIVE' ? 'Suspend Account' : 'Activate Account'}
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(user);
              }}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
            >
              Edit Information
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
