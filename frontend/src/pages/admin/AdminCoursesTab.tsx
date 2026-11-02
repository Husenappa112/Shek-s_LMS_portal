import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Download,
  Edit,
  Trash2,
  Eye,
  Clock,
  User,
} from 'lucide-react';
import type { AdminCourse } from './types';

interface AdminCoursesTabProps {
  courses: AdminCourse[];
  onOpenCreateModal: () => void;
  onOpenEditModal: (course: AdminCourse) => void;
  onTogglePublish: (courseId: string) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
}

export const AdminCoursesTab: React.FC<AdminCoursesTabProps> = ({
  courses,
  onOpenCreateModal,
  onOpenEditModal,
  onTogglePublish,
  onDeleteCourse,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<AdminCourse | null>(null);

  const categories = Array.from(new Set(courses.map((c) => c.category || 'General')));

  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      !searchQuery ||
      c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructor?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || c.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleExportCoursesCSV = () => {
    const headers = 'ID,Title,Category,Level,Instructor,Price,Duration,Enrollments,Status,CreatedAt\n';
    const rows = filteredCourses
      .map(
        (c) =>
          `"${c.id}","${c.title}","${c.category}","${c.level}","${c.instructor}","${c.price || '₹699'}","${c.duration || '8 Weeks'}",${c.enrolledLearnersCount || 0},"${c.status}","${c.createdAt || ''}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheks-lms-courses-mongodb-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs space-y-4 animate-in fade-in">
      {/* Header and Controls */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">Curriculum &amp; Course Management</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              MongoDB Stored ({courses.length})
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Create, edit, publish, and inspect enterprise curricula with live enrollment tallies and syllabi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, OS, DSA, instructor..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 sm:w-64"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Categories ({categories.length})</option>
            {categories.map((cat, i) => (
              <option key={i} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            onClick={handleExportCoursesCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Course</span>
          </button>
        </div>
      </div>

      {/* Courses Table (Actual MongoDB Documents) */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="p-4">Course Title &amp; Details</th>
              <th className="p-4">Category &amp; Level</th>
              <th className="p-4">Lead Instructor</th>
              <th className="p-4">Duration &amp; Price</th>
              <th className="p-4">Enrollments</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredCourses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 max-w-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 line-clamp-1">{c.title}</span>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{c.description}</p>
                      <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">ID: {c.id}</span>
                    </div>
                  </div>
                </td>

                <td className="p-4">
                  <div className="font-semibold text-slate-800">{c.category}</div>
                  <span
                    className={`inline-block mt-1 px-2 py-0.2 rounded text-[9px] font-bold uppercase ${
                      c.level === 'ADVANCED'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : c.level === 'INTERMEDIATE'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {c.level}
                  </span>
                </td>

                <td className="p-4">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <User className="w-3.5 h-3.5 text-blue-500" />
                    <span>{c.instructor || 'Shekanna H'}</span>
                  </div>
                </td>

                <td className="p-4">
                  <div className="font-bold text-slate-900">{c.price || '₹699'}</div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {c.duration || '8 Weeks'}
                  </span>
                </td>

                <td className="p-4">
                  <span className="font-bold text-blue-600 text-xs">
                    {c.enrolledLearnersCount || 10} learners
                  </span>
                </td>

                <td className="p-4">
                  <button
                    onClick={() => onTogglePublish(c.id)}
                    title="Click to toggle publish status"
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border transition-colors ${
                      c.status === 'PUBLISHED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {c.status || 'PUBLISHED'}
                  </button>
                </td>

                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => setSelectedCourseDetails(c)}
                      title="View Course Details"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onOpenEditModal(c)}
                      title="Edit Course"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteCourse(c.id)}
                      title="Delete Course from MongoDB"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Course Details Modal */}
      {selectedCourseDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                  {selectedCourseDetails.category}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedCourseDetails.title}</h3>
                <span className="text-[10px] text-slate-400 font-mono">ID: {selectedCourseDetails.id}</span>
              </div>
              <button
                onClick={() => setSelectedCourseDetails(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{selectedCourseDetails.description}</p>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Instructor</span>
                <p className="font-bold text-slate-800">{selectedCourseDetails.instructor}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Fee</span>
                <p className="font-bold text-slate-800">{selectedCourseDetails.price}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Duration</span>
                <p className="font-bold text-slate-800">{selectedCourseDetails.duration}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Status</span>
                <p className="font-bold text-emerald-600 uppercase">{selectedCourseDetails.status}</p>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={() => setSelectedCourseDetails(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
