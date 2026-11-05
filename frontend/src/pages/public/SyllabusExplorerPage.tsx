import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  CheckCircle2,
  FileText,
  Video,
  Code,
  Award,
  Zap,
  ArrowRight,
  Layers,
  Search,
} from 'lucide-react';

export const SyllabusExplorerPage: React.FC = () => {
  const { courses, setActiveCoursePlayerId, setActiveNavTab } = useApp();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || 'course-os-core');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    'mod-0': true,
    'mod-1': true,
  });
  const [searchQuery, setSearchQuery] = useState('');

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-8 sm:p-10 rounded-3xl border border-slate-800 shadow-md">
        <div className="max-w-3xl space-y-3">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
            Priority 7: Complete Multi-Module Architecture
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Comprehensive Course Syllabi
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Inspect the complete module-by-module technical syllabus for every course on SHEK'sLMS. Each module includes detailed lesson breakdowns, learning objectives, reading documents, runnable code examples, assessments, and integrated capstone projects.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Course Selector List */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search syllabus by course..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredCourses.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedCourseId(c.id)}
                className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                  c.id === selectedCourseId
                    ? 'bg-blue-50 border-blue-300 text-blue-900 shadow-xs'
                    : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className="text-blue-600 uppercase tracking-wider">{c.category}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">{c.price}</span>
                </div>
                <h4 className="text-xs font-bold leading-snug line-clamp-2">{c.title}</h4>
                <p className="text-[10px] text-slate-500 mt-1">
                  {c.modules.length} Modules &bull; {c.durationMinutes} mins
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Detailed Module-Wise Syllabus Display */}
        <div className="lg:col-span-8 space-y-6">
          {activeCourse && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
              {/* Course Meta Banner */}
              <div className="border-b border-slate-100 pb-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    {activeCourse.category} &middot; {activeCourse.level}
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    Instructor: <strong>{activeCourse.instructor}</strong>
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {activeCourse.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeCourse.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-600" />
                    <strong>{activeCourse.modules.length}</strong> Complete Modules
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <strong>{activeCourse.durationMinutes}</strong> Estimated Minutes
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-emerald-600" />
                    Subsidized Price: <strong>{activeCourse.price}</strong>
                  </span>
                </div>
              </div>

              {/* Modules Accordion */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Module-By-Module Curriculum ({activeCourse.modules.length} Modules)
                  </h3>
                  <button
                    onClick={() => {
                      const all: Record<string, boolean> = {};
                      activeCourse.modules.forEach((_, idx) => (all[`mod-${idx}`] = true));
                      setExpandedModules(all);
                    }}
                    className="text-xs text-blue-600 font-semibold hover:underline"
                  >
                    Expand All Modules
                  </button>
                </div>

                {activeCourse.modules.map((module, modIdx) => {
                  const isExpanded = expandedModules[`mod-${modIdx}`] ?? (modIdx === 0);
                  return (
                    <div
                      key={module.id}
                      className="border border-slate-200 rounded-2xl overflow-hidden transition-all"
                    >
                      {/* Module Header Bar */}
                      <button
                        type="button"
                        onClick={() => toggleModule(`mod-${modIdx}`)}
                        className="w-full px-5 py-4 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {modIdx + 1}
                          </span>
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                              {module.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {module.lessons.length} Lessons &bull; Integrated Assessment &amp; Practical Exercise
                            </p>
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-500" />
                        )}
                      </button>

                      {/* Module Content */}
                      {isExpanded && (
                        <div className="p-5 space-y-3 bg-white divide-y divide-slate-100 animate-in fade-in">
                          {module.lessons.map((lesson, lessonIdx) => (
                            <div key={lesson.id} className="pt-3 first:pt-0 flex items-start justify-between gap-4 text-xs">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                                    {modIdx + 1}.{lessonIdx + 1}
                                  </span>
                                  <span className="font-bold text-slate-800">{lesson.title}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-slate-400" />
                                    {lesson.durationMinutes} mins
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <FileText className="w-3 h-3 text-blue-500" />
                                    Reading Notes
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Code className="w-3 h-3 text-emerald-500" />
                                    Terminal Code Lab
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-amber-500" />
                                    Self-Check MCQ
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={() => {
                                  setActiveCoursePlayerId(activeCourse.id);
                                }}
                                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white transition-all shrink-0 cursor-pointer"
                              >
                                Study Lesson
                              </button>
                            </div>
                          ))}

                          {/* Module Practical Task Card */}
                          <div className="pt-4 mt-2">
                            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                <Code className="w-4 h-4 text-emerald-600 shrink-0" />
                                <div>
                                  <span className="font-bold text-slate-900 block">
                                    Module {modIdx + 1} Hands-on Milestone
                                  </span>
                                  <span className="text-[11px] text-slate-500">
                                    Build runnable code artifact &amp; submit verification output.
                                  </span>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                                Required for Certificate
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Start Course CTA */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">Ready to master this syllabus?</p>
                  <p className="text-[11px] text-slate-500">Subsidized batch enrollment with live instructor doubt sessions.</p>
                </div>
                <button
                  onClick={() => setActiveNavTab('register')}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Enroll in Course</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
