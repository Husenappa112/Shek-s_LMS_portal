import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  Clock,
  Award,
  ShieldCheck,
  ArrowRight,
  Lock,
} from 'lucide-react';

export const ExamsPortalPage: React.FC = () => {
  const { exams, setActiveNavTab, isLoggedIn } = useApp();
  const [filterType, setFilterType] = useState<'ALL' | 'ACTIVE' | 'UPCOMING'>('ALL');

  const filteredExams = exams.filter((e) => {
    if (filterType === 'ACTIVE') return e.status === 'ACTIVE';
    if (filterType === 'UPCOMING') return e.status === 'UPCOMING';
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-2">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-950 text-white p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-md">
        <div className="max-w-2xl space-y-3">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
            Priority 9: Examinations &amp; Certification
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Official Examinations Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Semester assessments, industrial capstone evaluations, and verifiable technical credential exams. All examinations enforce a 70% passing threshold with MongoDB persistent ledgers.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          {(['ALL', 'ACTIVE', 'UPCOMING'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                filterType === type
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {type === 'ALL' ? 'All Scheduled Exams' : type === 'ACTIVE' ? 'Active / Open Now' : 'Upcoming Sessions'}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500 font-semibold">
          Showing {filteredExams.length} Examination Track(s)
        </div>
      </div>

      {/* Exams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredExams.map((exam) => {
          const passThreshold = exam.passingMarks || 70;
          const displayDate = exam.scheduledDate || exam.dateTime;
          return (
            <div
              key={exam.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    exam.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {exam.status === 'ACTIVE' ? '● Active Session' : '⏳ Scheduled Upcoming'}
                  </span>
                  <span className="text-xs font-bold text-slate-400 font-mono">
                    {exam.totalMarks} Marks
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">{exam.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {exam.description || `${exam.courseTitle} official comprehensive evaluation examination.`}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Duration</span>
                      <span className="font-bold text-slate-800">{exam.durationMinutes} Minutes</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Pass Threshold</span>
                      <span className="font-bold text-emerald-700">
                        {passThreshold}% ({Math.round((exam.totalMarks * passThreshold) / 100)} Marks)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2 text-xs text-slate-600">
                  <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    Scheduled: <strong>{new Date(displayDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</strong>
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  <span>Proctored &amp; Verifiable</span>
                </span>

              {isLoggedIn ? (
                <button
                  onClick={() => setActiveNavTab('portal')}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>Access in Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => setActiveNavTab('login')}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Login to Take Exam</span>
                </button>
              )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Proctored Exam Guidelines */}
      <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-purple-600" />
          <span>SHEK'sLMS Examination Rules &amp; Integrity Guidelines</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
          <div className="p-3 bg-white rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800 block">1. 70% Pass Benchmark</span>
            <p className="text-[11px]">Certificates are issued strictly upon achieving 70% or higher. Retakes require instructor authorization.</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800 block">2. Strict Single Attempt</span>
            <p className="text-[11px]">Timers run server-side. Page refreshes do not pause the exam clock.</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800 block">3. Cryptographic Verification</span>
            <p className="text-[11px]">Results are immutably signed and published to your student transcript in MongoDB.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
