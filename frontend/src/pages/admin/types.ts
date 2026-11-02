import type { UserRole } from '../../types';

export interface ManagedUser {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: UserRole;
  phone?: string;
  department?: string;
  branch?: string;
  organization: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  completedCourses: number;
  lastActive: string;
  createdAt?: string;
  source?: 'MONGODB' | 'STORE' | 'SEED';
  enrollments?: any[];
  quizResults?: any[];
}

export interface AdminCourse {
  id: string;
  title: string;
  slug?: string;
  description: string;
  category: string;
  level: string;
  instructor: string;
  price?: string;
  duration?: string;
  enrolledLearnersCount?: number;
  status: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
  modulesCount?: number;
  thumbnailUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminEnrollment {
  id: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  progress: number;
  status: 'IN_PROGRESS' | 'COMPLETED';
  completedLessons?: string[];
  enrolledAt: string;
  lastAccessedAt: string;
}

export interface AdminQuizResult {
  id: string;
  userId: string;
  studentName: string;
  userEmail: string;
  courseId: string;
  subjectTitle: string;
  score: number;
  passed: boolean;
  submittedAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalInstructors: number;
  totalAdministrators: number;
  totalCourses: number;
  totalEnrollments: number;
  activeLearners: number;
  completedCourses: number;
  averageAssessmentScores: number;
  userRegistrationTrends?: Array<{ month: string; count: number }>;
  enrollmentTrends?: Array<{ week: string; enrollments: number }>;
  courseCompletionStats?: Array<{ courseId: string; title: string; enrolled: number; completed: number; completionRate: number }>;
  assessmentPerformance?: {
    totalAttempts: number;
    passedCount: number;
    failedCount: number;
    scoreBrackets?: { distinction: number; firstClass: number; pass: number; needsImprovement: number };
  };
  recentActivities?: Array<{ id: string; type: string; title: string; description: string; timestamp: string }>;
  recentUsers?: Array<{ id: string; name: string; email: string; role: string; organization?: string; createdAt: string }>;
  database?: string;
  mongodbUri?: string;
  serverUptime?: string;
}
