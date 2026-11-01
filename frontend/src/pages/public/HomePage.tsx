import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEVELOPER_INFO } from '../../data/mockData';
import {
  Sparkles,
  ArrowRight,
  Calendar,
  Clock,
  GitBranch,
  Phone,
  Mail,
  Video,
  GraduationCap,
  Users,
  Play,
  Briefcase,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { courses, setActiveNavTab, enrollInCourse } = useApp();

  // YouTube Demo Video Selector (First 2 courses + bonus 3rd)
  const demoCourses = courses.filter((c) => c.youtubeDemoId);
  const [activeDemoCourseId, setActiveDemoCourseId] = useState<string>(
    demoCourses[0]?.id || 'course-aws-devops'
  );

  const selectedDemoCourse = demoCourses.find((c) => c.id === activeDemoCourseId) || demoCourses[0];

  // Collaborating partner companies
  const partnerCompanies = [
    { name: 'Tata Consultancy Services (TCS)', category: 'IT Services & Consulting', logo: '🏢' },
    { name: 'Infosys Limited', category: 'Enterprise Digital Services', logo: '🌐' },
    { name: 'Wipro Technologies', category: 'Cloud & AI Infrastructure', logo: '⚡' },
    { name: 'Accenture', category: 'Technology Consulting', logo: '💼' },
    { name: 'Cognizant', category: 'Digital Engineering', logo: '🚀' },
    { name: 'Tech Mahindra', category: 'Telecom & Automation', logo: '📡' },
    { name: 'Capgemini', category: 'Enterprise Cloud Solutions', logo: '🔷' },
    { name: 'CloudScale Technologies', category: 'High-Scale Cloud Platform', logo: '☁️' },
  ];

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section - Inspired by E2E Management Services */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-8 sm:p-14 border border-slate-800 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl overflow-hidden border border-amber-400/50 shadow-lg bg-black shrink-0">
              <img
                src={DEVELOPER_INFO.logoUrl}
                alt="SHEK's LMS Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Official Portal: <strong>{DEVELOPER_INFO.website}</strong></span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight sm:leading-none">
            Transform Your IT Career with <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400">SHEK'sLMS</span>
          </h1>

          <p className="mt-3 text-xs sm:text-sm text-amber-200/90 font-serif italic">
            "{DEVELOPER_INFO.motto}"
          </p>

          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            Inspired by E2E Management Services: Providing industry-aligned IT training, college value-added programs, live interactive batches, and guaranteed real-world industrial capstone projects for every course. All courses specially subsidized <strong>below ₹800</strong>.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => setActiveNavTab('register')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
            >
              <span>Register for Course (&lt; ₹800)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                const demoEl = document.getElementById('demo-classes-section');
                demoEl?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-2 px-5 py-3.5 rounded-2xl text-xs sm:text-sm font-semibold bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 transition-colors"
            >
              <Video className="w-4 h-4 text-rose-400" />
              <span>Watch Free YouTube Demos</span>
            </button>

            <button
              onClick={() => setActiveNavTab('portal')}
              className="px-5 py-3.5 rounded-2xl text-xs sm:text-sm font-semibold bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
            >
              Learner Portal Sign In →
            </button>
          </div>

          {/* Quick Metrics Bar - E2E Reference */}
          <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-white">18,500+</p>
              <p className="text-xs text-slate-400 mt-0.5">Trained Students &amp; Alumni</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-amber-400">120+</p>
              <p className="text-xs text-slate-400 mt-0.5">Corporate &amp; Lead Trainers</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-400">94.8%</p>
              <p className="text-xs text-slate-400 mt-0.5">Placement &amp; Interview Success</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-blue-400">&lt; ₹800</p>
              <p className="text-xs text-slate-400 mt-0.5">Affordable Subsidized Fees</p>
            </div>
          </div>
        </div>
      </section>

      {/* Collaborating Partner Companies - Marquee Grid */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-widest">
            Corporate Placement Alliances &amp; Collaborations
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            Top Companies Hiring SHEK'sLMS Graduates
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Our curriculum and mock technical interviews are mapped directly to hiring criteria at leading multinational tech firms.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          {partnerCompanies.map((comp) => (
            <div
              key={comp.name}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all text-center space-y-1 group"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform inline-block">
                {comp.logo}
              </span>
              <p className="text-xs font-bold text-slate-900 leading-tight">{comp.name}</p>
              <p className="text-[10px] text-slate-500">{comp.category}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FREE YOUTUBE DEMO CLASSES SECTION - Embedded Interactive Player */}
      <section id="demo-classes-section" className="bg-slate-950 text-white rounded-3xl p-6 sm:p-12 border border-slate-800 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-2">
              <Video className="w-3.5 h-3.5" />
              <span>Free YouTube Demo Masterclasses</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Watch Course Demo Classes Before Enrolling
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Experience the teaching depth, live coding walkthroughs, and practical industry architecture firsthand from our lead trainers.
            </p>
          </div>

          <button
            onClick={() => setActiveNavTab('register')}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shrink-0 self-start md:self-auto"
          >
            Register for Batch (&lt; ₹800)
          </button>
        </div>

        {/* Demo Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {demoCourses.map((c, idx) => (
            <button
              key={c.id}
              onClick={() => setActiveDemoCourseId(c.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeDemoCourseId === c.id
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Demo {idx + 1}: {c.title.split('(')[0]}</span>
              <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-md font-mono">{c.price}</span>
            </button>
          ))}
        </div>

        {/* Embedded YouTube Video Player */}
        {selectedDemoCourse && selectedDemoCourse.youtubeDemoId && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl aspect-video relative">
              <iframe
                src={`https://www.youtube.com/embed/${selectedDemoCourse.youtubeDemoId}?rel=0`}
                title={selectedDemoCourse.youtubeDemoTitle || selectedDemoCourse.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="lg:col-span-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                  Currently Playing Demo
                </span>
                <h3 className="text-base font-bold text-white mt-1 leading-snug">
                  {selectedDemoCourse.youtubeDemoTitle || selectedDemoCourse.title}
                </h3>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Course Fee:</span>
                  <span className="text-emerald-400 font-bold font-mono">{selectedDemoCourse.price} (Subsidized)</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Lead Trainer:</span>
                  <span className="font-semibold text-white">{selectedDemoCourse.trainer.name}</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Batch Starts:</span>
                  <span className="font-semibold text-white">{selectedDemoCourse.batchStartDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Timing:</span>
                  <span className="font-semibold text-white">{selectedDemoCourse.scheduleTiming}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" />
                  Industrial Project Included:
                </p>
                <p className="text-slate-200 text-xs font-semibold mt-1">
                  {selectedDemoCourse.capstoneProject.title}
                </p>
              </div>

              <button
                onClick={() => setActiveNavTab('register')}
                className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Enroll in this Course ({selectedDemoCourse.price})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Ongoing Current Courses & Batches - All Priced Under ₹800 */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
              Live &amp; Upcoming Batches
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              All Courses Offered with Complete Syllabuses
            </h2>
            <p className="text-xs text-slate-500">
              Every course price is below ₹800 and includes hands-on labs, live instructor classes, and project defense.
            </p>
          </div>
          <button
            onClick={() => setActiveNavTab('courses')}
            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
          >
            <span>View Full Syllabuses Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Thumbnail, Badge & Price Pill */}
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-md">
                    Fee: {course.price}
                  </div>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-md">
                    {course.level}
                  </span>
                </div>

                <div className="p-5 space-y-3">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                    {course.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{course.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>

                  {/* Trainer & Schedule */}
                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <img
                        src={course.trainer.avatarUrl}
                        alt={course.trainer.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="font-semibold text-slate-800">{course.trainer.name}</span>
                      <span className="text-[10px] text-slate-400">({course.trainer.company})</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Starts: <strong>{course.batchStartDate}</strong></span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{course.scheduleTiming}</span>
                    </div>
                  </div>

                  {/* Capstone Project Pill */}
                  <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/60 text-xs">
                    <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1">
                      <GitBranch className="w-3 h-3 text-emerald-600" />
                      Guaranteed Industrial Project:
                    </p>
                    <p className="font-semibold text-emerald-950 text-[11px] truncate mt-0.5">
                      {course.capstoneProject.title}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveNavTab('register')}
                  className="py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
                >
                  Register Now
                </button>
                <button
                  onClick={() => enrollInCourse(course.id)}
                  className="py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  View Syllabus
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* College Value-Added Programs & Staffing Solutions - E2E Reference */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 space-y-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
            Institutional Alliances
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            College Value-Added Programs &amp; Corporate Staffing
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
            Partnering directly with engineering colleges, universities, and corporate enterprises across India to bridge the campus-to-corporate skills divide.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-black">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">College Value-Added Programs</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Semester-integrated technical curriculum covering AWS, React 19, Python Data Analytics, and Java microservices with university credits and practical lab evaluations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center font-black">
              <Briefcase className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Corporate Upskilling &amp; Training</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Custom enterprise bootcamps tailored to modern cloud migrations, zero-trust cybersecurity protocols, and test automation suites.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center font-black">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">Talent Staffing &amp; Recruitment</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pre-vetted engineering talent trained on real-world Git workflows, CI/CD pipelines, and coding standards, ready for day-one deployment.
            </p>
          </div>
        </div>
      </section>

      {/* Developer & Leadership Spotlight - Male Shekanna H */}
      <section className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div className="space-y-3 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
              Founder &amp; Chief Architect
            </span>
            <span className="text-[11px] font-mono text-slate-300">
              {DEVELOPER_INFO.website}
            </span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Designed &amp; Architected by {DEVELOPER_INFO.name} ({DEVELOPER_INFO.gender})
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            SHEK'sLMS was designed and engineered by {DEVELOPER_INFO.name} from Bengaluru, Karnataka. Built with high-scale multi-tenant data isolation, React 19, TypeScript, Express, SQLite/PostgreSQL Prisma ORM, and integrated AI intelligence.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300 pt-2">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Direct Call / WhatsApp: <strong>{DEVELOPER_INFO.phone}</strong></span>
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>{DEVELOPER_INFO.email}</span>
            </span>
          </div>
        </div>

        <div className="bg-slate-800/90 p-6 rounded-2xl border border-slate-700/80 shadow-2xl text-center shrink-0 w-full sm:w-72">
          <div className="w-28 h-36 mx-auto rounded-2xl overflow-hidden ring-4 ring-amber-400/40 mb-3 shadow-lg bg-black">
            <img
              src={DEVELOPER_INFO.avatarUrl}
              alt={DEVELOPER_INFO.name}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <h4 className="font-bold text-white text-base">{DEVELOPER_INFO.name}</h4>
          <p className="text-xs text-amber-400 font-medium">{DEVELOPER_INFO.title}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{DEVELOPER_INFO.location}</p>
          <p className="text-[11px] font-mono text-blue-400 mt-1">{DEVELOPER_INFO.website}</p>
          <div className="mt-4 pt-3 border-t border-slate-700/60">
            <a
              href={`tel:${DEVELOPER_INFO.phone}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors w-full justify-center shadow-md shadow-amber-500/20"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call: {DEVELOPER_INFO.phone}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
