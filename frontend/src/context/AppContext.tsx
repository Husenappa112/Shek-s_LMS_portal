import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  User,
  UserRole,
  Course,
  Enrollment,
  GamificationProfile,
  InterviewSchedule,
  ScheduledExam,
  ProjectSubmission,
  AppNotification,
  SkillCompetency,
  AuditLog,
  CourseDiscussion,
  CourseRegistration,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
  INITIAL_GAMIFICATION,
  INITIAL_INTERVIEWS,
  INITIAL_EXAMS,
  INITIAL_PROJECT_SUBMISSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SKILLS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DISCUSSIONS,
  INITIAL_REGISTRATIONS,
} from '../data/mockData';

export type ActiveNavTab = 'home' | 'courses' | 'projects' | 'about' | 'contact' | 'portal' | 'register' | 'login';
export type PortalSubTab =
  | 'overview'
  | 'courses'
  | 'quiz'
  | 'interviews'
  | 'exams'
  | 'projects'
  | 'certificates'
  | 'simulation'
  | 'catalog'
  | 'webinars'
  | 'discussions';

interface AppContextType {
  activeNavTab: ActiveNavTab;
  setActiveNavTab: (tab: ActiveNavTab) => void;
  portalSubTab: PortalSubTab;
  setPortalSubTab: (tab: PortalSubTab) => void;
  navigateToLearnerPortal: (tab?: PortalSubTab) => void;
  isLoggedIn: boolean;
  currentUser: User | null;
  currentRole: UserRole;
  switchRole: (role: UserRole) => void;
  loginAs: (role: UserRole) => void;
  loginWithEmail: (email: string, password?: string) => void;
  loginAsCustomUser: (params: {
    name: string;
    email: string;
    role: UserRole;
    organizationName?: string;
    department?: string;
    phone?: string;
  }) => void;
  logout: () => void;
  courses: Course[];
  registrations: CourseRegistration[];
  addRegistration: (reg: Omit<CourseRegistration, 'id' | 'registeredAt' | 'status'>) => Promise<CourseRegistration>;
  enrollments: Enrollment[];
  gamification: GamificationProfile;
  interviews: InterviewSchedule[];
  exams: ScheduledExam[];
  projectSubmissions: ProjectSubmission[];
  notifications: AppNotification[];
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  skills: SkillCompetency[];
  auditLogs: AuditLog[];
  discussions: CourseDiscussion[];
  addDiscussion: (discussion: Omit<CourseDiscussion, 'id' | 'timestamp' | 'upvotes' | 'repliesCount'>) => void;
  upvoteDiscussion: (id: string) => void;
  enrollInCourse: (courseId: string) => void;
  updateLessonProgress: (courseId: string, lessonId: string, isCompleted: boolean) => void;
  activeCoursePlayerId: string | null;
  setActiveCoursePlayerId: (id: string | null) => void;
  addCourse: (course: Course) => void;
  submitProject: (submission: Omit<ProjectSubmission, 'id' | 'submittedDate' | 'status'>) => void;
  authModalType: 'login' | 'signup' | null;
  setAuthModalType: (type: 'login' | 'signup' | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeNavTab, setActiveNavTab] = useState<ActiveNavTab>('home');
  const [portalSubTab, setPortalSubTab] = useState<PortalSubTab>('overview');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentRole, setCurrentRole] = useState<UserRole>('LEARNER');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [registrations, setRegistrations] = useState<CourseRegistration[]>(INITIAL_REGISTRATIONS);
  const [enrollments, setEnrollments] = useState<Enrollment[]>(INITIAL_ENROLLMENTS);
  const [gamification, setGamification] = useState<GamificationProfile>(INITIAL_GAMIFICATION);
  const [interviews] = useState<InterviewSchedule[]>(INITIAL_INTERVIEWS);
  const [exams] = useState<ScheduledExam[]>(INITIAL_EXAMS);
  const [projectSubmissions, setProjectSubmissions] = useState<ProjectSubmission[]>(INITIAL_PROJECT_SUBMISSIONS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [skills] = useState<SkillCompetency[]>(INITIAL_SKILLS);
  const [auditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [discussions, setDiscussions] = useState<CourseDiscussion[]>(INITIAL_DISCUSSIONS);
  const [activeCoursePlayerId, setActiveCoursePlayerId] = useState<string | null>(null);
  const [authModalType, setAuthModalType] = useState<'login' | 'signup' | null>(null);

  const navigateToLearnerPortal = (tab: PortalSubTab = 'overview') => {
    if (!isLoggedIn) {
      setIsLoggedIn(true);
      setCurrentUser(DEMO_USERS.LEARNER);
      setCurrentRole('LEARNER');
    }
    setPortalSubTab(tab);
    setActiveCoursePlayerId(null);
    setActiveNavTab('portal');
  };

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    setCurrentUser(DEMO_USERS[role] || null);
    setIsLoggedIn(true);
    setActiveCoursePlayerId(null);
    setActiveNavTab('portal');
  };

  const loginAs = (role: UserRole) => {
    switchRole(role);
    setAuthModalType(null);
  };

  const loginWithEmail = (email: string, _password?: string) => {
    const trimmed = email.trim().toLowerCase();
    if (trimmed === 'shekanna@shekslms.com' || trimmed.includes('superadmin')) {
      switchRole('SUPER_ADMIN');
      fetch('http://127.0.0.1:5000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'shekanna@shekslms.com',
          firstName: 'Shekanna',
          lastName: 'H',
          role: 'SUPER_ADMIN',
        }),
      }).catch(() => {});
    } else if (trimmed === 'hhusenappa112@gmail.com' || trimmed.includes('hhusenappa')) {
      setCurrentRole('LEARNER');
      setCurrentUser(DEMO_USERS.HHUSENAPPA || {
        id: 'user-hhusenappa',
        email: 'hhusenappa112@gmail.com',
        firstName: 'Shekanna',
        lastName: 'H',
        phone: '7022615394',
        role: 'LEARNER',
        avatarUrl: '/assets/developer-shekanna.jpg',
        organizationName: "SHEK's Global Platform",
        department: 'Core Software Architecture',
        branch: 'Bengaluru Campus',
      });
      setIsLoggedIn(true);
      setActiveCoursePlayerId(null);
      setActiveNavTab('portal');
      setPortalSubTab('overview');

      // Sync and store in MongoDB backend
      fetch('http://127.0.0.1:5000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'hhusenappa112@gmail.com',
          firstName: 'Shekanna',
          lastName: 'H',
          role: 'LEARNER',
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          console.log('[SHEK\'s LMS MongoDB] User session saved to MongoDB:', data);
          if (data?.enrollments && Array.isArray(data.enrollments) && data.enrollments.length > 0) {
            setEnrollments((prev) => {
              const updated = [...prev];
              data.enrollments.forEach((dbEnr: any) => {
                const existingIdx = updated.findIndex((e) => e.courseId === dbEnr.courseId);
                const matchedCourse = courses.find((c) => c.id === dbEnr.courseId) || courses[0];
                if (existingIdx >= 0) {
                  updated[existingIdx] = {
                    ...updated[existingIdx],
                    progress: dbEnr.progress ?? updated[existingIdx].progress,
                    completedLessons: dbEnr.completedLessons ?? updated[existingIdx].completedLessons,
                  };
                } else {
                  updated.push({
                    id: dbEnr.id || `enr-${Date.now()}`,
                    courseId: dbEnr.courseId,
                    course: matchedCourse,
                    progress: dbEnr.progress || 0,
                    status: dbEnr.status || 'IN_PROGRESS',
                    completedLessons: dbEnr.completedLessons || [],
                    lastAccessedLessonId: dbEnr.completedLessons?.[0],
                  });
                }
              });
              return updated;
            });
          }
        })
        .catch((err) => {
          console.warn('[SHEK\'s LMS MongoDB Sync Notice]:', err);
        });
    } else if (trimmed === 'trainer@cloudscale.com' || trimmed.includes('trainer')) {
      switchRole('TRAINER');
    } else if (trimmed === 'admin@cloudscale.com' || trimmed.includes('orgadmin')) {
      switchRole('ORG_ADMIN');
    } else {
      // Dynamic user dataset
      const namePart = email.split('@')[0].replace(/[._-]/g, ' ');
      const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      const customLearner: User = {
        id: `user-${Date.now()}`,
        email: email.trim(),
        firstName: formattedName || 'Registered',
        lastName: 'Learner',
        phone: '7022615394',
        role: 'LEARNER',
        avatarUrl: '/assets/developer-shekanna.jpg',
        organizationName: "SHEK's Learning Network",
        department: 'Engineering & Technology',
        branch: 'Bengaluru Campus',
      };
      setCurrentUser(customLearner);
      setCurrentRole('LEARNER');
      setIsLoggedIn(true);
      setActiveNavTab('portal');

      fetch('http://127.0.0.1:5000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          firstName: formattedName || 'Registered',
          lastName: 'Learner',
          role: 'LEARNER',
        }),
      }).catch(() => {});
    }
    setAuthModalType(null);
  };

  const loginAsCustomUser = (params: {
    name: string;
    email: string;
    role: UserRole;
    organizationName?: string;
    department?: string;
    phone?: string;
  }) => {
    const parts = params.name.trim().split(' ');
    const firstName = parts[0] || 'User';
    const lastName = parts.slice(1).join(' ') || (params.role === 'LEARNER' ? 'Learner' : params.role === 'TRAINER' ? 'Instructor' : 'Admin');

    let defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80';
    if (params.role === 'TRAINER') {
      defaultAvatar = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80';
    } else if (params.role === 'ORG_ADMIN') {
      defaultAvatar = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80';
    }

    const customUser: User = {
      id: `user-${Date.now()}`,
      email: params.email.trim(),
      firstName,
      lastName,
      phone: params.phone || '7022615394',
      role: params.role,
      avatarUrl: defaultAvatar,
      organizationName: params.organizationName || (params.role === 'ORG_ADMIN' ? 'Enterprise Technology Corp' : "SHEK's Learning Network"),
      department: params.department || (params.role === 'LEARNER' ? 'Engineering & Technology' : params.role === 'TRAINER' ? 'L&D Faculty' : 'Executive Management'),
      branch: 'Bengaluru Campus',
    };

    setCurrentUser(customUser);
    setCurrentRole(params.role);
    setIsLoggedIn(true);
    setActiveCoursePlayerId(null);
    setActiveNavTab('portal');
    setAuthModalType(null);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setActiveNavTab('home');
    setActiveCoursePlayerId(null);
  };

  const addRegistration = async (reg: Omit<CourseRegistration, 'id' | 'registeredAt' | 'status'>): Promise<CourseRegistration> => {
    const newReg: CourseRegistration = {
      ...reg,
      id: `REG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      registeredAt: 'Just now',
      status: 'CONFIRMED',
    };

    // Attempt to register in backend API
    try {
      await fetch('http://127.0.0.1:5000/api/v1/courses/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReg),
      });
    } catch (err) {
      // Fallback silently if offline/sandboxed
    }

    setRegistrations((prev) => [newReg, ...prev]);
    return newReg;
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const addDiscussion = (discussion: Omit<CourseDiscussion, 'id' | 'timestamp' | 'upvotes' | 'repliesCount'>) => {
    const newDisc: CourseDiscussion = {
      ...discussion,
      id: `disc-${Date.now()}`,
      timestamp: 'Just now',
      upvotes: 1,
      repliesCount: 0,
    };
    setDiscussions((prev) => [newDisc, ...prev]);
  };

  const upvoteDiscussion = (id: string) => {
    setDiscussions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, upvotes: d.upvotes + 1 } : d))
    );
  };

  const enrollInCourse = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    if (enrollments.some((e) => e.courseId === courseId)) {
      setActiveCoursePlayerId(courseId);
      setActiveNavTab('portal');
      return;
    }

    const newEnrollment: Enrollment = {
      id: `enr-${Date.now()}`,
      courseId,
      course,
      progress: 0,
      status: 'ENROLLED',
      completedLessons: [],
      lastAccessedLessonId: course.modules[0]?.lessons[0]?.id,
    };

    setEnrollments((prev) => [newEnrollment, ...prev]);
    setActiveCoursePlayerId(courseId);
    setActiveNavTab('portal');
  };

  const updateLessonProgress = (courseId: string, lessonId: string, isCompleted: boolean) => {
    setEnrollments((prev) =>
      prev.map((enr) => {
        if (enr.courseId !== courseId) return enr;

        const completedSet = new Set(enr.completedLessons);
        if (isCompleted) {
          completedSet.add(lessonId);
        } else {
          completedSet.delete(lessonId);
        }

        const totalLessons = enr.course.modules.flatMap((m) => m.lessons).length;
        const completedCount = completedSet.size;
        const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 100;

        return {
          ...enr,
          completedLessons: Array.from(completedSet),
          progress: progressPercent,
          status: progressPercent >= 100 ? 'COMPLETED' : 'IN_PROGRESS',
          lastAccessedLessonId: lessonId,
        };
      })
    );

    // Award gamification points on completion
    if (isCompleted) {
      setGamification((prev) => ({
        ...prev,
        points: prev.points + 50,
      }));
    }

    // Persist lesson completion progress into backend MongoDB
    fetch('http://127.0.0.1:5000/api/v1/auth/save-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: currentUser?.email || 'hhusenappa112@gmail.com',
        courseId,
        lessonId,
        isCompleted,
      }),
    }).catch((err) => {
      console.warn('[MongoDB Progress Sync Notice]', err);
    });
  };

  const addCourse = (course: Course) => {
    setCourses((prev) => [course, ...prev]);
  };

  const submitProject = (submission: Omit<ProjectSubmission, 'id' | 'submittedDate' | 'status'>) => {
    const newSub: ProjectSubmission = {
      ...submission,
      id: `sub-${Date.now()}`,
      submittedDate: 'Just now',
      status: 'UNDER_REVIEW',
      mentorFeedback: 'Submitted successfully! Mentor review will be posted within 24 hours.',
    };
    setProjectSubmissions((prev) => [newSub, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        activeNavTab,
        setActiveNavTab,
        portalSubTab,
        setPortalSubTab,
        navigateToLearnerPortal,
        isLoggedIn,
        currentUser,
        currentRole,
        switchRole,
        loginAs,
        loginWithEmail,
        loginAsCustomUser,
        logout,
        courses,
        registrations,
        addRegistration,
        enrollments,
        gamification,
        interviews,
        exams,
        projectSubmissions,
        notifications,
        markNotificationAsRead,
        clearAllNotifications,
        skills,
        auditLogs,
        discussions,
        addDiscussion,
        upvoteDiscussion,
        enrollInCourse,
        updateLessonProgress,
        activeCoursePlayerId,
        setActiveCoursePlayerId,
        addCourse,
        submitProject,
        authModalType,
        setAuthModalType,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
