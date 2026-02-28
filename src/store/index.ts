/**
 * ShuleAI - Zustand Store
 * =======================
 * Centralized state management with proper TypeScript types
 * Replaces all global variables from the original code
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import type {
  TeacherRequest,
  StudentUser,
  ParentUser,
  ParentLink,
  TeacherUser,
  AdminUser,
  School,
  CurrentUser,
  ToastNotification,
  CSVStudentRow,
  AttendanceRecord,
  MarkRecord,
  StudentPerformance,
  CurriculumTip,
  ParentNotification,
  DailyAttendance,
  SubjectPerformance,
  AttendanceStatus,
  PerformanceLevel,
  RiskLevel,
} from '@/types';

import { STORAGE_KEYS, DEFAULTS } from '@/constants';

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const generateId = (prefix: string): string => `${prefix}${Date.now()}`;

const generateSchoolCode = (): string => `SCH-${Math.floor(1000 + Math.random() * 9000)}`;

const generateElimuId = (): string => `ELIMU-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

const hashPassword = (password: string): string => btoa(password);

const verifyPassword = (password: string, hash: string): boolean => btoa(password) === hash;

// Calculate grade from percentage
const calculateGrade = (percentage: number): string => {
  if (percentage >= 80) return 'A';
  if (percentage >= 75) return 'A-';
  if (percentage >= 70) return 'B+';
  if (percentage >= 65) return 'B';
  if (percentage >= 60) return 'B-';
  if (percentage >= 55) return 'C+';
  if (percentage >= 50) return 'C';
  if (percentage >= 45) return 'C-';
  if (percentage >= 40) return 'D+';
  if (percentage >= 35) return 'D';
  return 'E';
};

// Determine performance level
const getPerformanceLevel = (average: number): PerformanceLevel => {
  if (average >= 75) return 'excelling';
  if (average >= 60) return 'average';
  if (average >= 45) return 'struggling';
  return 'at-risk';
};

// Determine risk level
const getRiskLevel = (attendanceRate: number, averageScore: number): RiskLevel => {
  const score = (attendanceRate * 0.3) + (averageScore * 0.7);
  if (score >= 70) return 'low';
  if (score >= 55) return 'medium';
  if (score >= 40) return 'high';
  return 'critical';
};

// ============================================================================
// STORE STATE INTERFACE
// ============================================================================

interface AppState {
  // Authentication
  currentUser: CurrentUser;
  isAuthenticated: boolean;
  
  // Data Entities
  schools: School[];
  teacherRequests: TeacherRequest[];
  students: StudentUser[];
  parents: ParentUser[];
  parentLinks: ParentLink[];
  teachers: TeacherUser[];
  admins: AdminUser[];
  
  // Attendance & Marks
  attendanceRecords: AttendanceRecord[];
  markRecords: MarkRecord[];
  studentPerformances: StudentPerformance[];
  
  // Tips & Notifications
  curriculumTips: CurriculumTip[];
  parentNotifications: ParentNotification[];
  
  // UI State
  toasts: ToastNotification[];
  isLoading: boolean;
  currentTheme: 'light' | 'dark';
  
  // Dashboard State
  selectedSchoolId: string | null;
  selectedStudentId: string | null;
}

// ============================================================================
// STORE ACTIONS INTERFACE
// ============================================================================

interface AppActions {
  // Authentication Actions
  login: (credentials: { email?: string; elimuId?: string; password: string; role: string }) => boolean;
  logout: () => void;
  
  // School Actions
  registerSchool: (data: {
    name: string;
    address: string;
    phone: string;
    system: string;
    adminName: string;
    adminEmail: string;
    adminPassword: string;
  }) => School;
  approveSchool: (schoolId: string) => void;
  rejectSchool: (schoolId: string) => void;
  suspendSchool: (schoolId: string) => void;
  reactivateSchool: (schoolId: string) => void;
  deleteSchool: (schoolId: string) => void;
  upgradeSchool: (schoolId: string, newName: string) => void;
  updateSchoolCurriculum: (schoolId: string, system: string) => void;
  getSchoolByCode: (code: string) => School | undefined;
  getSchoolById: (id: string) => School | undefined;
  
  // Teacher Actions
  requestTeacherAccount: (data: {
    name: string;
    email: string;
    password: string;
    schoolCode: string;
    subjects: string[];
    qualification?: string;
  }) => void;
  approveTeacherRequest: (requestId: string) => void;
  denyTeacherRequest: (requestId: string) => void;
  addTeacherManually: (data: {
    name: string;
    email: string;
    schoolCode: string;
    subjects: string[];
    qualification?: string;
    classAssigned?: string;
  }) => void;
  removeTeacher: (teacherId: string) => void;
  getTeachersBySchool: (schoolCode: string) => TeacherUser[];
  
  // Student Actions
  addStudent: (data: {
    name: string;
    grade: string;
    schoolCode: string;
    teacherId: string | null;
    parentEmail?: string;
  }) => StudentUser;
  addStudentsFromCSV: (rows: CSVStudentRow[], schoolCode: string, teacherId: string) => StudentUser[];
  getStudentsBySchool: (schoolCode: string) => StudentUser[];
  getStudentsByTeacher: (teacherId: string) => StudentUser[];
  getStudentByElimuId: (elimuId: string) => StudentUser | undefined;
  
  // Parent Actions
  registerParent: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    childElimuId: string;
  }) => void;
  getParentChildren: (parentId: string) => StudentUser[];
  linkParentToStudent: (parentId: string, studentElimuId: string) => void;
  
  // Student User Actions
  registerStudent: (data: {
    name: string;
    elimuId?: string;
    grade: string;
    password: string;
  }) => StudentUser | null;
  
  // Attendance Actions
  markAttendance: (data: {
    studentId: string;
    studentElimuId: string;
    date: string;
    status: AttendanceStatus;
    markedBy: string;
    subject?: string;
    notes?: string;
  }) => void;
  bulkMarkAttendance: (records: Omit<AttendanceRecord, 'id' | 'createdAt' | 'updatedAt'>[]) => void;
  getStudentAttendance: (studentId: string, startDate?: string, endDate?: string) => AttendanceRecord[];
  getClassAttendance: (teacherId: string, date: string) => DailyAttendance;
  getAttendanceStats: (studentId: string) => { present: number; absent: number; late: number; excused: number; rate: number };
  
  // Marks Actions
  enterMark: (data: {
    studentId: string;
    studentElimuId: string;
    subject: string;
    examType: string;
    score: number;
    maxScore: number;
    teacherId: string;
    term: string;
    notes?: string;
  }) => void;
  bulkEnterMarks: (marks: Omit<MarkRecord, 'id' | 'percentage' | 'grade' | 'createdAt' | 'updatedAt'>[]) => void;
  getStudentMarks: (studentId: string, subject?: string) => MarkRecord[];
  getClassSubjectPerformance: (teacherId: string, subject: string) => SubjectPerformance;
  
  // Performance & Analytics
  calculateStudentPerformance: (studentId: string) => StudentPerformance | null;
  getStudentPerformance: (studentId: string) => StudentPerformance | undefined;
  getClassPerformance: (teacherId: string) => { excelling: number; average: number; struggling: number; atRisk: number };
  getRiskStudents: (teacherId: string) => StudentPerformance[];
  
  // Tips & Notifications
  getCurriculumTips: (curriculum: string, category?: string) => CurriculumTip[];
  addParentNotification: (notification: Omit<ParentNotification, 'id' | 'createdAt' | 'updatedAt' | 'read'>) => void;
  markNotificationRead: (notificationId: string) => void;
  getParentNotifications: (parentId: string) => ParentNotification[];
  getUnreadNotificationsCount: (parentId: string) => number;
  
  // Super Admin Actions
  getSuperStats: () => {
    totalSchools: number;
    totalStudents: number;
    totalTeachers: number;
    pendingSchools: number;
    approvedSchools: number;
    suspendedSchools: number;
  };
  
  // UI Actions
  addToast: (message: string, type: ToastNotification['type']) => void;
  removeToast: (id: string) => void;
  setLoading: (loading: boolean) => void;
  
  // Stats
  getAdminStats: (schoolCode: string) => {
    teacherCount: number;
    studentCount: number;
    pendingCount: number;
  };
  getTeacherStats: (teacherId: string) => {
    studentCount: number;
    attendanceRate: number;
  };
}

// ============================================================================
// STORE CREATION
// ============================================================================

export const useAppStore = create<AppState & AppActions>()(
  immer(
    persist(
      (set, get) => ({
        // ============================================================================
        // INITIAL STATE
        // ============================================================================
        
        currentUser: null,
        isAuthenticated: false,
        
        schools: [],
        teacherRequests: [],
        students: [],
        parents: [],
        parentLinks: [],
        teachers: [],
        admins: [],
        
        attendanceRecords: [],
        markRecords: [],
        studentPerformances: [],
        
        curriculumTips: [],
        parentNotifications: [],
        
        toasts: [],
        isLoading: false,
        currentTheme: 'light',
        
        selectedSchoolId: null,
        selectedStudentId: null,
        
        // ============================================================================
        // AUTHENTICATION ACTIONS
        // ============================================================================
        
        login: (credentials) => {
          const { email, elimuId, password, role } = credentials;
          
          if (role === 'super') {
            if (password === 'super123') {
              const superUser = {
                id: 'SUPER001',
                name: 'Super Admin',
                email: 'super@shuleai.com',
                role: 'super' as const,
                isActive: true,
              };
              set((state) => {
                state.currentUser = superUser;
                state.isAuthenticated = true;
              });
              return true;
            }
            return false;
          }
          
          if (role === 'admin' && email) {
            const admin = get().admins.find(
              (a) => a.email === email && verifyPassword(password, a.passwordHash || '') && a.isActive
            );
            if (admin) {
              const school = get().schools.find((s) => s.code === admin.schoolCode);
              if (school && !school.suspended) {
                set((state) => {
                  state.currentUser = admin;
                  state.isAuthenticated = true;
                });
                return true;
              }
            }
            return false;
          }
          
          if (role === 'teacher' && email) {
            const teacher = get().teachers.find(
              (t) => t.email === email && verifyPassword(password, t.passwordHash || '')
            );
            if (teacher) {
              const school = get().schools.find((s) => s.code === teacher.schoolCode);
              if (school && !school.suspended) {
                set((state) => {
                  state.currentUser = teacher;
                  state.isAuthenticated = true;
                });
                return true;
              }
            }
            return false;
          }
          
          if (role === 'parent' && email) {
            const parent = get().parents.find(
              (p) => p.email === email && verifyPassword(password, p.passwordHash || '')
            );
            if (parent) {
              set((state) => {
                state.currentUser = parent;
                state.isAuthenticated = true;
              });
              return true;
            }
            return false;
          }
          
          if (role === 'student' && elimuId) {
            const student = get().students.find(
              (s) => s.elimuId === elimuId && verifyPassword(password, s.passwordHash || '')
            );
            if (student) {
              const school = get().schools.find((s) => s.code === student.schoolCode);
              if (school && !school.suspended) {
                set((state) => {
                  state.currentUser = student;
                  state.isAuthenticated = true;
                });
                return true;
              }
            }
            return false;
          }
          
          return false;
        },
        
        logout: () => {
          set((state) => {
            state.currentUser = null;
            state.isAuthenticated = false;
            state.selectedSchoolId = null;
            state.selectedStudentId = null;
          });
        },
        
        // ============================================================================
        // SCHOOL ACTIONS
        // ============================================================================
        
        registerSchool: (data) => {
          const schoolId = generateId('SCH');
          const newSchool: School = {
            id: schoolId,
            name: DEFAULTS.SCHOOL_NAME,
            requestedName: data.name,
            code: null,
            address: data.address,
            phone: data.phone,
            system: data.system as '844' | 'cbc' | 'british' | 'american',
            adminEmail: data.adminEmail,
            status: 'pending',
            customized: false,
            suspended: false,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          const adminId = generateId('ADMIN');
          const newAdmin: AdminUser = {
            id: adminId,
            name: data.adminName,
            email: data.adminEmail,
            passwordHash: hashPassword(data.adminPassword),
            role: 'admin',
            isActive: false,
            schoolCode: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            state.schools.push(newSchool);
            state.admins.push(newAdmin);
          });
          
          return newSchool;
        },
        
        approveSchool: (schoolId) => {
          const code = generateSchoolCode();
          set((state) => {
            const school = state.schools.find((s) => s.id === schoolId);
            if (school) {
              school.status = 'approved';
              school.code = code;
              school.suspended = false;
              school.updatedAt = new Date();
              
              const admin = state.admins.find((a) => a.email === school.adminEmail);
              if (admin) {
                admin.isActive = true;
                admin.schoolCode = code;
                admin.updatedAt = new Date();
              }
            }
          });
        },
        
        rejectSchool: (schoolId) => {
          set((state) => {
            const schoolIndex = state.schools.findIndex((s) => s.id === schoolId);
            if (schoolIndex !== -1) {
              const school = state.schools[schoolIndex];
              state.admins = state.admins.filter((a) => a.email !== school.adminEmail);
              state.schools.splice(schoolIndex, 1);
            }
          });
        },
        
        suspendSchool: (schoolId) => {
          set((state) => {
            const school = state.schools.find((s) => s.id === schoolId);
            if (school) {
              school.suspended = true;
              school.updatedAt = new Date();
            }
          });
        },
        
        reactivateSchool: (schoolId) => {
          set((state) => {
            const school = state.schools.find((s) => s.id === schoolId);
            if (school) {
              school.suspended = false;
              school.updatedAt = new Date();
            }
          });
        },
        
        deleteSchool: (schoolId) => {
          set((state) => {
            const school = state.schools.find((s) => s.id === schoolId);
            if (school) {
              state.admins = state.admins.filter((a) => a.schoolCode !== school.code);
              state.teachers = state.teachers.filter((t) => t.schoolCode !== school.code);
              state.students = state.students.filter((s) => s.schoolCode !== school.code);
              state.teacherRequests = state.teacherRequests.filter(
                (r) => r.schoolCode !== school.code
              );
              state.schools = state.schools.filter((s) => s.id !== schoolId);
            }
          });
        },
        
        upgradeSchool: (schoolId, newName) => {
          set((state) => {
            const school = state.schools.find((s) => s.id === schoolId);
            if (school) {
              school.name = newName;
              school.customized = true;
              school.updatedAt = new Date();
            }
          });
        },
        
        updateSchoolCurriculum: (schoolId, system) => {
          set((state) => {
            const school = state.schools.find((s) => s.id === schoolId);
            if (school) {
              school.system = system as '844' | 'cbc' | 'british' | 'american';
              school.updatedAt = new Date();
            }
          });
        },
        
        getSchoolByCode: (code) => {
          return get().schools.find((s) => s.code === code);
        },
        
        getSchoolById: (id) => {
          return get().schools.find((s) => s.id === id);
        },
        
        // ============================================================================
        // TEACHER ACTIONS
        // ============================================================================
        
        requestTeacherAccount: (data) => {
          const request: TeacherRequest = {
            id: generateId('TREQ'),
            name: data.name,
            email: data.email,
            passwordHash: hashPassword(data.password),
            schoolCode: data.schoolCode,
            subjects: data.subjects,
            qualification: data.qualification,
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            state.teacherRequests.push(request);
          });
        },
        
        approveTeacherRequest: (requestId) => {
          set((state) => {
            const request = state.teacherRequests.find((r) => r.id === requestId);
            if (request) {
              request.status = 'approved';
              request.updatedAt = new Date();
              
              const teacher: TeacherUser = {
                id: generateId('TCH'),
                name: request.name,
                email: request.email,
                passwordHash: request.passwordHash,
                role: 'teacher',
                isActive: true,
                schoolCode: request.schoolCode,
                subjects: request.subjects,
                qualification: request.qualification,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              
              state.teachers.push(teacher);
            }
          });
        },
        
        denyTeacherRequest: (requestId) => {
          set((state) => {
            state.teacherRequests = state.teacherRequests.filter((r) => r.id !== requestId);
          });
        },
        
        addTeacherManually: (data) => {
          const teacher: TeacherUser = {
            id: generateId('TCH'),
            name: data.name,
            email: data.email,
            passwordHash: hashPassword('default123'),
            role: 'teacher',
            isActive: true,
            schoolCode: data.schoolCode,
            subjects: data.subjects,
            qualification: data.qualification,
            classAssigned: data.classAssigned,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            state.teachers.push(teacher);
          });
        },
        
        removeTeacher: (teacherId) => {
          set((state) => {
            state.teachers = state.teachers.filter((t) => t.id !== teacherId);
            state.students = state.students.map((s) =>
              s.teacherId === teacherId ? { ...s, teacherId: null } : s
            );
          });
        },
        
        getTeachersBySchool: (schoolCode) => {
          return get().teachers.filter((t) => t.schoolCode === schoolCode);
        },
        
        // ============================================================================
        // STUDENT ACTIONS
        // ============================================================================
        
        addStudent: (data) => {
          const elimuId = generateElimuId();
          const student: StudentUser = {
            id: generateId('STU'),
            name: data.name,
            email: '',
            elimuId,
            grade: data.grade,
            schoolCode: data.schoolCode,
            teacherId: data.teacherId,
            passwordHash: hashPassword('default123'),
            role: 'student',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            state.students.push(student);
          });
          
          return student;
        },
        
        addStudentsFromCSV: (rows, schoolCode, teacherId) => {
          const addedStudents: StudentUser[] = [];
          
          rows.forEach((row, index) => {
            if (row.Name && row.Grade) {
              const elimuId = generateElimuId();
              const student: StudentUser = {
                id: generateId(`STU${index}`),
                name: row.Name,
                email: '',
                elimuId,
                grade: row.Grade,
                schoolCode,
                teacherId,
                passwordHash: hashPassword('default123'),
                role: 'student',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
              };
              addedStudents.push(student);
            }
          });
          
          set((state) => {
            state.students.push(...addedStudents);
          });
          
          return addedStudents;
        },
        
        getStudentsBySchool: (schoolCode) => {
          return get().students.filter((s) => s.schoolCode === schoolCode);
        },
        
        getStudentsByTeacher: (teacherId) => {
          return get().students.filter((s) => s.teacherId === teacherId);
        },
        
        getStudentByElimuId: (elimuId) => {
          return get().students.find((s) => s.elimuId === elimuId);
        },
        
        // ============================================================================
        // PARENT ACTIONS
        // ============================================================================
        
        registerParent: (data) => {
          const parentId = generateId('PAR');
          const parent: ParentUser = {
            id: parentId,
            name: data.name,
            email: data.email,
            passwordHash: hashPassword(data.password),
            phone: data.phone,
            role: 'parent',
            isActive: true,
            children: [data.childElimuId],
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          const link: ParentLink = {
            id: generateId('LINK'),
            parentId,
            studentElimuId: data.childElimuId,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            state.parents.push(parent);
            state.parentLinks.push(link);
          });
        },
        
        getParentChildren: (parentId) => {
          const links = get().parentLinks.filter((l) => l.parentId === parentId);
          const elimuIds = links.map((l) => l.studentElimuId);
          return get().students.filter((s) => elimuIds.includes(s.elimuId));
        },
        
        linkParentToStudent: (parentId, studentElimuId) => {
          set((state) => {
            const parent = state.parents.find((p) => p.id === parentId);
            if (parent && !parent.children.includes(studentElimuId)) {
              parent.children.push(studentElimuId);
            }
            
            const existingLink = state.parentLinks.find(
              (l) => l.parentId === parentId && l.studentElimuId === studentElimuId
            );
            if (!existingLink) {
              state.parentLinks.push({
                id: generateId('LINK'),
                parentId,
                studentElimuId,
                createdAt: new Date(),
                updatedAt: new Date(),
              });
            }
          });
        },
        
        // ============================================================================
        // STUDENT USER ACTIONS
        // ============================================================================
        
        registerStudent: (data) => {
          let elimuId = data.elimuId;
          
          if (elimuId) {
            const existing = get().students.find((s) => s.elimuId === elimuId);
            if (!existing) return null;
            
            set((state) => {
              const student = state.students.find((s) => s.elimuId === elimuId);
              if (student) {
                student.name = data.name;
                student.grade = data.grade;
                student.passwordHash = hashPassword(data.password);
                student.updatedAt = new Date();
              }
            });
            
            return get().students.find((s) => s.elimuId === elimuId) || null;
          } else {
            elimuId = generateElimuId();
            const student: StudentUser = {
              id: generateId('STU'),
              name: data.name,
              email: '',
              elimuId,
              grade: data.grade,
              schoolCode: '?',
              teacherId: null,
              passwordHash: hashPassword(data.password),
              role: 'student',
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date(),
            };
            
            set((state) => {
              state.students.push(student);
            });
            
            return student;
          }
        },
        
        // ============================================================================
        // ATTENDANCE ACTIONS
        // ============================================================================
        
        markAttendance: (data) => {
          const record: AttendanceRecord = {
            id: generateId('ATT'),
            studentId: data.studentId,
            studentElimuId: data.studentElimuId,
            date: data.date,
            status: data.status,
            markedBy: data.markedBy,
            subject: data.subject,
            notes: data.notes,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            // Remove existing record for same student/date/subject
            state.attendanceRecords = state.attendanceRecords.filter(
              (r) => !(r.studentId === data.studentId && r.date === data.date && r.subject === data.subject)
            );
            state.attendanceRecords.push(record);
          });
          
          // Update performance after marking attendance
          get().calculateStudentPerformance(data.studentId);
        },
        
        bulkMarkAttendance: (records) => {
          const newRecords: AttendanceRecord[] = records.map((r) => ({
            ...r,
            id: generateId('ATT'),
            createdAt: new Date(),
            updatedAt: new Date(),
          }));
          
          set((state) => {
            state.attendanceRecords.push(...newRecords);
          });
          
          // Update performance for all affected students
          newRecords.forEach((r) => {
            get().calculateStudentPerformance(r.studentId);
          });
        },
        
        getStudentAttendance: (studentId, startDate, endDate) => {
          let records = get().attendanceRecords.filter((r) => r.studentId === studentId);
          if (startDate) {
            records = records.filter((r) => r.date >= startDate);
          }
          if (endDate) {
            records = records.filter((r) => r.date <= endDate);
          }
          return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        },
        
        getClassAttendance: (teacherId, date) => {
          const students = get().getStudentsByTeacher(teacherId);
          const records = get().attendanceRecords.filter(
            (r) => students.some((s) => s.id === r.studentId) && r.date === date
          );
          
          return {
            date,
            present: records.filter((r) => r.status === 'present').length,
            absent: records.filter((r) => r.status === 'absent').length,
            late: records.filter((r) => r.status === 'late').length,
            excused: records.filter((r) => r.status === 'excused').length,
            total: students.length,
          };
        },
        
        getAttendanceStats: (studentId) => {
          const records = get().attendanceRecords.filter((r) => r.studentId === studentId);
          const total = records.length || 1;
          const present = records.filter((r) => r.status === 'present').length;
          const absent = records.filter((r) => r.status === 'absent').length;
          const late = records.filter((r) => r.status === 'late').length;
          const excused = records.filter((r) => r.status === 'excused').length;
          
          return {
            present,
            absent,
            late,
            excused,
            rate: Math.round((present / total) * 100),
          };
        },
        
        // ============================================================================
        // MARKS ACTIONS
        // ============================================================================
        
        enterMark: (data) => {
          const percentage = Math.round((data.score / data.maxScore) * 100);
          const grade = calculateGrade(percentage);
          
          const mark: MarkRecord = {
            id: generateId('MRK'),
            studentId: data.studentId,
            studentElimuId: data.studentElimuId,
            subject: data.subject,
            examType: data.examType as 'cat1' | 'cat2' | 'midterm' | 'final' | 'assignment' | 'quiz',
            score: data.score,
            maxScore: data.maxScore,
            percentage,
            grade,
            teacherId: data.teacherId,
            date: new Date().toISOString().split('T')[0],
            term: data.term,
            notes: data.notes,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            state.markRecords.push(mark);
          });
          
          // Update performance after entering mark
          get().calculateStudentPerformance(data.studentId);
        },
        
        bulkEnterMarks: (marks) => {
          const newMarks: MarkRecord[] = marks.map((m) => {
            const percentage = Math.round((m.score / m.maxScore) * 100);
            return {
              ...m,
              id: generateId('MRK'),
              percentage,
              grade: calculateGrade(percentage),
              date: new Date().toISOString().split('T')[0],
              createdAt: new Date(),
              updatedAt: new Date(),
            };
          });
          
          set((state) => {
            state.markRecords.push(...newMarks);
          });
          
          // Update performance for all affected students
          newMarks.forEach((m) => {
            get().calculateStudentPerformance(m.studentId);
          });
        },
        
        getStudentMarks: (studentId, subject) => {
          let marks = get().markRecords.filter((m) => m.studentId === studentId);
          if (subject) {
            marks = marks.filter((m) => m.subject === subject);
          }
          return marks.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        },
        
        getClassSubjectPerformance: (teacherId, subject) => {
          const students = get().getStudentsByTeacher(teacherId);
          const marks = get().markRecords.filter(
            (m) => students.some((s) => s.id === m.studentId) && m.subject === subject
          );
          
          const scores = marks.map((m) => m.percentage);
          
          return {
            subject,
            averageScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
            highestScore: scores.length ? Math.max(...scores) : 0,
            lowestScore: scores.length ? Math.min(...scores) : 0,
            studentCount: students.length,
          };
        },
        
        // ============================================================================
        // PERFORMANCE & ANALYTICS
        // ============================================================================
        
        calculateStudentPerformance: (studentId) => {
          const student = get().students.find((s) => s.id === studentId);
          if (!student) return null;
          
          const marks = get().getStudentMarks(studentId);
          const attendanceStats = get().getAttendanceStats(studentId);
          
          // Calculate subject averages
          const subjectScores: Record<string, number[]> = {};
          marks.forEach((m) => {
            if (!subjectScores[m.subject]) subjectScores[m.subject] = [];
            subjectScores[m.subject].push(m.percentage);
          });
          
          const subjectAverages: Record<string, number> = {};
          Object.entries(subjectScores).forEach(([subject, scores]) => {
            subjectAverages[subject] = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
          });
          
          // Calculate overall average
          const allScores = Object.values(subjectAverages);
          const overallAverage = allScores.length
            ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
            : 0;
          
          // Determine performance level and risk
          const performanceLevel = getPerformanceLevel(overallAverage);
          const riskLevel = getRiskLevel(attendanceStats.rate, overallAverage);
          
          // Determine risk factors
          const riskFactors: string[] = [];
          if (attendanceStats.rate < 80) riskFactors.push('Low attendance');
          if (overallAverage < 50) riskFactors.push('Poor academic performance');
          if (attendanceStats.rate < 60 && overallAverage < 50) riskFactors.push('At risk of dropping out');
          
          // Calculate trend
          const recentMarks = marks.slice(0, 5);
          const olderMarks = marks.slice(5, 10);
          const recentAvg = recentMarks.length
            ? recentMarks.reduce((a, m) => a + m.percentage, 0) / recentMarks.length
            : 0;
          const olderAvg = olderMarks.length
            ? olderMarks.reduce((a, m) => a + m.percentage, 0) / olderMarks.length
            : recentAvg;
          
          let trend: 'improving' | 'stable' | 'declining' = 'stable';
          if (recentAvg > olderAvg + 5) trend = 'improving';
          else if (recentAvg < olderAvg - 5) trend = 'declining';
          
          const performance: StudentPerformance = {
            id: generateId('PERF'),
            studentId,
            studentElimuId: student.elimuId,
            overallAverage,
            grade: calculateGrade(overallAverage),
            rank: 0, // Will be calculated
            totalStudents: get().getStudentsByTeacher(student.teacherId || '').length,
            performanceLevel,
            riskLevel,
            riskFactors,
            subjectScores: subjectAverages,
            attendanceRate: attendanceStats.rate,
            trend,
            lastUpdated: new Date().toISOString(),
          };
          
          set((state) => {
            const existingIndex = state.studentPerformances.findIndex((p) => p.studentId === studentId);
            if (existingIndex >= 0) {
              state.studentPerformances[existingIndex] = performance;
            } else {
              state.studentPerformances.push(performance);
            }
          });
          
          return performance;
        },
        
        getStudentPerformance: (studentId) => {
          return get().studentPerformances.find((p) => p.studentId === studentId);
        },
        
        getClassPerformance: (teacherId) => {
          const students = get().getStudentsByTeacher(teacherId);
          const performances = students.map((s) => get().getStudentPerformance(s.id)).filter(Boolean);
          
          return {
            excelling: performances.filter((p) => p?.performanceLevel === 'excelling').length,
            average: performances.filter((p) => p?.performanceLevel === 'average').length,
            struggling: performances.filter((p) => p?.performanceLevel === 'struggling').length,
            atRisk: performances.filter((p) => p?.performanceLevel === 'at-risk').length,
          };
        },
        
        getRiskStudents: (teacherId) => {
          const students = get().getStudentsByTeacher(teacherId);
          return students
            .map((s) => get().getStudentPerformance(s.id))
            .filter((p): p is StudentPerformance => p !== undefined && (p.riskLevel === 'high' || p.riskLevel === 'critical'));
        },
        
        // ============================================================================
        // TIPS & NOTIFICATIONS
        // ============================================================================
        
        getCurriculumTips: (curriculum, category) => {
          let tips = get().curriculumTips.filter((t) => t.curriculum === curriculum);
          if (category) {
            tips = tips.filter((t) => t.category === category);
          }
          return tips;
        },
        
        addParentNotification: (notification) => {
          const notif: ParentNotification = {
            ...notification,
            id: generateId('NOTIF'),
            read: false,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          set((state) => {
            state.parentNotifications.push(notif);
          });
        },
        
        markNotificationRead: (notificationId) => {
          set((state) => {
            const notif = state.parentNotifications.find((n) => n.id === notificationId);
            if (notif) {
              notif.read = true;
              notif.updatedAt = new Date();
            }
          });
        },
        
        getParentNotifications: (parentId) => {
          return get().parentNotifications
            .filter((n) => n.parentId === parentId)
            .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
        },
        
        getUnreadNotificationsCount: (parentId) => {
          return get().parentNotifications.filter((n) => n.parentId === parentId && !n.read).length;
        },
        
        // ============================================================================
        // SUPER ADMIN STATS
        // ============================================================================
        
        getSuperStats: () => {
          const schools = get().schools;
          return {
            totalSchools: schools.length,
            totalStudents: get().students.length,
            totalTeachers: get().teachers.length,
            pendingSchools: schools.filter((s) => s.status === 'pending').length,
            approvedSchools: schools.filter((s) => s.status === 'approved' && !s.suspended).length,
            suspendedSchools: schools.filter((s) => s.suspended).length,
          };
        },
        
        // ============================================================================
        // UI ACTIONS
        // ============================================================================
        
        addToast: (message, type) => {
          const id = generateId('toast');
          set((state) => {
            state.toasts.push({
              id,
              message,
              type,
              duration: 3000,
              dismissible: true,
            });
          });
          
          setTimeout(() => {
            get().removeToast(id);
          }, 3000);
        },
        
        removeToast: (id) => {
          set((state) => {
            state.toasts = state.toasts.filter((t) => t.id !== id);
          });
        },
        
        setLoading: (loading) => {
          set((state) => {
            state.isLoading = loading;
          });
        },
        
        // ============================================================================
        // STATS
        // ============================================================================
        
        getAdminStats: (schoolCode) => {
          const teachers = get().teachers.filter((t) => t.schoolCode === schoolCode);
          const students = get().students.filter((s) => s.schoolCode === schoolCode);
          const pendingRequests = get().teacherRequests.filter(
            (r) => r.schoolCode === schoolCode && r.status === 'pending'
          );
          
          return {
            teacherCount: teachers.length,
            studentCount: students.length,
            pendingCount: pendingRequests.length,
          };
        },
        
        getTeacherStats: (teacherId) => {
          const students = get().students.filter((s) => s.teacherId === teacherId);
          
          return {
            studentCount: students.length,
            attendanceRate: 92,
          };
        },
      }),
      {
        name: STORAGE_KEYS.USER_DATA,
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({
          schools: state.schools,
          teacherRequests: state.teacherRequests,
          students: state.students,
          parents: state.parents,
          parentLinks: state.parentLinks,
          teachers: state.teachers,
          admins: state.admins,
          attendanceRecords: state.attendanceRecords,
          markRecords: state.markRecords,
          studentPerformances: state.studentPerformances,
          curriculumTips: state.curriculumTips,
          parentNotifications: state.parentNotifications,
        }),
      }
    )
  )
);

// ============================================================================
// INITIALIZE DEFAULT DATA
// ============================================================================

export const initializeDefaultData = () => {
  const store = useAppStore.getState();
  
  if (store.schools.length > 0) return;
  
  // Create default school
  const defaultSchool: School = {
    id: 'SCH001',
    name: 'ShuleAI',
    requestedName: 'Demo School',
    code: 'SCH-1234',
    address: '123 Education St, Nairobi',
    phone: '+254700000000',
    system: '844',
    adminEmail: 'admin@demo.com',
    status: 'approved',
    customized: false,
    suspended: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const defaultAdmin: AdminUser = {
    id: 'ADMIN001',
    name: 'Admin User',
    email: 'admin@demo.com',
    passwordHash: hashPassword('password'),
    role: 'admin',
    isActive: true,
    schoolCode: 'SCH-1234',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const defaultTeacher: TeacherUser = {
    id: 'TCH001',
    name: 'Teacher Jane',
    email: 'teacher@demo.com',
    passwordHash: hashPassword('password'),
    role: 'teacher',
    isActive: true,
    schoolCode: 'SCH-1234',
    subjects: ['Mathematics', 'Physics', 'English'],
    qualification: 'B.Ed',
    classAssigned: 'Grade 8',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const defaultStudent: StudentUser = {
    id: 'STU001',
    name: 'John Student',
    email: '',
    elimuId: 'ELIMU-2025-001',
    grade: 'Grade 8',
    schoolCode: 'SCH-1234',
    teacherId: 'TCH001',
    passwordHash: hashPassword('password'),
    role: 'student',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const defaultStudent2: StudentUser = {
    id: 'STU002',
    name: 'Mary Wanjiku',
    email: '',
    elimuId: 'ELIMU-2025-002',
    grade: 'Grade 8',
    schoolCode: 'SCH-1234',
    teacherId: 'TCH001',
    passwordHash: hashPassword('password'),
    role: 'student',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const defaultStudent3: StudentUser = {
    id: 'STU003',
    name: 'Peter Kamau',
    email: '',
    elimuId: 'ELIMU-2025-003',
    grade: 'Grade 8',
    schoolCode: 'SCH-1234',
    teacherId: 'TCH001',
    passwordHash: hashPassword('password'),
    role: 'student',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const defaultParent: ParentUser = {
    id: 'PAR001',
    name: 'Parent Mary',
    email: 'parent@demo.com',
    passwordHash: hashPassword('password'),
    phone: '+254711111111',
    role: 'parent',
    isActive: true,
    children: ['ELIMU-2025-001'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const defaultLink: ParentLink = {
    id: 'LINK001',
    parentId: 'PAR001',
    studentElimuId: 'ELIMU-2025-001',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  // Default curriculum tips
  const defaultTips: CurriculumTip[] = [
    {
      id: 'TIP001',
      curriculum: '844',
      category: 'general',
      title: 'Understanding the 8-4-4 System',
      content: 'The 8-4-4 system emphasizes examinations. Students spend 8 years in primary, 4 in secondary, and 4 in university. Focus on KCPE and KCSE performance.',
      priority: 'high',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'TIP002',
      curriculum: 'cbc',
      category: 'general',
      title: 'Competency-Based Curriculum (CBC)',
      content: 'CBC focuses on skills and competencies rather than just exams. Students are assessed continuously through projects, portfolios, and practical work.',
      priority: 'high',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'TIP003',
      curriculum: '844',
      category: 'parenting',
      title: 'Helping Your Child Prepare for KCPE',
      content: 'Create a study schedule, ensure adequate sleep, provide nutritious meals, and practice past papers together. Encourage rather than pressure.',
      priority: 'medium',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'TIP004',
      curriculum: 'cbc',
      category: 'parenting',
      title: 'Supporting CBC Learning at Home',
      content: 'Engage in practical activities, encourage creativity, help with projects, and focus on understanding concepts rather than memorization.',
      priority: 'medium',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'TIP005',
      curriculum: '844',
      category: 'attendance',
      title: 'Attendance Matters',
      content: 'Students with 95%+ attendance score 20% higher on average. Ensure your child attends school daily and arrives on time.',
      priority: 'high',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  
  useAppStore.setState((state) => {
    state.schools.push(defaultSchool);
    state.admins.push(defaultAdmin);
    state.teachers.push(defaultTeacher);
    state.students.push(defaultStudent, defaultStudent2, defaultStudent3);
    state.parents.push(defaultParent);
    state.parentLinks.push(defaultLink);
    state.curriculumTips.push(...defaultTips);
  });
  
  // Add some sample marks and attendance for demo
  const sampleMarks = [
    { studentId: 'STU001', studentElimuId: 'ELIMU-2025-001', subject: 'Mathematics', examType: 'cat1' as const, score: 75, maxScore: 100, teacherId: 'TCH001', term: 'Term 1 2025' },
    { studentId: 'STU001', studentElimuId: 'ELIMU-2025-001', subject: 'Physics', examType: 'cat1' as const, score: 82, maxScore: 100, teacherId: 'TCH001', term: 'Term 1 2025' },
    { studentId: 'STU001', studentElimuId: 'ELIMU-2025-001', subject: 'English', examType: 'cat1' as const, score: 68, maxScore: 100, teacherId: 'TCH001', term: 'Term 1 2025' },
    { studentId: 'STU002', studentElimuId: 'ELIMU-2025-002', subject: 'Mathematics', examType: 'cat1' as const, score: 45, maxScore: 100, teacherId: 'TCH001', term: 'Term 1 2025' },
    { studentId: 'STU002', studentElimuId: 'ELIMU-2025-002', subject: 'Physics', examType: 'cat1' as const, score: 52, maxScore: 100, teacherId: 'TCH001', term: 'Term 1 2025' },
    { studentId: 'STU003', studentElimuId: 'ELIMU-2025-003', subject: 'Mathematics', examType: 'cat1' as const, score: 88, maxScore: 100, teacherId: 'TCH001', term: 'Term 1 2025' },
  ];
  
  sampleMarks.forEach((m) => {
    store.enterMark(m);
  });
  
  // Sample attendance
  const today = new Date().toISOString().split('T')[0];
  const sampleAttendance = [
    { studentId: 'STU001', studentElimuId: 'ELIMU-2025-001', date: today, status: 'present' as AttendanceStatus, markedBy: 'TCH001' },
    { studentId: 'STU002', studentElimuId: 'ELIMU-2025-002', date: today, status: 'absent' as AttendanceStatus, markedBy: 'TCH001' },
    { studentId: 'STU003', studentElimuId: 'ELIMU-2025-003', date: today, status: 'present' as AttendanceStatus, markedBy: 'TCH001' },
  ];
  
  sampleAttendance.forEach((a) => {
    store.markAttendance(a);
  });
  
  // Sample parent notification
  store.addParentNotification({
    parentId: 'PAR001',
    type: 'attendance',
    title: 'Attendance Alert',
    message: 'Your child John Student was present today.',
    studentElimuId: 'ELIMU-2025-001',
    actionRequired: false,
  });
  
  store.addParentNotification({
    parentId: 'PAR001',
    type: 'performance',
    title: 'Performance Update',
    message: 'John scored 75% in Mathematics CAT 1. Keep encouraging him!',
    studentElimuId: 'ELIMU-2025-001',
    actionRequired: false,
  });
};
