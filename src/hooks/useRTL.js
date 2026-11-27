import { useState, useEffect, useCallback } from 'react';
import { rtlManager, RTLComponentUtils, RTLTextUtils } from '../utils/rtlUtils';

/**
 * React Hook for RTL functionality
 * Provides RTL state and utilities for React components
 */
export const useRTL = () => {
  const [isRTL, setIsRTL] = useState(rtlManager.isRTLActive());
  const [direction, setDirection] = useState(rtlManager.getCurrentDirection());
  const [language, setLanguage] = useState(rtlManager.getCurrentLanguage());

  // Update state when RTL manager changes
  useEffect(() => {
    const updateRTLState = () => {
      setIsRTL(rtlManager.isRTLActive());
      setDirection(rtlManager.getCurrentDirection());
      setLanguage(rtlManager.getCurrentLanguage());
    };

    // Initial state
    updateRTLState();

    // Listen for changes
    const observer = new MutationObserver(updateRTLState);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dir']
    });

    return () => observer.disconnect();
  }, []);

  // Toggle RTL direction
  const toggleRTL = useCallback(() => {
    rtlManager.toggleDirection();
    setIsRTL(rtlManager.isRTLActive());
    setDirection(rtlManager.getCurrentDirection());
    setLanguage(rtlManager.getCurrentLanguage());
  }, []);

  // Set RTL direction
  const setRTLDirection = useCallback((newDirection) => {
    rtlManager.setDirection(newDirection);
    setIsRTL(rtlManager.isRTLActive());
    setDirection(rtlManager.getCurrentDirection());
  }, []);

  // Set language
  const setLanguageDirection = useCallback((newLanguage) => {
    rtlManager.setLanguage(newLanguage);
    setIsRTL(rtlManager.isRTLActive());
    setDirection(rtlManager.getCurrentDirection());
    setLanguage(rtlManager.getCurrentLanguage());
  }, []);

  // Get RTL className
  const getRTLClassName = useCallback((className) => {
    return RTLComponentUtils.getRTLClassName(className);
  }, []);

  // Get RTL style
  const getRTLStyle = useCallback((style) => {
    return RTLComponentUtils.getRTLStyle(style);
  }, []);

  // Text utilities
  const reverseText = useCallback((text) => {
    return RTLTextUtils.reverseText(text);
  }, []);

  const formatNumber = useCallback((number) => {
    return RTLTextUtils.formatNumber(number);
  }, []);

  const formatDate = useCallback((date) => {
    return RTLTextUtils.formatDate(date);
  }, []);

  const formatCurrency = useCallback((amount, currency) => {
    return RTLTextUtils.formatCurrency(amount, currency);
  }, []);

  return {
    // State
    isRTL,
    direction,
    language,
    
    // Actions
    toggleRTL,
    setRTLDirection,
    setLanguageDirection,
    
    // Utilities
    getRTLClassName,
    getRTLStyle,
    
    // Text utilities
    reverseText,
    formatNumber,
    formatDate,
    formatCurrency,
    
    // RTL Manager instance
    rtlManager
  };
};

/**
 * Hook for RTL form functionality
 */
export const useRTLForm = (formRef) => {
  const { isRTL } = useRTL();

  useEffect(() => {
    if (formRef?.current && isRTL) {
      // Add RTL classes to form
      formRef.current.classList.add('rtl-form');
      
      // Setup input groups
      const inputGroups = formRef.current.querySelectorAll('.input-group');
      inputGroups.forEach(group => {
        group.classList.add('input-group-rtl');
      });

      // Setup inputs
      const inputs = formRef.current.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        input.style.direction = 'rtl';
        input.style.textAlign = 'right';
      });
    }
  }, [formRef, isRTL]);

  return { isRTL };
};

/**
 * Hook for RTL navigation functionality
 */
export const useRTLNavigation = (navRef) => {
  const { isRTL } = useRTL();

  useEffect(() => {
    if (navRef?.current && isRTL) {
      navRef.current.classList.add('rtl-nav');
      
      // Setup dropdown menus
      const dropdowns = navRef.current.querySelectorAll('.dropdown-menu');
      dropdowns.forEach(dropdown => {
        dropdown.classList.add('dropdown-menu-rtl');
      });

      // Setup nav links
      const navLinks = navRef.current.querySelectorAll('.nav-link');
      navLinks.forEach(link => {
        link.style.textAlign = 'right';
      });
    }
  }, [navRef, isRTL]);

  return { isRTL };
};

/**
 * Hook for RTL table functionality
 */
export const useRTLTable = (tableRef) => {
  const { isRTL } = useRTL();

  useEffect(() => {
    if (tableRef?.current && isRTL) {
      tableRef.current.classList.add('rtl-table');
      
      // Setup table headers and cells
      const headers = tableRef.current.querySelectorAll('th');
      const cells = tableRef.current.querySelectorAll('td');

      [...headers, ...cells].forEach(cell => {
        cell.style.textAlign = 'right';
      });
    }
  }, [tableRef, isRTL]);

  return { isRTL };
};

/**
 * Hook for RTL modal functionality
 */
export const useRTLModal = (modalRef) => {
  const { isRTL } = useRTL();

  useEffect(() => {
    if (modalRef?.current && isRTL) {
      modalRef.current.classList.add('rtl-modal');
      
      // Setup modal header
      const header = modalRef.current.querySelector('.modal-header');
      if (header) {
        header.classList.add('modal-header-rtl');
      }

      // Setup modal body
      const body = modalRef.current.querySelector('.modal-body');
      if (body) {
        body.classList.add('modal-body-rtl');
      }

      // Setup modal footer
      const footer = modalRef.current.querySelector('.modal-footer');
      if (footer) {
        footer.classList.add('modal-footer-rtl');
      }
    }
  }, [modalRef, isRTL]);

  return { isRTL };
};

/**
 * Hook for RTL component with automatic class and style handling
 */
export const useRTLComponent = (className = '', style = {}) => {
  const { isRTL, getRTLClassName, getRTLStyle } = useRTL();

  const rtlClassName = isRTL ? getRTLClassName(className) : className;
  const rtlStyle = isRTL ? getRTLStyle(style) : style;

  return {
    isRTL,
    className: rtlClassName,
    style: rtlStyle
  };
};

export default useRTL; 