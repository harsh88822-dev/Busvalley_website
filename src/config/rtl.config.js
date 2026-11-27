// ===== RTL CONFIGURATION =====

/**
 * RTL Configuration Object
 * Contains all RTL-related settings and preferences
 */
export const RTL_CONFIG = {
  // Default direction
  defaultDirection: 'rtl',
  
  // Supported languages for RTL
  rtlLanguages: ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi'],
  
  // Text formatting options
  textFormatting: {
    // Number formatting locale
    numberLocale: 'ar-EG',
    
    // Date formatting locale
    dateLocale: 'ar-EG',
    
    // Currency formatting
    currency: {
      code: 'EGP',
      symbol: 'ج.م',
      locale: 'ar-EG'
    },
    
    // Text direction for different content types
    contentTypes: {
      // Input fields
      input: 'rtl',
      
      // Text areas
      textarea: 'rtl',
      
      // Select dropdowns
      select: 'rtl',
      
      // Tables
      table: 'rtl',
      
      // Lists
      list: 'rtl',
      
      // Navigation
      navigation: 'rtl',
      
      // Forms
      form: 'rtl',
      
      // Cards
      card: 'rtl',
      
      // Modals
      modal: 'rtl',
      
      // Alerts
      alert: 'rtl',
      
      // Buttons
      button: 'rtl',
      
      // Headers
      header: 'rtl',
      
      // Footers
      footer: 'rtl',
      
      // Sidebars
      sidebar: 'rtl',
      
      // Main content
      content: 'rtl'
    }
  },
  
  // Layout settings
  layout: {
    // Flex direction for RTL
    flexDirection: 'row-reverse',
    
    // Text alignment
    textAlign: 'right',
    
    // Margin and padding adjustments
    spacing: {
      // Auto margins
      autoMargin: {
        left: 'auto',
        right: '0'
      },
      
      // Common spacing classes
      classes: {
        'ml-auto': 'mr-auto',
        'mr-auto': 'ml-auto',
        'ms-auto': 'me-auto',
        'me-auto': 'ms-auto'
      }
    }
  },
  
  // Component-specific settings
  components: {
    // Form components
    form: {
      inputGroup: {
        direction: 'rtl',
        borderRadius: {
          input: '0.375rem 0 0 0.375rem',
          addon: '0 0.375rem 0.375rem 0'
        }
      },
      
      validation: {
        textAlign: 'right'
      }
    },
    
    // Navigation components
    navigation: {
      navbar: {
        direction: 'rtl',
        flexDirection: 'row-reverse'
      },
      
      dropdown: {
        direction: 'rtl',
        textAlign: 'right',
        position: {
          right: '0',
          left: 'auto'
        }
      },
      
      breadcrumb: {
        direction: 'rtl',
        flexDirection: 'row-reverse'
      },
      
      pagination: {
        direction: 'rtl',
        flexDirection: 'row-reverse'
      }
    },
    
    // Table components
    table: {
      direction: 'rtl',
      textAlign: 'right',
      headerAlign: 'right',
      cellAlign: 'right'
    },
    
    // Modal components
    modal: {
      direction: 'rtl',
      header: {
        direction: 'rtl',
        textAlign: 'right'
      },
      body: {
        direction: 'rtl',
        textAlign: 'right'
      },
      footer: {
        direction: 'rtl',
        flexDirection: 'row-reverse'
      }
    },
    
    // Card components
    card: {
      direction: 'rtl',
      textAlign: 'right',
      header: {
        direction: 'rtl',
        textAlign: 'right'
      },
      body: {
        direction: 'rtl',
        textAlign: 'right'
      },
      footer: {
        direction: 'rtl',
        textAlign: 'right'
      }
    },
    
    // Button components
    button: {
      direction: 'rtl',
      textAlign: 'right'
    },
    
    // Alert components
    alert: {
      direction: 'rtl',
      textAlign: 'right'
    },
    
    // Badge components
    badge: {
      direction: 'rtl',
      textAlign: 'right'
    },
    
    // Progress components
    progress: {
      direction: 'rtl'
    },
    
    // Spinner components
    spinner: {
      direction: 'rtl'
    },
    
    // Tooltip components
    tooltip: {
      direction: 'rtl',
      textAlign: 'right'
    },
    
    // Popover components
    popover: {
      direction: 'rtl',
      textAlign: 'right'
    }
  },
  
  // Animation settings
  animations: {
    // Slide animations for RTL
    slide: {
      in: {
        from: 'translateX(100%)',
        to: 'translateX(0)'
      },
      out: {
        from: 'translateX(0)',
        to: 'translateX(100%)'
      }
    },
    
    // Fade animations
    fade: {
      in: {
        from: 'opacity: 0',
        to: 'opacity: 1'
      },
      out: {
        from: 'opacity: 1',
        to: 'opacity: 0'
      }
    }
  },
  
  // Responsive settings
  responsive: {
    // Mobile RTL settings
    mobile: {
      breakpoint: '576px',
      settings: {
        direction: 'rtl',
        textAlign: 'right',
        flexDirection: 'column'
      }
    },
    
    // Tablet RTL settings
    tablet: {
      breakpoint: '768px',
      settings: {
        direction: 'rtl',
        textAlign: 'right'
      }
    },
    
    // Desktop RTL settings
    desktop: {
      breakpoint: '769px',
      settings: {
        direction: 'rtl',
        textAlign: 'right'
      }
    }
  },
  
  // Accessibility settings
  accessibility: {
    // Screen reader support
    screenReader: {
      direction: 'rtl'
    },
    
    // Keyboard navigation
    keyboard: {
      direction: 'rtl'
    }
  },
  
  // Print settings
  print: {
    direction: 'rtl',
    textAlign: 'right'
  }
};

/**
 * RTL Utility Functions
 */
export const RTL_UTILS = {
  /**
   * Check if a language is RTL
   * @param {string} language - Language code
   * @returns {boolean} True if RTL language
   */
  isRTLLanguage: (language) => {
    return RTL_CONFIG.rtlLanguages.includes(language);
  },
  
  /**
   * Get RTL direction for content type
   * @param {string} contentType - Type of content
   * @returns {string} RTL direction
   */
  getContentDirection: (contentType) => {
    return RTL_CONFIG.textFormatting.contentTypes[contentType] || 'rtl';
  },
  
  /**
   * Get RTL flex direction
   * @returns {string} RTL flex direction
   */
  getFlexDirection: () => {
    return RTL_CONFIG.layout.flexDirection;
  },
  
  /**
   * Get RTL text alignment
   * @returns {string} RTL text alignment
   */
  getTextAlign: () => {
    return RTL_CONFIG.layout.textAlign;
  },
  
  /**
   * Get RTL spacing class
   * @param {string} originalClass - Original spacing class
   * @returns {string} RTL spacing class
   */
  getSpacingClass: (originalClass) => {
    return RTL_CONFIG.layout.spacing.classes[originalClass] || originalClass;
  },
  
  /**
   * Get component RTL settings
   * @param {string} componentName - Component name
   * @returns {Object} Component RTL settings
   */
  getComponentSettings: (componentName) => {
    return RTL_CONFIG.components[componentName] || {};
  },
  
  /**
   * Get responsive RTL settings
   * @param {string} breakpoint - Breakpoint name
   * @returns {Object} Responsive RTL settings
   */
  getResponsiveSettings: (breakpoint) => {
    return RTL_CONFIG.responsive[breakpoint]?.settings || {};
  }
};

/**
 * RTL CSS Variables
 */
export const RTL_CSS_VARS = {
  '--rtl-direction': 'rtl',
  '--rtl-text-align': 'right',
  '--rtl-flex-direction': 'row-reverse',
  '--rtl-margin-left': '0',
  '--rtl-margin-right': 'auto',
  '--rtl-padding-left': '0',
  '--rtl-padding-right': '0.5rem',
  '--rtl-border-radius-left': '0',
  '--rtl-border-radius-right': '0.375rem',
  '--rtl-transform': 'scaleX(-1)',
  '--rtl-transition': 'all 0.3s ease-in-out'
};

/**
 * RTL Theme Configuration
 */
export const RTL_THEME = {
  // Colors
  colors: {
    primary: '#007bff',
    secondary: '#6c757d',
    success: '#28a745',
    danger: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8',
    light: '#f8f9fa',
    dark: '#343a40'
  },
  
  // Typography
  typography: {
    fontFamily: '"Poppins", sans-serif',
    fontSize: {
      small: '0.875rem',
      base: '1rem',
      large: '1.25rem',
      xlarge: '1.5rem'
    },
    lineHeight: {
      tight: '1.25',
      normal: '1.5',
      relaxed: '1.75'
    }
  },
  
  // Spacing
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '3rem'
  },
  
  // Border radius
  borderRadius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '1rem'
  },
  
  // Shadows
  shadows: {
    sm: '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)',
    md: '0 0.5rem 1rem rgba(0, 0, 0, 0.15)',
    lg: '0 1rem 3rem rgba(0, 0, 0, 0.175)'
  }
};

export default RTL_CONFIG; 