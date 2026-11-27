// ===== RTL UTILITY FUNCTIONS =====

/**
 * RTL Direction Manager
 * Handles RTL direction switching and management
 */
class RTLManager {
  constructor() {
    this.isRTL = false; // Default to LTR
    this.currentLanguage = 'en'; // Default to English
    this.init();
  }

  /**
   * Initialize RTL settings
   */
  init() {
    // Load saved language preference
    this.loadLanguagePreference();
    
    // Get language from localStorage if not set
    if (!this.currentLanguage) {
      this.currentLanguage = localStorage.getItem('lang') || 'en';
    }
    
    this.setDirectionBasedOnLanguage();
    this.addRTLClasses();
    this.setupEventListeners();
  }

  /**
   * Set document direction based on language
   * @param {string} language - Language code ('en' or 'ar')
   */
  setDirectionBasedOnLanguage(language = null) {
    if (language) {
      this.currentLanguage = language;
    }
    
    const direction = this.currentLanguage === 'ar' ? 'rtl' : 'ltr';
    this.setDirection(direction);
    this.saveLanguagePreference();
  }

  /**
   * Set document direction
   * @param {string} direction - 'ltr' or 'rtl'
   */
  setDirection(direction) {
    document.documentElement.setAttribute('dir', direction);
    document.documentElement.style.direction = direction;
    document.body.style.direction = direction;
    this.isRTL = direction === 'rtl';
  }

  /**
   * Toggle between LTR and RTL
   */
  toggleDirection() {
    const newLanguage = this.currentLanguage === 'en' ? 'ar' : 'en';
    this.setDirectionBasedOnLanguage(newLanguage);
    this.addRTLClasses();
  }

  /**
   * Set language and direction
   * @param {string} language - Language code ('en' or 'ar')
   */
  setLanguage(language) {
    this.setDirectionBasedOnLanguage(language);
    this.addRTLClasses();
  }

  /**
   * Get current language
   * @returns {string} Current language
   */
  getCurrentLanguage() {
    return this.currentLanguage;
  }

  /**
   * Add RTL classes to elements
   */
  addRTLClasses() {
    if (this.isRTL) {
      document.body.classList.add('rtl-container');
      this.addRTLClassesToElements();
    } else {
      document.body.classList.remove('rtl-container');
      this.removeRTLClassesFromElements();
    }
  }

  /**
   * Add RTL classes to specific elements
   */
  addRTLClassesToElements() {
    // Add RTL classes to forms
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
      form.classList.add('rtl-form');
    });

    // Add RTL classes to navigation
    const navs = document.querySelectorAll('nav, .navbar-nav');
    navs.forEach(nav => {
      nav.classList.add('rtl-nav');
    });

    // Add RTL classes to lists
    const lists = document.querySelectorAll('ul, ol');
    lists.forEach(list => {
      list.classList.add('rtl-list');
    });

    // Add RTL classes to tables
    const tables = document.querySelectorAll('table');
    tables.forEach(table => {
      table.classList.add('rtl-table');
    });

    // Add RTL classes to cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
      card.classList.add('rtl-card');
    });

    // Add RTL classes to buttons
    const buttons = document.querySelectorAll('button, .btn');
    buttons.forEach(button => {
      button.classList.add('rtl-button');
    });

    // Add RTL classes to modals
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      modal.classList.add('rtl-modal');
    });

    // Add RTL classes to dropdowns
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
      dropdown.classList.add('rtl-dropdown');
    });

    // Add RTL classes to alerts
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
      alert.classList.add('rtl-alert');
    });

    // Add RTL classes to badges
    const badges = document.querySelectorAll('.badge');
    badges.forEach(badge => {
      badge.classList.add('rtl-badge');
    });

    // Add RTL classes to progress bars
    const progressBars = document.querySelectorAll('.progress');
    progressBars.forEach(progress => {
      progress.classList.add('rtl-progress');
    });

    // Add RTL classes to spinners
    const spinners = document.querySelectorAll('.spinner');
    spinners.forEach(spinner => {
      spinner.classList.add('rtl-spinner');
    });

    // Add RTL classes to pagination
    const paginations = document.querySelectorAll('.pagination');
    paginations.forEach(pagination => {
      pagination.classList.add('rtl-pagination');
    });

    // Add RTL classes to breadcrumbs
    const breadcrumbs = document.querySelectorAll('.breadcrumb');
    breadcrumbs.forEach(breadcrumb => {
      breadcrumb.classList.add('rtl-breadcrumb');
    });

    // Add RTL classes to tooltips
    const tooltips = document.querySelectorAll('.tooltip');
    tooltips.forEach(tooltip => {
      tooltip.classList.add('rtl-tooltip');
    });

    // Add RTL classes to popovers
    const popovers = document.querySelectorAll('.popover');
    popovers.forEach(popover => {
      popover.classList.add('rtl-popover');
    });
  }

  /**
   * Remove RTL classes from elements
   */
  removeRTLClassesFromElements() {
    const rtlClasses = [
      'rtl-form', 'rtl-nav', 'rtl-list', 'rtl-table', 'rtl-card',
      'rtl-button', 'rtl-modal', 'rtl-dropdown', 'rtl-alert',
      'rtl-badge', 'rtl-progress', 'rtl-spinner', 'rtl-pagination',
      'rtl-breadcrumb', 'rtl-tooltip', 'rtl-popover'
    ];

    rtlClasses.forEach(className => {
      const elements = document.querySelectorAll(`.${className}`);
      elements.forEach(element => {
        element.classList.remove(className);
      });
    });
  }

  /**
   * Setup event listeners for dynamic content
   */
  setupEventListeners() {
    // Listen for DOM changes to add RTL classes to new elements
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1) { // Element node
              this.addRTLClassesToElement(node);
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Add RTL classes to a specific element and its children
   * @param {Element} element - The element to add RTL classes to
   */
  addRTLClassesToElement(element) {
    if (!this.isRTL) return;

    // Add classes based on element type
    if (element.tagName === 'FORM') {
      element.classList.add('rtl-form');
    } else if (element.tagName === 'NAV' || element.classList.contains('navbar-nav')) {
      element.classList.add('rtl-nav');
    } else if (element.tagName === 'UL' || element.tagName === 'OL') {
      element.classList.add('rtl-list');
    } else if (element.tagName === 'TABLE') {
      element.classList.add('rtl-table');
    } else if (element.classList.contains('card')) {
      element.classList.add('rtl-card');
    } else if (element.tagName === 'BUTTON' || element.classList.contains('btn')) {
      element.classList.add('rtl-button');
    } else if (element.classList.contains('modal')) {
      element.classList.add('rtl-modal');
    } else if (element.classList.contains('dropdown')) {
      element.classList.add('rtl-dropdown');
    } else if (element.classList.contains('alert')) {
      element.classList.add('rtl-alert');
    } else if (element.classList.contains('badge')) {
      element.classList.add('rtl-badge');
    } else if (element.classList.contains('progress')) {
      element.classList.add('rtl-progress');
    } else if (element.classList.contains('spinner')) {
      element.classList.add('rtl-spinner');
    } else if (element.classList.contains('pagination')) {
      element.classList.add('rtl-pagination');
    } else if (element.classList.contains('breadcrumb')) {
      element.classList.add('rtl-breadcrumb');
    } else if (element.classList.contains('tooltip')) {
      element.classList.add('rtl-tooltip');
    } else if (element.classList.contains('popover')) {
      element.classList.add('rtl-popover');
    }

    // Recursively add classes to children
    const children = element.children;
    for (let i = 0; i < children.length; i++) {
      this.addRTLClassesToElement(children[i]);
    }
  }

  /**
   * Save language preference to localStorage
   */
  saveLanguagePreference() {
    localStorage.setItem('rtl-language', this.currentLanguage);
  }

  /**
   * Load language preference from localStorage
   */
  loadLanguagePreference() {
    const savedLanguage = localStorage.getItem('rtl-language');
    if (savedLanguage) {
      this.currentLanguage = savedLanguage;
    }
  }

  /**
   * Save language preference to localStorage
   */
  saveLanguagePreference() {
    localStorage.setItem('rtl-language', this.currentLanguage);
  }

  /**
   * Load language preference from localStorage
   */
  loadLanguagePreference() {
    const savedLanguage = localStorage.getItem('rtl-language');
    if (savedLanguage) {
      this.setDirectionBasedOnLanguage(savedLanguage);
    }
  }

  /**
   * Get current direction
   * @returns {string} Current direction ('ltr' or 'rtl')
   */
  getCurrentDirection() {
    return this.isRTL ? 'rtl' : 'ltr';
  }

  /**
   * Check if current direction is RTL
   * @returns {boolean} True if RTL, false if LTR
   */
  isRTLActive() {
    return this.isRTL;
  }

  /**
   * Get current language
   * @returns {string} Current language ('en' or 'ar')
   */
  getCurrentLanguage() {
    return this.currentLanguage;
  }
}

/**
 * RTL Text Utilities
 */
export const RTLTextUtils = {
  /**
   * Reverse text for RTL display
   * @param {string} text - Text to reverse
   * @returns {string} Reversed text
   */
  reverseText(text) {
    return text.split('').reverse().join('');
  },

  /**
   * Format number for RTL display
   * @param {number} number - Number to format
   * @returns {string} Formatted number
   */
  formatNumber(number) {
    return number.toLocaleString('ar-EG');
  },

  /**
   * Format date for RTL display
   * @param {Date} date - Date to format
   * @returns {string} Formatted date
   */
  formatDate(date) {
    return date.toLocaleDateString('ar-EG');
  },

  /**
   * Format currency for RTL display
   * @param {number} amount - Amount to format
   * @param {string} currency - Currency code
   * @returns {string} Formatted currency
   */
  formatCurrency(amount, currency = 'EGP') {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }
};

/**
 * RTL Layout Utilities
 */
export const RTLLayoutUtils = {
  /**
   * Get RTL margin class
   * @param {string} originalClass - Original margin class
   * @returns {string} RTL margin class
   */
  getRTLMarginClass(originalClass) {
    const marginMap = {
      'ml': 'mr-rtl',
      'mr': 'ml-rtl',
      'ms': 'me-rtl',
      'me': 'ms-rtl'
    };

    for (const [key, value] of Object.entries(marginMap)) {
      if (originalClass.startsWith(key)) {
        return originalClass.replace(key, value);
      }
    }

    return originalClass;
  },

  /**
   * Get RTL padding class
   * @param {string} originalClass - Original padding class
   * @returns {string} RTL padding class
   */
  getRTLPaddingClass(originalClass) {
    const paddingMap = {
      'pl': 'pr-rtl',
      'pr': 'pl-rtl',
      'ps': 'pe-rtl',
      'pe': 'ps-rtl'
    };

    for (const [key, value] of Object.entries(paddingMap)) {
      if (originalClass.startsWith(key)) {
        return originalClass.replace(key, value);
      }
    }

    return originalClass;
  },

  /**
   * Get RTL flex class
   * @param {string} originalClass - Original flex class
   * @returns {string} RTL flex class
   */
  getRTLFlexClass(originalClass) {
    const flexMap = {
      'flex-row': 'flex-row-rtl',
      'justify-start': 'justify-start-rtl',
      'justify-end': 'justify-end-rtl',
      'align-start': 'align-start-rtl',
      'align-end': 'align-end-rtl'
    };

    return flexMap[originalClass] || originalClass;
  },

  /**
   * Get RTL text alignment class
   * @param {string} originalClass - Original text alignment class
   * @returns {string} RTL text alignment class
   */
  getRTLTextClass(originalClass) {
    const textMap = {
      'text-start': 'text-start-rtl',
      'text-end': 'text-end-rtl',
      'text-left': 'text-start-rtl',
      'text-right': 'text-end-rtl'
    };

    return textMap[originalClass] || originalClass;
  }
};

/**
 * RTL Form Utilities
 */
export const RTLFormUtils = {
  /**
   * Setup RTL form elements
   * @param {Element} formElement - Form element to setup
   */
  setupRTLForm(formElement) {
    if (!formElement) return;

    // Add RTL class to form
    formElement.classList.add('rtl-form');

    // Setup input groups
    const inputGroups = formElement.querySelectorAll('.input-group');
    inputGroups.forEach(group => {
      group.classList.add('input-group-rtl');
    });

    // Setup inputs
    const inputs = formElement.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
      input.style.direction = 'rtl';
      input.style.textAlign = 'right';
    });
  },

  /**
   * Setup RTL input validation messages
   * @param {Element} formElement - Form element to setup
   */
  setupRTLValidation(formElement) {
    if (!formElement) return;

    const validationMessages = formElement.querySelectorAll('.invalid-feedback, .valid-feedback');
    validationMessages.forEach(message => {
      message.style.textAlign = 'right';
    });
  }
};

/**
 * RTL Navigation Utilities
 */
export const RTLNavigationUtils = {
  /**
   * Setup RTL navigation
   * @param {Element} navElement - Navigation element to setup
   */
  setupRTLNavigation(navElement) {
    if (!navElement) return;

    navElement.classList.add('rtl-nav');

    // Setup dropdown menus
    const dropdowns = navElement.querySelectorAll('.dropdown-menu');
    dropdowns.forEach(dropdown => {
      dropdown.classList.add('dropdown-menu-rtl');
    });

    // Setup nav links
    const navLinks = navElement.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.style.textAlign = 'right';
    });
  }
};

/**
 * RTL Table Utilities
 */
export const RTLTableUtils = {
  /**
   * Setup RTL table
   * @param {Element} tableElement - Table element to setup
   */
  setupRTLTable(tableElement) {
    if (!tableElement) return;

    tableElement.classList.add('rtl-table');

    // Setup table headers and cells
    const headers = tableElement.querySelectorAll('th');
    const cells = tableElement.querySelectorAll('td');

    [...headers, ...cells].forEach(cell => {
      cell.style.textAlign = 'right';
    });
  }
};

/**
 * RTL Modal Utilities
 */
export const RTLModalUtils = {
  /**
   * Setup RTL modal
   * @param {Element} modalElement - Modal element to setup
   */
  setupRTLModal(modalElement) {
    if (!modalElement) return;

    modalElement.classList.add('rtl-modal');

    // Setup modal header
    const header = modalElement.querySelector('.modal-header');
    if (header) {
      header.classList.add('modal-header-rtl');
    }

    // Setup modal body
    const body = modalElement.querySelector('.modal-body');
    if (body) {
      body.classList.add('modal-body-rtl');
    }

    // Setup modal footer
    const footer = modalElement.querySelector('.modal-footer');
    if (footer) {
      footer.classList.add('modal-footer-rtl');
    }
  }
};

/**
 * RTL Component Utilities
 */
export const RTLComponentUtils = {
  /**
   * Add RTL classes to a React component
   * @param {string} className - Original className
   * @returns {string} RTL className
   */
  getRTLClassName(className = '') {
    if (!className) return 'rtl-container';

    const classes = className.split(' ');
    const rtlClasses = classes.map(cls => {
      // Check for margin classes
      if (cls.match(/^(ml|mr|ms|me)/)) {
        return RTLLayoutUtils.getRTLMarginClass(cls);
      }
      // Check for padding classes
      if (cls.match(/^(pl|pr|ps|pe)/)) {
        return RTLLayoutUtils.getRTLPaddingClass(cls);
      }
      // Check for flex classes
      if (cls.match(/^(flex-row|justify-start|justify-end|align-start|align-end)/)) {
        return RTLLayoutUtils.getRTLFlexClass(cls);
      }
      // Check for text classes
      if (cls.match(/^(text-start|text-end|text-left|text-right)/)) {
        return RTLLayoutUtils.getRTLTextClass(cls);
      }
      return cls;
    });

    return [...rtlClasses, 'rtl-container'].join(' ');
  },

  /**
   * Get RTL style object
   * @param {Object} style - Original style object
   * @returns {Object} RTL style object
   */
  getRTLStyle(style = {}) {
    const rtlStyle = { ...style };

    // Handle margin properties
    if (rtlStyle.marginLeft) {
      rtlStyle.marginRight = rtlStyle.marginLeft;
      delete rtlStyle.marginLeft;
    }
    if (rtlStyle.marginRight) {
      rtlStyle.marginLeft = rtlStyle.marginRight;
      delete rtlStyle.marginRight;
    }

    // Handle padding properties
    if (rtlStyle.paddingLeft) {
      rtlStyle.paddingRight = rtlStyle.paddingLeft;
      delete rtlStyle.paddingLeft;
    }
    if (rtlStyle.paddingRight) {
      rtlStyle.paddingLeft = rtlStyle.paddingRight;
      delete rtlStyle.paddingRight;
    }

    // Handle text alignment
    if (rtlStyle.textAlign === 'left') {
      rtlStyle.textAlign = 'right';
    } else if (rtlStyle.textAlign === 'right') {
      rtlStyle.textAlign = 'left';
    }

    // Handle flex direction
    if (rtlStyle.flexDirection === 'row') {
      rtlStyle.flexDirection = 'row-reverse';
    }

    // Add direction
    rtlStyle.direction = 'rtl';

    return rtlStyle;
  }
};

// Create and export RTL manager instance
export const rtlManager = new RTLManager();

// Export the RTLManager class for custom instances
export { RTLManager };

// Default export
export default rtlManager; 