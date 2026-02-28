/**
 * Mobile Detection Hook
 * =====================
 * Detects mobile devices and screen sizes for responsive design
 */

import { useState, useEffect, useCallback } from 'react';

// Breakpoints matching Tailwind defaults
const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

export const useMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

  const checkScreenSize = useCallback(() => {
    const width = window.innerWidth;
    setWindowWidth(width);
    setIsMobile(width < BREAKPOINTS.md);
    setIsTablet(width >= BREAKPOINTS.md && width < BREAKPOINTS.lg);
    setIsDesktop(width >= BREAKPOINTS.lg);
  }, []);

  useEffect(() => {
    // Initial check
    checkScreenSize();

    // Add resize listener
    const handleResize = () => {
      checkScreenSize();
    };

    window.addEventListener('resize', handleResize);
    
    // Also check on orientation change for mobile
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [checkScreenSize]);

  return {
    isMobile,
    isTablet,
    isDesktop,
    windowWidth,
    breakpoints: BREAKPOINTS,
  };
};

// Hook for detecting touch devices
export const useTouchDevice = () => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(
        'ontouchstart' in window || 
        navigator.maxTouchPoints > 0 ||
        // @ts-expect-error - IE touch detection
        (window.DocumentTouch && document instanceof window.DocumentTouch)
      );
    };
    checkTouch();
  }, []);

  return isTouchDevice;
};

// Hook for bottom sheet/modal on mobile
export const useBottomSheet = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState<React.ReactNode>(null);

  const open = useCallback((sheetContent: React.ReactNode) => {
    setContent(sheetContent);
    setIsOpen(true);
    // Prevent body scroll when sheet is open
    document.body.style.overflow = 'hidden';
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    document.body.style.overflow = '';
    // Clear content after animation
    setTimeout(() => setContent(null), 300);
  }, []);

  return {
    isOpen,
    content,
    open,
    close,
  };
};
