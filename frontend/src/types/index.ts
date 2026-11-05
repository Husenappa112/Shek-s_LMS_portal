export type UserRole = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'TRAINER' | 'LEARNER';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  organizationId?: string | null;
  organizationName?: string;
  department?: string;
  branch?: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  primaryColor: string;
  userCount: number;
  courseCount: number;
  status: 'ACTIVE' | 'SUSPENDED';
}

export type LessonType = 'DOCUMENT' | 'VIDEO' | 'PDF' | 'QUIZ' | 'ASSIGNMENT' | 'SCORM';

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect?: boolean;
}

export interface Question {
  id: string;
  type: 'MCQ' | 'MULTIPLE_SELECT' | 'TRUE_FALSE';
  prompt: string;
  explanation?: string;
  points: number;
  options: QuestionOption[];
}

export interface Assessment {
  id: string;
  title: string;
  timeLimitMinutes: number;
  passPercentage: number;
  questions: Question[];
}

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  durationMinutes: number;
  contentUrl?: string;
  textContent?: string;
  order: number;
  isRequired: boolean;
  assessment?: Assessment;
}

export interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface CourseProject {
  title: string;
  description: string;
  industryScenario: string;
  techStack: string[];
  deliverables: string[];
  durationWeeks: number;
}

export interface CourseTrainer {
  name: string;
  title: string;
  experience: string;
  company: string;
  avatarUrl: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  durationMinutes: number;
  passPercentage: number;
  certificateEnabled: boolean;
  modules: Module[];
  instructor: string;
  trainer: CourseTrainer;
  scheduleTiming: string;
  batchStartDate: string;
  capstoneProject: CourseProject;
  enrolledLearnersCount: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  price: string;
  youtubeDemoId?: string;
  youtubeDemoTitle?: string;
}

export interface CourseRegistration {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  collegeOrCompany: string;
  courseId: string;
  courseTitle: string;
  coursePrice: string;
  preferredBatch: string;
  trainingMode: string;
  registeredAt: string;
  status: 'CONFIRMED' | 'PENDING_APPROVAL';
}

export interface Enrollment {
  id: string;
  courseId: string;
  course: Course;
  progress: number;
  status: 'ENROLLED' | 'IN_PROGRESS' | 'COMPLETED';
  completedLessons: string[];
  lastAccessedLessonId?: string;
}

export interface GamificationProfile {
  points: number;
  level: number;
  currentStreak: number;
  badges: {
    id: string;
    name: string;
    description: string;
    icon: string;
    awardedAt: string;
  }[];
}

export interface Certificate {
  id: string;
  courseId?: string;
  courseTitle: string;
  recipientName: string;
  organizationName: string;
  certificateCode: string;
  issuedDate: string;
  grade: number;
}

export interface InterviewSchedule {
  id: string;
  title: string;
  roleTarget: string;
  companyTarget: string;
  interviewerName: string;
  dateTime: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'FEEDBACK_READY';
  meetLink: string;
  feedback?: string;
  score?: number;
}

export interface ScheduledExam {
  id: string;
  title: string;
  courseTitle: string;
  dateTime: string;
  durationMinutes: number;
  totalMarks: number;
  status: 'UPCOMING' | 'COMPLETED' | 'ACTIVE';
  score?: number;
  description?: string;
  passingMarks?: number;
  scheduledDate?: string;
}

export interface ProjectSubmission {
  id: string;
  projectTitle: string;
  courseTitle: string;
  githubUrl: string;
  liveDemoUrl?: string;
  submittedDate: string;
  status: 'UNDER_REVIEW' | 'APPROVED' | 'NEEDS_CHANGES';
  mentorFeedback?: string;
  grade?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  isRead: boolean;
  linkTab?: string;
}

export interface SkillCompetency {
  id: string;
  skillName: string;
  category: string;
  currentProficiency: number;
  targetProficiency: number;
  gap: number;
  recommendedCourse: string;
  certifiedEmployeesCount: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  tenant: string;
  ipAddress: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
}

export interface CourseDiscussion {
  id: string;
  courseId: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  title: string;
  content: string;
  timestamp: string;
  upvotes: number;
  isPinned?: boolean;
  repliesCount: number;
}

