/**
 * ShuleAI - Custom React Hooks
 * =============================
 * Reusable hooks for common functionality
 */

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useAppStore } from '@/store';
// Types imported as needed
import { ERROR_MESSAGES, VALIDATION, TIMEOUTS } from '@/constants';

// Re-export mobile hooks
export { useMobile, useTouchDevice, useBottomSheet } from './useMobile';

// ============================================================================
// AUTH HOOK
// ============================================================================

export const useAuth = () => {
  const { currentUser, isAuthenticated, login, logout } = useAppStore();
  
  const userRole = useMemo(() => {
    if (!currentUser) return null;
    return currentUser.role;
  }, [currentUser]);
  
  const isAdmin = userRole === 'admin';
  const isTeacher = userRole === 'teacher';
  const isParent = userRole === 'parent';
  const isStudent = userRole === 'student';
  const isSuper = userRole === 'super';
  
  return {
    currentUser,
    isAuthenticated,
    userRole,
    isAdmin,
    isTeacher,
    isParent,
    isStudent,
    isSuper,
    login,
    logout,
  };
};

// ============================================================================
// FORM HOOK
// ============================================================================

interface FormErrors {
  [key: string]: string;
}

interface UseFormOptions<T> {
  initialValues: T;
  validate?: (values: T) => FormErrors;
  onSubmit: (values: T) => void | Promise<void>;
}

export const useForm = <T extends Record<string, unknown>>({
  initialValues,
  validate,
  onSubmit,
}: UseFormOptions<T>) => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  
  const handleChange = useCallback((field: keyof T, value: unknown) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear error when field is modified
    if (errors[field as string]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field as string];
        return newErrors;
      });
    }
  }, [errors]);
  
  const handleBlur = useCallback((field: keyof T) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);
  
  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    // Validate all fields
    if (validate) {
      const validationErrors = validate(values);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        setTouched(Object.keys(values).reduce((acc, key) => {
          acc[key] = true;
          return acc;
        }, {} as Record<string, boolean>));
        return;
      }
    }
    
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validate, onSubmit]);
  
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);
  
  const setFieldValue = useCallback((field: keyof T, value: unknown) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  }, []);
  
  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldValue,
    setValues,
  };
};

// ============================================================================
// VALIDATION HOOKS
// ============================================================================

export const useValidation = () => {
  const validateEmail = useCallback((email: string): string | null => {
    if (!email) return 'Email is required';
    if (!VALIDATION.EMAIL_REGEX.test(email)) return 'Invalid email format';
    return null;
  }, []);
  
  const validatePassword = useCallback((password: string): string | null => {
    if (!password) return 'Password is required';
    if (password.length < VALIDATION.PASSWORD_MIN_LENGTH) {
      return `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters`;
    }
    if (password.length > VALIDATION.PASSWORD_MAX_LENGTH) {
      return `Password must be less than ${VALIDATION.PASSWORD_MAX_LENGTH} characters`;
    }
    return null;
  }, []);
  
  const validateName = useCallback((name: string): string | null => {
    if (!name) return 'Name is required';
    if (name.length < VALIDATION.NAME_MIN_LENGTH) {
      return `Name must be at least ${VALIDATION.NAME_MIN_LENGTH} characters`;
    }
    if (name.length > VALIDATION.NAME_MAX_LENGTH) {
      return `Name must be less than ${VALIDATION.NAME_MAX_LENGTH} characters`;
    }
    return null;
  }, []);
  
  const validatePhone = useCallback((phone: string): string | null => {
    if (!phone) return null; // Phone is optional
    if (!VALIDATION.PHONE_REGEX.test(phone)) return 'Invalid phone number format';
    return null;
  }, []);
  
  const validateElimuId = useCallback((elimuId: string): string | null => {
    if (!elimuId) return 'ELIMUID is required';
    if (!VALIDATION.ELIMU_ID_REGEX.test(elimuId)) return 'Invalid ELIMUID format';
    return null;
  }, []);
  
  const validateSchoolCode = useCallback((code: string): string | null => {
    if (!code) return 'School code is required';
    if (!VALIDATION.SCHOOL_CODE_REGEX.test(code)) return 'Invalid school code format';
    return null;
  }, []);
  
  return {
    validateEmail,
    validatePassword,
    validateName,
    validatePhone,
    validateElimuId,
    validateSchoolCode,
  };
};

// ============================================================================
// DEBOUNCE HOOK
// ============================================================================

export const useDebounce = <T>(value: T, delay: number = TIMEOUTS.DEBOUNCE_DELAY): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);
  
  return debouncedValue;
};

// ============================================================================
// CSV UPLOAD HOOK
// ============================================================================

interface UseCSVUploadOptions {
  onSuccess: (data: Array<Record<string, string>>) => void;
  onError?: (error: string) => void;
}

export const useCSVUpload = ({ onSuccess, onError }: UseCSVUploadOptions) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileSelect = useCallback(async (file: File) => {
    setIsUploading(true);
    setProgress(0);
    
    try {
      const Papa = await import('papaparse');
      
      Papa.default.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setProgress(100);
          setTimeout(() => {
            setIsUploading(false);
            onSuccess(results.data as Array<Record<string, string>>);
          }, 500);
        },
        error: (error) => {
          setIsUploading(false);
          onError?.(error.message);
        },
        step: (results) => {
          const percent = Math.round((results.meta.cursor / file.size) * 100);
          setProgress(percent);
        },
      });
    } catch (error) {
      setIsUploading(false);
      onError?.(ERROR_MESSAGES.GENERIC);
    }
  }, [onSuccess, onError]);
  
  const triggerUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);
  
  return {
    isUploading,
    progress,
    fileInputRef,
    handleFileSelect,
    triggerUpload,
  };
};

// ============================================================================
// SCHOOL DATA HOOK
// ============================================================================

export const useSchoolData = (schoolCode: string | null) => {
  const store = useAppStore();
  
  const school = useMemo(() => {
    if (!schoolCode) return null;
    return store.getSchoolByCode(schoolCode) || null;
  }, [schoolCode, store]);
  
  const teachers = useMemo(() => {
    if (!schoolCode) return [];
    return store.getTeachersBySchool(schoolCode);
  }, [schoolCode, store]);
  
  const students = useMemo(() => {
    if (!schoolCode) return [];
    return store.getStudentsBySchool(schoolCode);
  }, [schoolCode, store]);
  
  const stats = useMemo(() => {
    if (!schoolCode) return { teacherCount: 0, studentCount: 0, pendingCount: 0 };
    return store.getAdminStats(schoolCode);
  }, [schoolCode, store]);
  
  return {
    school,
    teachers,
    students,
    stats,
  };
};

// ============================================================================
// TEACHER DATA HOOK
// ============================================================================

export const useTeacherData = (teacherId: string | null) => {
  const store = useAppStore();
  
  const students = useMemo(() => {
    if (!teacherId) return [];
    return store.getStudentsByTeacher(teacherId);
  }, [teacherId, store]);
  
  const stats = useMemo(() => {
    if (!teacherId) return { studentCount: 0, attendanceRate: 0 };
    return store.getTeacherStats(teacherId);
  }, [teacherId, store]);
  
  return {
    students,
    stats,
  };
};

// ============================================================================
// PARENT DATA HOOK
// ============================================================================

export const useParentData = (parentId: string | null) => {
  const store = useAppStore();
  
  const children = useMemo(() => {
    if (!parentId) return [];
    return store.getParentChildren(parentId);
  }, [parentId, store]);
  
  return {
    children,
  };
};

// ============================================================================
// TOAST HOOK
// ============================================================================

export const useToast = () => {
  const { addToast, removeToast, toasts } = useAppStore();
  
  const showSuccess = useCallback((message: string) => {
    addToast(message, 'success');
  }, [addToast]);
  
  const showError = useCallback((message: string) => {
    addToast(message, 'error');
  }, [addToast]);
  
  const showWarning = useCallback((message: string) => {
    addToast(message, 'warning');
  }, [addToast]);
  
  const showInfo = useCallback((message: string) => {
    addToast(message, 'info');
  }, [addToast]);
  
  return {
    toasts,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
  };
};

// ============================================================================
// CLICK OUTSIDE HOOK
// ============================================================================

export const useClickOutside = <T extends HTMLElement>(
  ref: React.RefObject<T>,
  handler: () => void
) => {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [ref, handler]);
};

// ============================================================================
// KEYBOARD SHORTCUT HOOK
// ============================================================================

export const useKeyboardShortcut = (
  key: string,
  callback: () => void,
  options: { ctrl?: boolean; shift?: boolean; alt?: boolean } = {}
) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { ctrl = false, shift = false, alt = false } = options;
      
      if (
        event.key === key &&
        event.ctrlKey === ctrl &&
        event.shiftKey === shift &&
        event.altKey === alt
      ) {
        event.preventDefault();
        callback();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [key, callback, options]);
};

// ============================================================================
// LOADING HOOK
// ============================================================================

export const useLoading = () => {
  const { isLoading, setLoading } = useAppStore();
  
  const withLoading = useCallback(async <T>(fn: () => Promise<T>): Promise<T> => {
    setLoading(true);
    try {
      const result = await fn();
      return result;
    } finally {
      setLoading(false);
    }
  }, [setLoading]);
  
  return {
    isLoading,
    setLoading,
    withLoading,
  };
};
