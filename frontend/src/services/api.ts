/**
 * SHEK'sLMS Centralized API Service (Priority 2)
 *
 * Provides:
 * - Request timeout handling (default 10s) with AbortController
 * - Unified error handling & typed API responses
 * - Automatic Authorization header injection for authenticated requests
 * - No-cache headers for user data to prevent cross-account pollution
 * - Structured endpoints for Auth, Courses, Search, Reminders, AI, and Certificates
 */

/**
 * Resolves the API base URL dynamically.
 * 
 * - When running in the browser on localhost or 127.0.0.1, ALWAYS returns empty string ('')
 *   so that all requests (/api/...) route through the local Nginx reverse proxy (port 8080)
 *   or the Vite development proxy (port 5173). This completely prevents 'Failed to fetch'
 *   caused by unverified domain DNS or mismatched ports.
 * - Behind Nginx reverse proxy (port 8080 local or https://shekslms.com on EC2),
 *   relative paths ('') are standard and eliminate CORS, SSL, and DNS issues.
 */
export const getApiBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0') {
      return '';
    }
  }
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '' && !envUrl.includes('shekslms.com')) {
    return envUrl.trim();
  }
  return '';
};

export const API_BASE_URL = getApiBaseUrl();

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code?: string;
    message: string;
    details?: any;
    field?: string;
    attemptsRemaining?: number;
  };
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  skipAuth?: boolean;
}

/**
 * Core HTTP Request wrapper with timeout and error extraction
 */
async function request<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { timeoutMs = 10000, skipAuth = false, headers = {}, ...customConfig } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('sheks_lms_token') : null;

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
    ...(token && !skipAuth ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string>),
  };

  const config: RequestInit = {
    ...customConfig,
    headers: finalHeaders,
    signal: options.signal || controller.signal,
  };

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      if (typeof data === 'object' && data !== null) {
        return {
          success: false,
          error: data.error || {
            code: `HTTP_${response.status}`,
            message: data.message || `Request failed with status ${response.status}`,
          },
        };
      }
      return {
        success: false,
        error: {
          code: `HTTP_${response.status}`,
          message: typeof data === 'string' && data ? data : `Request failed with HTTP ${response.status}`,
        },
      };
    }

    return isJson ? data : { success: true, data: data as any };
  } catch (error: any) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      return {
        success: false,
        error: {
          code: 'TIMEOUT',
          message: `Request timed out after ${timeoutMs}ms. Please verify the backend server at ${API_BASE_URL} is running.`,
        },
      };
    }

    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: error.message || 'Network connection failed. Please ensure the backend is running.',
      },
    };
  }
}

export const api = {
  get: <T = any>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { method: 'GET', ...options }),

  post: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    }),

  put: <T = any>(endpoint: string, body?: any, options?: RequestOptions) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    }),

  delete: <T = any>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { method: 'DELETE', ...options }),

  // ==========================================
  // Auth Endpoints
  // ==========================================
  auth: {
    login: (credentials: { email: string; password?: string }) =>
      api.post('/api/v1/auth/login', credentials, { skipAuth: true }),

    register: (userData: any) =>
      api.post('/api/v1/auth/register', userData, { skipAuth: true }),

    verifyOtp: (email: string, otp: string) =>
      api.post('/api/v1/auth/verify-otp', { email: email.trim().toLowerCase(), otp: otp.trim() }, { skipAuth: true }),

    resendOtp: (email: string) =>
      api.post('/api/v1/auth/resend-otp', { email: email.trim().toLowerCase() }, { skipAuth: true }),

    verifyEmailToken: (token: string) =>
      api.post('/api/v1/auth/verify-email', { token: token.trim() }, { skipAuth: true }),

    resendVerificationToken: (email: string) =>
      api.post('/api/v1/auth/resend-verification', { email: email.trim().toLowerCase() }, { skipAuth: true }),

    getSmtpStatus: () =>
      api.get('/api/v1/auth/smtp-status', { skipAuth: true }),
  },

  // ==========================================
  // Course & Search Endpoints
  // ==========================================
  courses: {
    getAll: () => api.get('/api/v1/courses'),

    search: (query: string, category?: string, level?: string) => {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (category && category !== 'ALL') params.append('category', category);
      if (level && level !== 'ALL') params.append('level', level);
      return api.get(`/api/v1/courses/search?${params.toString()}`);
    },

    getById: (courseId: string) => api.get(`/api/v1/courses/${courseId}`),

    registerCourse: (data: any) => api.post('/api/v1/courses/register', data),
  },

  // ==========================================
  // Learner & Student Performance Endpoints
  // ==========================================
  learner: {
    getPerformance: (email: string) =>
      api.get(`/api/student/performance?email=${encodeURIComponent(email)}`, {
        headers: { 'x-user-email': email },
      }),

    getEnrollments: (email: string) =>
      api.get(`/api/student/enrollments?email=${encodeURIComponent(email)}`, {
        headers: { 'x-user-email': email },
      }),

    enroll: (courseId: string, email: string) =>
      api.post('/api/student/enroll', { courseId, email }),

    updateProgress: (payload: { courseId: string; lessonId: string; isCompleted: boolean; email: string }) =>
      api.post('/api/student/progress', payload),

    getQuizResults: (email: string) =>
      api.get(`/api/student/quizzes?email=${encodeURIComponent(email)}`, {
        headers: { 'x-user-email': email },
      }),

    submitQuizResult: (payload: any) =>
      api.post('/api/student/quizzes', payload),
  },

  // ==========================================
  // Automatic Learning Reminders (Priority 9)
  // ==========================================
  reminders: {
    getSettings: (email: string) =>
      api.get(`/api/v1/learner/reminders?email=${encodeURIComponent(email)}`),

    saveSettings: (settings: any) =>
      api.post('/api/v1/learner/reminders', settings),

    triggerTest: (email: string) =>
      api.post('/api/v1/learner/reminders/trigger-test', { email }),

    snooze: (email: string, durationMinutes: number) =>
      api.post('/api/v1/learner/reminders/snooze', { email, durationMinutes }),
  },

  // ==========================================
  // Certificates & Verification (Priority 11)
  // ==========================================
  certificates: {
    verify: (certificateId: string) =>
      api.get(`/api/v1/certificates/verify/${encodeURIComponent(certificateId.trim())}`, { skipAuth: true }),

    getStudentCertificates: (email: string) =>
      api.get(`/api/v1/certificates/student?email=${encodeURIComponent(email)}`),
  },

  // ==========================================
  // AI Learning Assistant (Priority 10)
  // ==========================================
  ai: {
    ask: (prompt: string, context?: any, signal?: AbortSignal) =>
      api.post(
        '/api/v1/ai/chat',
        { prompt, context },
        { timeoutMs: 30000, signal }
      ),
  },

  // ==========================================
  // WhatsApp Integration Helper (Priority 12)
  // ==========================================
  whatsapp: {
    number: '7022615394',
    getUrl: (customText?: string) => {
      const defaultText =
        "Hello SHEK'sLMS team, I would like to know more about your courses, industrial projects, and learning platform.";
      const text = encodeURIComponent(customText || defaultText);
      return `https://wa.me/917022615394?text=${text}`;
    },
  },

  // ==========================================
  // Razorpay Payment Gateway (Priority 13)
  // ==========================================
  payments: {
    createOrder: (courseId: string) =>
      api.post('/api/v1/payments/create-order', { courseId }),

    verify: (data: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
      courseId: string;
    }) => api.post('/api/v1/payments/verify', data),

    getStatus: (courseId: string) =>
      api.get(`/api/v1/payments/status/${encodeURIComponent(courseId)}`),
  },
};
