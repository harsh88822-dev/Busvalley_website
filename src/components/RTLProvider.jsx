import React, { createContext, useContext, useEffect, useState } from "react";
import { rtlManager } from "../utils/rtlUtils";

// Create RTL Context
const RTLContext = createContext();

/**
 * RTL Provider Component
 * Provides RTL functionality to all child components
 */
export const RTLProvider = ({ children }) => {
  const [isRTL, setIsRTL] = useState(rtlManager.isRTLActive());
  const [direction, setDirection] = useState(rtlManager.getCurrentDirection());
  const [language, setLanguage] = useState(rtlManager.getCurrentLanguage());

  useEffect(() => {
    // Initialize RTL manager
    rtlManager.loadLanguagePreference();

    // Update state
    setIsRTL(rtlManager.isRTLActive());
    setDirection(rtlManager.getCurrentDirection());
    setLanguage(rtlManager.getCurrentLanguage());

    // Listen for direction changes
    const observer = new MutationObserver(() => {
      setIsRTL(rtlManager.isRTLActive());
      setDirection(rtlManager.getCurrentDirection());
      setLanguage(rtlManager.getCurrentLanguage());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dir"],
    });

    return () => observer.disconnect();
  }, []);

  // Sync with localStorage language changes
  useEffect(() => {
    const handleStorageChange = () => {
      const currentLang = localStorage.getItem("lang") || "en";
      if (currentLang !== language) {
        setLanguageDirection(currentLang);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [language]);

  const toggleRTL = () => {
    rtlManager.toggleDirection();
    setIsRTL(rtlManager.isRTLActive());
    setDirection(rtlManager.getCurrentDirection());
    setLanguage(rtlManager.getCurrentLanguage());
  };

  const setRTLDirection = (newDirection) => {
    rtlManager.setDirection(newDirection);
    setIsRTL(rtlManager.isRTLActive());
    setDirection(rtlManager.getCurrentDirection());
  };

  const setLanguageDirection = (newLanguage) => {
    rtlManager.setLanguage(newLanguage);
    setIsRTL(rtlManager.isRTLActive());
    setDirection(rtlManager.getCurrentDirection());
    setLanguage(rtlManager.getCurrentLanguage());
  };

  const value = {
    isRTL,
    direction,
    language,
    toggleRTL,
    setRTLDirection,
    setLanguageDirection,
    rtlManager,
  };

  return <RTLContext.Provider value={value}>{children}</RTLContext.Provider>;
};

/**
 * Hook to use RTL context
 */
export const useRTLContext = () => {
  const context = useContext(RTLContext);
  if (!context) {
    throw new Error("useRTLContext must be used within an RTLProvider");
  }
  return context;
};

/**
 * RTL Wrapper Component
 * Wraps any component with RTL functionality
 */
export const RTLWrapper = ({ children, className = "", style = {} }) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-container ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <div className={rtlClassName} style={rtlStyle}>
      {children}
    </div>
  );
};

/**
 * RTL Form Component
 * Wraps forms with RTL functionality
 */
export const RTLForm = ({ children, className = "", style = {}, ...props }) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-form ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <form className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </form>
  );
};

/**
 * RTL Input Component
 * Wraps inputs with RTL functionality
 */
export const RTLInput = ({ className = "", style = {}, ...props }) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-input ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return <input className={rtlClassName} style={rtlStyle} {...props} />;
};

/**
 * RTL Textarea Component
 * Wraps textareas with RTL functionality
 */
export const RTLTextarea = ({ className = "", style = {}, ...props }) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-textarea ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return <textarea className={rtlClassName} style={rtlStyle} {...props} />;
};

/**
 * RTL Select Component
 * Wraps selects with RTL functionality
 */
export const RTLSelect = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-select ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <select className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </select>
  );
};

/**
 * RTL Button Component
 * Wraps buttons with RTL functionality
 */
export const RTLButton = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-button ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <button className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </button>
  );
};

/**
 * RTL Card Component
 * Wraps cards with RTL functionality
 */
export const RTLCard = ({ children, className = "", style = {}, ...props }) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-card ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <div className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </div>
  );
};

/**
 * RTL Table Component
 * Wraps tables with RTL functionality
 */
export const RTLTable = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-table ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <table className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </table>
  );
};

/**
 * RTL Navigation Component
 * Wraps navigation with RTL functionality
 */
export const RTLNavigation = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-nav ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", flexDirection: "row-reverse", ...style }
    : style;

  return (
    <nav className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </nav>
  );
};

/**
 * RTL List Component
 * Wraps lists with RTL functionality
 */
export const RTLList = ({ children, className = "", style = {}, ...props }) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-list ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <ul className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </ul>
  );
};

/**
 * RTL Modal Component
 * Wraps modals with RTL functionality
 */
export const RTLModal = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-modal ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <div className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </div>
  );
};

/**
 * RTL Alert Component
 * Wraps alerts with RTL functionality
 */
export const RTLAlert = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-alert ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <div className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </div>
  );
};

/**
 * RTL Badge Component
 * Wraps badges with RTL functionality
 */
export const RTLBadge = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-badge ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", textAlign: "right", ...style }
    : style;

  return (
    <span className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </span>
  );
};

/**
 * RTL Progress Component
 * Wraps progress bars with RTL functionality
 */
export const RTLProgress = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-progress ${className}` : className;
  const rtlStyle = isRTL ? { direction: "rtl", ...style } : style;

  return (
    <div className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </div>
  );
};

/**
 * RTL Spinner Component
 * Wraps spinners with RTL functionality
 */
export const RTLSpinner = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-spinner ${className}` : className;
  const rtlStyle = isRTL ? { direction: "rtl", ...style } : style;

  return (
    <div className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </div>
  );
};

/**
 * RTL Pagination Component
 * Wraps pagination with RTL functionality
 */
export const RTLPagination = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-pagination ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", flexDirection: "row-reverse", ...style }
    : style;

  return (
    <nav className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </nav>
  );
};

/**
 * RTL Breadcrumb Component
 * Wraps breadcrumbs with RTL functionality
 */
export const RTLBreadcrumb = ({
  children,
  className = "",
  style = {},
  ...props
}) => {
  const { isRTL } = useRTLContext();

  const rtlClassName = isRTL ? `rtl-breadcrumb ${className}` : className;
  const rtlStyle = isRTL
    ? { direction: "rtl", flexDirection: "row-reverse", ...style }
    : style;

  return (
    <nav className={rtlClassName} style={rtlStyle} {...props}>
      {children}
    </nav>
  );
};

export default RTLProvider;
