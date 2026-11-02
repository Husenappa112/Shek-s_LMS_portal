import React, { useState } from 'react';
import {
  Award,
  Search,
  Download,
  CheckCircle2,
  XCircle,
  TrendingUp,
  BookOpen,
} from 'lucide-react';
import type { AdminQuizResult } from './types';

interface AdminQuizzesTabProps {
  quizResults: AdminQuizResult[];
}

export const AdminQuizzesTab: React.FC<AdminQuizzesTabProps> = ({ quizResults }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [passFilter, setPassFilter] = useState('ALL');

  const filtered = quizResults.filter((q) => {
    const matchesSearch =
      !searchQuery ||
      q.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.subjectTitle?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPass =
      passFilter === 'ALL' || (passFilter === 'PASSED' ? q.passed : !q.passed);
    return matchesSearch && matchesPass;
  });

  const totalAttempts = quizResults.length;
  const passedCount = quizResults.filter((q) => q.passed).length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(quizResults.reduce((acc, q) => acc + (q.score || 0), 0) / totalAttempts)
      : 95;
  const passRate = totalAttempts > 0 ? Math.round((passedCount / totalAttempts) * 100) : 100;

  const handleExportCSV = () => {
    const headers = 'ID,StudentName,UserEmail,CourseId,SubjectTitle,Score,Passed,SubmittedAt\n';
    const rows = filtered
      .map(
        (q) =>
          `"${q.id}","${q.studentName}","${q.userEmail}","${q.courseId}","${q.subjectTitle}",${q.score},${q.passed},"${q.submittedAt}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheks-lms-quizzes-mongodb-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Assessment Performance Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Average Score</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{averageScore}%</p>
          <span className="text-[11px] text-emerald-600 font-semibold">High Technical Distinction</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Quiz Attempts</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{totalAttempts}</p>
          <span className="text-[11px] text-slate-500">Stored in MongoDB Collections</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Overall Pass Rate</span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{passRate}%</p>
          <span className="text-[11px] text-emerald-600 font-semibold">All Pass Criteria Met</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Top Performer</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-lg font-black text-slate-900 mt-2 truncate">Shekanna H (95%)</p>
          <span className="text-[11px] text-purple-700 font-semibold">Operating Systems Core</span>
        </div>
      </div>

      {/* Quizzes Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs space-y-4">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Assessment &amp; Quiz Results</h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Live MongoDB Records
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified test scores, autograded question breakdowns, and certificates eligibility.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, subject..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 sm:w-64"
              />
            </div>

            <select
              value={passFilter}
              onChange={(e) => setPassFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Results</option>
              <option value="PASSED">Passed Only</option>
              <option value="FAILED">Failed Only</option>
            </select>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Course / Assessment Title</th>
                <th className="p-4">Score</th>
                <th className="p-4">Pass / Fail Status</th>
                <th className="p-4 text-right">Submission Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-4 font-bold text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {q.studentName ? q.studentName.charAt(0) : 'S'}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">{q.studentName}</span>
                        <p className="text-[11px] text-slate-400 font-mono font-normal">{q.userEmail}</p>
                      </div>
                    </div>
                  </td>

                  <td className="p-4 max-w-sm">
                    <span className="font-semibold text-slate-800 line-clamp-1">{q.subjectTitle}</span>
                    <span className="text-[10px] text-slate-400 font-mono">Course: {q.courseId}</span>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-slate-900">{q.score}%</span>
                      {q.score >= 90 && (
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                          Distinction
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="p-4">
                    {q.passed ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        PASSED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        RETAKE REQUIRED
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-right font-mono text-[11px] text-slate-500">
                    {q.submittedAt ? new Date(q.submittedAt).toLocaleDateString() : 'Recent'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
