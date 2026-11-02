import React, { useState } from 'react';
import { Search, Download, CheckCircle2 } from 'lucide-react';
import type { AdminEnrollment } from './types';

interface AdminEnrollmentsTabProps {
  enrollments: AdminEnrollment[];
}

export const AdminEnrollmentsTab: React.FC<AdminEnrollmentsTabProps> = ({ enrollments }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const uniqueCourses = Array.from(new Set(enrollments.map((e) => e.courseTitle)));

  const filtered = enrollments.filter((e) => {
    const matchesSearch =
      !searchQuery ||
      e.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.studentEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.courseTitle?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = courseFilter === 'ALL' || e.courseTitle === courseFilter;
    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    return matchesSearch && matchesCourse && matchesStatus;
  });

  const handleExportCSV = () => {
    const headers = 'ID,StudentName,StudentEmail,CourseTitle,Progress,Status,EnrolledAt,LastAccessed\n';
    const rows = filtered
      .map(
        (e) =>
          `"${e.id}","${e.studentName}","${e.studentEmail}","${e.courseTitle}",${e.progress},"${e.status}","${e.enrolledAt}","${e.lastAccessedAt}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheks-lms-enrollments-mongodb-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs space-y-4 animate-in fade-in">
      {/* Header & Filters */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">Student Enrollment Management</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
              MongoDB Stored ({enrollments.length})
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time learner course assignments, progress milestones, and syllabus engagement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, email, course..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 sm:w-64"
            />
          </div>

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-xs truncate"
          >
            <option value="ALL">All Courses ({uniqueCourses.length})</option>
            {uniqueCourses.map((c, i) => (
              <option key={i} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="COMPLETED">COMPLETED</option>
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

      {/* Enrollments Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="p-4">Student Name &amp; Email</th>
              <th className="p-4">Course Enrolled</th>
              <th className="p-4">Enrollment Date</th>
              <th className="p-4">Completion Progress</th>
              <th className="p-4">Enrollment Status</th>
              <th className="p-4 text-right">Last Accessed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((enr) => (
              <tr key={enr.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-bold text-slate-900">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                      {enr.studentName ? enr.studentName.charAt(0) : 'S'}
                    </div>
                    <div>
                      <span className="font-bold text-slate-900">{enr.studentName || 'Shekanna H'}</span>
                      <p className="text-[11px] text-slate-400 font-mono font-normal">{enr.studentEmail}</p>
                    </div>
                  </div>
                </td>

                <td className="p-4 max-w-sm">
                  <span className="font-semibold text-slate-800 line-clamp-1">{enr.courseTitle}</span>
                  <span className="text-[10px] text-slate-400 font-mono">ID: {enr.courseId}</span>
                </td>

                <td className="p-4 text-slate-700 font-medium">
                  {enr.enrolledAt ? new Date(enr.enrolledAt).toLocaleDateString() : 'Active Track'}
                </td>

                <td className="p-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-900">{enr.progress}%</span>
                      <span className="text-slate-400">
                        {enr.completedLessons ? `${enr.completedLessons.length} lessons` : ''}
                      </span>
                    </div>
                    <div className="w-32 bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${
                          enr.progress >= 100
                            ? 'bg-emerald-500'
                            : enr.progress >= 50
                            ? 'bg-blue-600'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, enr.progress)}%` }}
                      ></div>
                    </div>
                  </div>
                </td>

                <td className="p-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      enr.status === 'COMPLETED' || enr.progress >= 100
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {enr.status || 'IN_PROGRESS'}
                  </span>
                </td>

                <td className="p-4 text-right font-mono text-[11px] text-slate-500">
                  {enr.lastAccessedAt ? new Date(enr.lastAccessedAt).toLocaleDateString() : 'Recent'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
