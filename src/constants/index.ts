/**
 * ShuleAI - Constants
 * ===================
 * Centralized constants to eliminate magic strings and numbers
 */

import type { SelectOption } from '@/types';

// ============================================================================
// APP CONFIGURATION
// ============================================================================

export const APP_NAME = 'ShuleAI';
export const APP_TAGLINE = 'Complete School Intelligence System';
export const APP_VERSION = '2.0.0';

// ============================================================================
// STORAGE KEYS
// ============================================================================

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'shuleai_auth_token',
  USER_DATA: 'shuleai_user_data',
  THEME: 'shuleai_theme',
  LANGUAGE: 'shuleai_language',
} as const;

// ============================================================================
// ROLE CONFIGURATIONS
// ============================================================================

export const ROLE_CONFIG = {
  admin: {
    icon: 'Shield' as const,
    color: '#ef4444',
    gradient: 'from-red-500 to-red-700',
    name: 'Administrator',
    subtitle: 'Oversight Role',
    description: 'Manage teachers, classes, students, and view school analytics',
    features: [
      'Manage teachers and classes',
      'Approve teacher requests',
      'View school analytics',
      'Configure school settings',
    ],
  },
  teacher: {
    icon: 'GraduationCap' as const,
    color: '#3b82f6',
    gradient: 'from-blue-500 to-blue-700',
    name: 'Teacher',
    subtitle: 'Academic Data Management',
    description: 'Enter marks, attendance, and manage student records',
    features: [
      'Enter marks and attendance',
      'Add students manually or via CSV',
      'View class performance',
      'Generate reports',
    ],
  },
  parent: {
    icon: 'Users' as const,
    color: '#eab308',
    gradient: 'from-yellow-500 to-yellow-700',
    name: 'Parent',
    subtitle: 'Monitor & Guide',
    description: 'Track your child\'s progress and communicate with teachers',
    features: [
      "View child's progress",
      'Receive alerts and notifications',
      'Make fee payments',
      'Chat with teachers',
    ],
  },
  student: {
    icon: 'BookOpen' as const,
    color: '#10b981',
    gradient: 'from-emerald-500 to-emerald-700',
    name: 'Student',
    subtitle: 'Learning & Interaction',
    description: 'Access learning materials and track your progress',
    features: [
      'Access learning materials',
      'Chat with AI tutor',
      'Track own progress',
      'Submit assignments',
    ],
  },
  super: {
    icon: 'Crown' as const,
    color: '#8b5cf6',
    gradient: 'from-violet-500 to-violet-700',
    name: 'Super Admin',
    subtitle: 'Platform Control',
    description: 'Manage schools and platform-wide settings',
    features: [
      'Manage all schools',
      'Approve school registrations',
      'Set bank details',
      'Platform analytics',
    ],
  },
} as const;

// ============================================================================
// CURRICULUM SYSTEMS
// ============================================================================

export const CURRICULUM_OPTIONS: SelectOption[] = [
  { value: '844', label: '8-4-4 (Kenyan System)' },
  { value: 'cbc', label: 'CBC (Competency Based)' },
  { value: 'british', label: 'British Curriculum' },
  { value: 'american', label: 'American Curriculum' },
];

// ============================================================================
// PAYMENT PLANS
// ============================================================================

export const PAYMENT_PLANS = {
  basic: {
    name: 'Basic Access',
    price: 5000,
    currency: 'KES',
    features: ['View grades', 'View attendance', 'Basic reports'],
  },
  premium: {
    name: 'Premium Access',
    price: 10000,
    currency: 'KES',
    features: [
      'All Basic features',
      'AI study sessions',
      'Detailed analytics',
      'Teacher chat',
    ],
  },
  ultimate: {
    name: 'Ultimate Access',
    price: 15000,
    currency: 'KES',
    features: [
      'All Premium features',
      '1-on-1 tutoring',
      'Priority support',
      'Advanced materials',
    ],
  },
} as const;

// ============================================================================
// BANK DETAILS (Demo purposes)
// ============================================================================

export const DEFAULT_BANK_DETAILS = {
  bankName: 'Equity Bank',
  accountName: 'ShuleAI Schools',
  accountNumber: '1234567890',
  branch: 'Head Office',
} as const;

// ============================================================================
// EDUCATION TIPS
// ============================================================================

export const EDUCATION_TIPS = [
  'Regular communication with teachers improves student performance by 40%.',
  'Students who study 30 minutes daily score 20% higher on average.',
  'The 8-4-4 system emphasizes exams while CBC focuses on competencies.',
  'Attendance below 80% significantly impacts academic performance.',
  'Parental involvement increases student motivation by 50%.',
  'Setting a regular study schedule improves time management.',
  'AI-powered study sessions can improve retention by 35%.',
  'Fee payment deadlines: Term 1 - April 15, Term 2 - August 15, Term 3 - December 15.',
] as const;

// ============================================================================
// VALIDATION RULES
// ============================================================================

export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 6,
  PASSWORD_MAX_LENGTH: 128,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  PHONE_REGEX: /^\+?[\d\s-]{10,20}$/,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  ELIMU_ID_REGEX: /^ELIMU-\d{4}-\d{3,6}$/,
  SCHOOL_CODE_REGEX: /^SCH-\d{4}$/,
} as const;

// ============================================================================
// PAGINATION
// ============================================================================

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [5, 10, 25, 50, 100],
} as const;

// ============================================================================
// CHART COLORS
// ============================================================================

export const CHART_COLORS = {
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4',
  neutral: '#6b7280',
  chartPalette: [
    '#3b82f6', // blue
    '#10b981', // emerald
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#06b6d4', // cyan
    '#ec4899', // pink
    '#84cc16', // lime
  ],
} as const;

// ============================================================================
// TIMEOUTS & DELAYS
// ============================================================================

export const TIMEOUTS = {
  TOAST_DURATION: 3000,
  DEBOUNCE_DELAY: 300,
  API_TIMEOUT: 10000,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
} as const;

// ============================================================================
// FILE UPLOAD
// ============================================================================

export const FILE_UPLOAD = {
  MAX_SIZE_MB: 5,
  ALLOWED_TYPES: ['text/csv', 'application/vnd.ms-excel'],
  ALLOWED_EXTENSIONS: ['.csv'],
} as const;

// ============================================================================
// DEFAULT VALUES
// ============================================================================

export const DEFAULTS = {
  SCHOOL_NAME: 'ShuleAI',
  GRADE: 'Grade 1',
  CURRENCY: 'KES',
  ATTENDANCE_THRESHOLD: 80,
  PERFORMANCE_THRESHOLDS: {
    excelling: 75,
    average: 50,
    struggling: 0,
  },
} as const;

// ============================================================================
// ERROR MESSAGES
// ============================================================================

export const ERROR_MESSAGES = {
  GENERIC: 'Something went wrong. Please try again.',
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION: 'Please check your input and try again.',
  LOGIN_FAILED: 'Invalid credentials. Please try again.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  FILE_TOO_LARGE: `File size exceeds ${FILE_UPLOAD.MAX_SIZE_MB}MB limit.`,
  INVALID_FILE_TYPE: 'Invalid file type. Please upload a CSV file.',
  PASSWORD_MISMATCH: 'Passwords do not match.',
  EMAIL_EXISTS: 'An account with this email already exists.',
  INVALID_SCHOOL_CODE: 'Invalid, unapproved, or suspended school code.',
  STUDENT_NOT_FOUND: 'No student found with that ELIMUID.',
} as const;

// ============================================================================
// SUCCESS MESSAGES
// ============================================================================

export const SUCCESS_MESSAGES = {
  LOGIN: 'Welcome back!',
  LOGOUT: 'You have been logged out successfully.',
  SIGNUP: 'Account created successfully!',
  PROFILE_UPDATE: 'Profile updated successfully.',
  PASSWORD_CHANGE: 'Password changed successfully.',
  TEACHER_APPROVED: 'Teacher approved successfully.',
  TEACHER_DENIED: 'Teacher request denied.',
  STUDENT_ADDED: 'Student added successfully.',
  CSV_UPLOADED: 'CSV file processed successfully.',
  SCHOOL_APPROVED: 'School approved successfully.',
  SCHOOL_SUSPENDED: 'School suspended successfully.',
  SCHOOL_REACTIVATED: 'School reactivated successfully.',
  SCHOOL_DELETED: 'School deleted successfully.',
  PAYMENT_SUCCESS: 'Payment processed successfully.',
} as const;
