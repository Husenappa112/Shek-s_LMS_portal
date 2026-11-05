import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModals } from './components/AuthModals';
import { AIChatbotWidget } from './components/AIChatbotWidget';
import { DemoGuideModal } from './components/DemoGuideModal';
import { ReminderModal } from './components/ReminderModal';
import { ActiveAlarmToast } from './components/ActiveAlarmToast';
import { HomePage } from './pages/public/HomePage';
import { CoursesCatalogPage } from './pages/public/CoursesCatalogPage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { RegistrationPage } from './pages/public/RegistrationPage';
import { LoginPage } from './pages/public/LoginPage';
import { SyllabusExplorerPage } from './pages/public/SyllabusExplorerPage';
import { TakeQuizPage } from './pages/public/TakeQuizPage';
import { MockInterviewPage } from './pages/public/MockInterviewPage';
import { ExamsPortalPage } from './pages/public/ExamsPortalPage';
import { CertificatesPage } from './pages/public/CertificatesPage';
import { LearnerDashboard } from './pages/learner/LearnerDashboard';
import { TrainerDashboard } from './pages/trainer/TrainerDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { OrgOwnerDashboard } from './pages/organization/OrgOwnerDashboard';
import { VerifyEmailPage } from './pages/public/VerifyEmailPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';
import { CoursePlayer } from './pages/learner/CoursePlayer';
import { MessageCircle } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeNavTab, isLoggedIn, currentRole, activeCoursePlayerId, setActiveCoursePlayerId } = useApp();
  const [demoGuideOpen, setDemoGuideOpen] = useState(false);

  // If a course is actively open in the player, show the immersive distraction-free player
  if (activeCoursePlayerId) {
    return (
      <CoursePlayer
        courseId={activeCoursePlayerId}
        onBack={() => {
          if (typeof window !== 'undefined' && window.history.state && window.history.state.courseId) {
            window.history.back();
          } else {
            setActiveCoursePlayerId(null);
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-blue-600 selection:text-white relative">
      {/* Sticky Global Navigation */}
      <Navbar onOpenDemoInfo={() => setDemoGuideOpen(true)} />

      {/* Dynamic Main Body Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeNavTab === 'home' && <HomePage />}
        {activeNavTab === 'about' && <AboutPage />}
        {activeNavTab === 'courses' && <CoursesCatalogPage />}
        {activeNavTab === 'syllabus' && <SyllabusExplorerPage />}
        {activeNavTab === 'projects' && <ProjectsPage />}
        {activeNavTab === 'take-quiz' && <TakeQuizPage />}
        {activeNavTab === 'mock-interview' && <MockInterviewPage />}
        {activeNavTab === 'exams' && <ExamsPortalPage />}
        {activeNavTab === 'certificates' && <CertificatesPage />}
        {activeNavTab === 'contact' && <ContactPage />}
        {activeNavTab === 'register' && <RegistrationPage />}
        {activeNavTab === 'login' && <LoginPage />}
        {activeNavTab === 'verify-email' && <VerifyEmailPage />}
        {activeNavTab === 'reset-password' && <ResetPasswordPage />}

        {activeNavTab === 'portal' && (
          <div>
            {!isLoggedIn ? (
              <LoginPage />
            ) : (
              <div>
                {currentRole === 'LEARNER' && <LearnerDashboard />}
                {currentRole === 'TRAINER' && <TrainerDashboard />}
                {currentRole === 'ORG_ADMIN' && <OrgOwnerDashboard />}
                {currentRole === 'SUPER_ADMIN' && <AdminDashboard />}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Global Comprehensive Footer */}
      <Footer onOpenDemoInfo={() => setDemoGuideOpen(true)} />

      {/* Floating 24/7 AI Knowledge Assistant */}
      <AIChatbotWidget />

      {/* Floating WhatsApp Quick Connect Button */}
      <a
        href="https://wa.me/917022615394?text=Hello%20SHEK'sLMS,%20I%20have%20an%20inquiry%20about%20courses%20and%20enrollments"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact SHEK'sLMS on WhatsApp"
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xl shadow-emerald-600/30 hover:scale-105 transition-all group border border-emerald-400/40 cursor-pointer"
      >
        <div className="relative">
          <MessageCircle className="w-5 h-5 fill-white text-emerald-600" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-emerald-600 animate-pulse" />
        </div>
        <span className="hidden sm:inline">WhatsApp: +91 7022615394</span>
        <span className="sm:hidden font-semibold">WhatsApp</span>
      </a>

      {/* Authentication & 1-Click Role Login Modals */}
      <AuthModals />

      {/* Learning Reminders & Study Alarm Modal */}
      <ReminderModal />

      {/* Active Alarm Toast & Alert Banner */}
      <ActiveAlarmToast />

      {/* Demo Credentials & Architecture Evaluation Guide Modal */}
      <DemoGuideModal isOpen={demoGuideOpen} onClose={() => setDemoGuideOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

export default App;
