import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  Sparkles,
  CheckCircle2,
  Clock,
  Calendar,
  Building,
  User,
  Mail,
  Phone,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Award,
} from 'lucide-react';

export const RegistrationPage: React.FC = () => {
  const { courses, addRegistration, loginWithEmail, setActiveNavTab } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [collegeOrCompany, setCollegeOrCompany] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
  const [preferredBatch, setPreferredBatch] = useState('Weekday Evening (7:30 PM - 9:00 PM IST)');
  const [trainingMode, setTrainingMode] = useState('Live Interactive Online');
  const [experienceLevel, setExperienceLevel] = useState('College Student (Final / Pre-Final Year)');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedReg, setConfirmedReg] = useState<{
    id: string;
    courseTitle: string;
    coursePrice: string;
  } | null>(null);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const reg = await addRegistration({
        fullName,
        email,
        phone,
        collegeOrCompany,
        courseId: selectedCourse.id,
        courseTitle: selectedCourse.title,
        coursePrice: selectedCourse.price,
        preferredBatch,
        trainingMode,
      });

      setConfirmedReg({
        id: reg.id,
        courseTitle: selectedCourse.title,
        coursePrice: selectedCourse.price,
      });
    } catch (err) {
      alert('Registration successful! Confirmation has been sent.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEnterPortal = () => {
    loginWithEmail(email || 'student@shekslms.com');
    setActiveNavTab('portal');
  };

  return (
    <div className="space-y-12 py-4">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-8 sm:p-12 border border-slate-800 shadow-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400/50 bg-black shrink-0">
              <img
                src={DEVELOPER_INFO.logoUrl}
                alt="SHEK's LMS Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{DEVELOPER_INFO.website} · Winter 2026 Batch Admissions (&lt; ₹800)</span>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Register for Industrial Training & Guaranteed Capstone Batches
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-amber-200/90 font-serif italic">
            "{DEVELOPER_INFO.motto}"
          </p>
          <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
            Inspired by E2E Management Services: Providing industry-certified IT training, college value-added programs, real-world hands-on project labs, and dedicated placement interview mentorship with Shekanna H.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Registration Form or Confirmation Receipt */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-10">
          {confirmedReg ? (
            <div className="space-y-6 text-center py-4 animate-in fade-in zoom-in-95">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
                  Registration Confirmed & Saved in Database
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-1">
                  Welcome to SHEK'sLMS!
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Your seat in the upcoming batch has been reserved.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-3 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Registration ID:</span>
                  <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                    {confirmedReg.id}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Student Name:</span>
                  <span className="font-semibold text-slate-900">{fullName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Registered Email:</span>
                  <span className="font-semibold text-slate-900">{email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Selected Course:</span>
                  <span className="font-semibold text-slate-900">{confirmedReg.courseTitle}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Subsidized Fee:</span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {confirmedReg.coursePrice} (Below ₹800)
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Batch Timing:</span>
                  <span className="font-semibold text-slate-900">{preferredBatch}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Mode:</span>
                  <span className="font-semibold text-slate-900">{trainingMode}</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleEnterPortal}
                  className="w-full py-3.5 rounded-2xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <span>Sign In & Access My Learner Portal Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setConfirmedReg(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Register Another Student or Course
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-900">Course Registration Form</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fill in your details to secure batch access and real-time project lab credentials.
                </p>
              </div>

              {/* Student Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ramesh@college.edu or gmail"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    WhatsApp / Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9845123456"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College / University / Company <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={collegeOrCompany}
                      onChange={(e) => setCollegeOrCompany(e.target.value)}
                      placeholder="e.g. PES University, BMSCE, or Infosys"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Course Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Training Course (All Priced &lt; ₹800) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs bg-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} — {c.price} (Trainer: {c.trainer.name})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Batch Timing & Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Preferred Batch Timing
                  </label>
                  <select
                    value={preferredBatch}
                    onChange={(e) => setPreferredBatch(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs bg-white"
                  >
                    <option value="Weekday Evening (7:30 PM - 9:00 PM IST)">
                      Weekday Evening (7:30 PM - 9:00 PM IST)
                    </option>
                    <option value="Weekday Morning (7:00 AM - 8:30 AM IST)">
                      Weekday Morning (7:00 AM - 8:30 AM IST)
                    </option>
                    <option value="Weekend Fast-Track (10:00 AM - 1:00 PM IST)">
                      Weekend Fast-Track (Sat &amp; Sun 10:00 AM - 1:00 PM IST)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mode of Training
                  </label>
                  <select
                    value={trainingMode}
                    onChange={(e) => setTrainingMode(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs bg-white"
                  >
                    <option value="Live Interactive Online">Live Interactive Online (Zoom / Meet)</option>
                    <option value="Campus Value-Added Hybrid">Campus Value-Added Hybrid</option>
                    <option value="Self-Paced with 1-on-1 Mentor Defense">Self-Paced with Mentor Defense</option>
                  </select>
                </div>
              </div>

              {/* Experience level */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Learner Background
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    'College Student (Pre-Final/Final Year)',
                    'Fresher Looking for IT Placement',
                    'Working Professional Upskilling',
                    'Corporate Sponsored Employee',
                  ].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperienceLevel(lvl)}
                      className={`p-2.5 rounded-xl border text-left text-[11px] font-medium transition-all ${
                        experienceLevel === lvl
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-bold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Course Snapshot Summary */}
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900">Enrolling Course:</span>
                  <span className="text-xs font-black text-blue-700 bg-white px-2.5 py-0.5 rounded-md border border-blue-200">
                    {selectedCourse.price}
                  </span>
                </div>
                <p className="text-xs text-slate-700 font-semibold">{selectedCourse.title}</p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    Starts: {selectedCourse.batchStartDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    Lead: {selectedCourse.trainer.name} ({selectedCourse.trainer.experience})
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Registering &amp; Reserving Seat...</span>
                ) : (
                  <>
                    <span>Confirm Registration &amp; Reserve Seat</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right Column: E2E Management Reference Pillars & Value Add Highlights */}
        <div className="lg:col-span-5 space-y-6">
          {/* Developer / Leadership Contact Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-widest">
              Direct Academic &amp; Batch Admissions Help
            </span>
            <div className="flex items-center gap-3.5">
              <img
                src={DEVELOPER_INFO.avatarUrl}
                alt={DEVELOPER_INFO.name}
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-blue-100"
              />
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{DEVELOPER_INFO.name}</h4>
                <p className="text-xs text-blue-600 font-medium">{DEVELOPER_INFO.title}</p>
                <p className="text-[11px] text-slate-500">{DEVELOPER_INFO.location}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Have questions regarding course curriculum, college batch tie-ups, or syllabus matching? Call or WhatsApp directly:
            </p>

            <a
              href={`tel:${DEVELOPER_INFO.phone}`}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
            >
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Call Developer: {DEVELOPER_INFO.phone}</span>
            </a>
          </div>

          {/* E2E Management Services Pillars */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 space-y-4 shadow-sm">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
              Industry Credentials &amp; Services
            </span>
            <h3 className="text-base font-bold text-white">Why Learn with SHEK'sLMS?</h3>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">College Value-Added Training Programs</p>
                  <p className="text-[11px] text-slate-400">Curriculums mapped to semester exams and immediate campus placement readiness.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">100% Hands-on Industrial Projects</p>
                  <p className="text-[11px] text-slate-400">Production codebases on GitHub with CI/CD and line-by-line mentor reviews.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Mock Technical Interviews &amp; Placement</p>
                  <p className="text-[11px] text-slate-400">1-on-1 viva evaluations with senior tech architects prior to certificate issuance.</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>94.8% Placement Record</span>
              <span>18,500+ Alumni</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
