/**
 * ShuleAI - TypeScript Type Definitions
 * ======================================
 * Centralized type definitions for type safety and consistency
 */

// ============================================================================
// CONSTANTS AS TYPES (for erasableSyntaxOnly compatibility)
// ============================================================================

export type UserRole = 'admin' | 'teacher' | 'parent' | 'student' | 'super';

export const UserRoleConst = {
  ADMIN: 'admin' as const,
  TEACHER: 'teacher' as const,
  PARENT: 'parent' as const,
  STUDENT: 'student' as const,
  SUPER: 'super' as const,
};

export type SchoolStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export const SchoolStatusConst = {
  PENDING: 'pending' as const,
  APPROVED: 'approved' as const,
  REJECTED: 'rejected' as const,
  SUSPENDED: 'suspended' as const,
};

export type RequestStatus = 'pending' | 'approved' | 'denied';

export const RequestStatusConst = {
  PENDING: 'pending' as const,
  APPROVED: 'approved' as const,
  DENIED: 'denied' as const,
};

export type CurriculumSystem = '844' | 'cbc' | 'british' | 'american';

export const CurriculumSystemConst = {
  EIGHT_FOUR_FOUR: '844' as const,
  CBC: 'cbc' as const,
  BRITISH: 'british' as const,
  AMERICAN: 'american' as const,
};

export type PaymentPlan = 'basic' | 'premium' | 'ultimate';

export const PaymentPlanConst = {
  BASIC: 'basic' as const,
  PREMIUM: 'premium' as const,
  ULTIMATE: 'ultimate' as const,
};

// ============================================================================
// PERFORMANCE & RISK LEVELS
// ============================================================================

export type PerformanceLevel = 'excelling' | 'average' | 'struggling' | 'at-risk';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

// ============================================================================
// BASE INTERFACES
// ============================================================================

export interface BaseEntity {
  id: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface User extends BaseEntity {
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  passwordHash?: string;
}

// ============================================================================
// SCHOOL TYPES
// ============================================================================

export interface School extends BaseEntity {
  name: string;
  requestedName: string;
  code: string | null;
  address: string;
  phone: string;
  system: CurriculumSystem;
  adminEmail: string;
  status: SchoolStatus;
  customized: boolean;
  suspended: boolean;
}

export interface SchoolRegistrationData {
  name: string;
  address: string;
  phone: string;
  system: CurriculumSystem;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
}

// ============================================================================
// USER TYPE VARIANTS
// ============================================================================

export interface AdminUser extends User {
  role: 'admin';
  schoolCode: string | null;
}

export interface TeacherUser extends User {
  role: 'teacher';
  schoolCode: string;
  subjects: string[];
  qualification?: string;
  classAssigned?: string;
}

export interface TeacherRequest extends BaseEntity {
  name: string;
  email: string;
  passwordHash: string;
  schoolCode: string;
  subjects: string[];
  qualification?: string;
  status: RequestStatus;
}

export interface StudentUser extends User {
  role: 'student';
  elimuId: string;
  grade: string;
  schoolCode: string;
  teacherId: string | null;
}

export interface ParentUser extends User {
  role: 'parent';
  phone?: string;
  children: string[];
}

export interface ParentLink extends BaseEntity {
  parentId: string;
  studentElimuId: string;
}

export interface SuperAdminUser extends User {
  role: 'super';
}

// ============================================================================
// ATTENDANCE TYPES
// ============================================================================

export interface AttendanceRecord extends BaseEntity {
  studentId: string;
  studentElimuId: string;
  date: string;
  status: AttendanceStatus;
  markedBy: string; // teacherId
  subject?: string;
  notes?: string;
}

export interface DailyAttendance {
  date: string;
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
}

// ============================================================================
// MARKS / GRADES TYPES
// ============================================================================

export interface MarkRecord extends BaseEntity {
  studentId: string;
  studentElimuId: string;
  subject: string;
  examType: 'cat1' | 'cat2' | 'midterm' | 'final' | 'assignment' | 'quiz';
  score: number;
  maxScore: number;
  percentage: number;
  grade: string;
  teacherId: string;
  date: string;
  term: string;
  notes?: string;
}

export interface SubjectPerformance {
  subject: string;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  studentCount: number;
}

// ============================================================================
// STUDENT PERFORMANCE & RISK
// ============================================================================

export interface StudentPerformance extends BaseEntity {
  studentId: string;
  studentElimuId: string;
  overallAverage: number;
  grade: string;
  rank: number;
  totalStudents: number;
  performanceLevel: PerformanceLevel;
  riskLevel: RiskLevel;
  riskFactors: string[];
  subjectScores: Record<string, number>;
  attendanceRate: number;
  trend: 'improving' | 'stable' | 'declining';
  lastUpdated: string;
}

// ============================================================================
// CURRICULUM TIPS & MESSAGES
// ============================================================================

export interface CurriculumTip extends BaseEntity {
  curriculum: CurriculumSystem;
  category: 'general' | 'parenting' | 'study-tips' | 'assessment' | 'attendance';
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
}

export interface ParentNotification extends BaseEntity {
  parentId: string;
  type: 'attendance' | 'performance' | 'tip' | 'alert' | 'curriculum';
  title: string;
  message: string;
  studentElimuId?: string;
  read: boolean;
  actionRequired?: boolean;
  actionText?: string;
}

// ============================================================================
// DASHBOARD & UI TYPES
// ============================================================================

export type CurrentUser = AdminUser | TeacherUser | ParentUser | StudentUser | SuperAdminUser | null;

export interface DashboardStats {
  totalTeachers: number;
  totalStudents: number;
  totalParents: number;
  pendingRequests: number;
  attendanceRate: number;
  performanceDistribution: {
    excelling: number;
    average: number;
    struggling: number;
    atRisk: number;
  };
}

export interface ChartData {
  labels: string[];
  datasets: {
    label?: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
    borderWidth?: number;
  }[];
}

// ============================================================================
// FORM TYPES
// ============================================================================

export interface LoginCredentials {
  email?: string;
  elimuId?: string;
  password: string;
  secretKey?: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface StudentFormData {
  name: string;
  grade: string;
  parentEmail?: string;
}

export interface TeacherFormData {
  name: string;
  email: string;
  subjects: string[];
  qualification?: string;
  classAssigned?: string;
}

export interface MarkEntryData {
  studentId: string;
  subject: string;
  examType: string;
  score: number;
  maxScore: number;
  term: string;
  notes?: string;
}

export interface AttendanceEntryData {
  studentId: string;
  date: string;
  status: AttendanceStatus;
  subject?: string;
  notes?: string;
}

// ============================================================================
// CSV TYPES
// ============================================================================

export interface CSVStudentRow {
  Name: string;
  Grade: string;
  ParentEmail?: string;
}

export interface CSVMarksRow {
  StudentName: string;
  StudentElimuId: string;
  Subject: string;
  Score: string;
  MaxScore: string;
  ExamType: string;
}

export interface CSVParseResult {
  data: Record<string, string>[];
  errors: Array<{
    type: string;
    code: string;
    message: string;
    row: number;
  }>;
  meta: {
    delimiter: string;
    linebreak: string;
    aborted: boolean;
    truncated: boolean;
    cursor: number;
    fields?: string[];
  };
}

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export interface ToastNotification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
  dismissible?: boolean;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

// ============================================================================
// ROLE-SPECIFIC DASHBOARD PROPS
// ============================================================================

export interface AdminDashboardProps {
  user: AdminUser;
  school: School;
}

export interface TeacherDashboardProps {
  user: TeacherUser;
  school: School;
  students: StudentUser[];
}

export interface ParentDashboardProps {
  user: ParentUser;
  children: StudentUser[];
}

export interface StudentDashboardProps {
  user: StudentUser;
  school: School;
}

export interface SuperDashboardProps {
  schools: School[];
  stats: {
    totalSchools: number;
    totalStudents: number;
    totalTeachers: number;
    pendingSchools: number;
    approvedSchools: number;
    suspendedSchools: number;
  };
}
