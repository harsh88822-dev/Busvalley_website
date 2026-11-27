# RTL (Right-to-Left) Implementation Guide

## Overview

This guide explains how to use the comprehensive RTL (Right-to-Left) system implemented in the Bus Valley application. The system provides automatic RTL support for all components, forms, layouts, and text elements.

## Table of Contents

1. [Quick Start](#quick-start)
2. [File Structure](#file-structure)
3. [Global RTL Styles](#global-rtl-styles)
4. [React Hooks](#react-hooks)
5. [RTL Components](#rtl-components)
6. [Configuration](#configuration)
7. [Usage Examples](#usage-examples)
8. [Best Practices](#best-practices)
9. [Troubleshooting](#troubleshooting)

## Quick Start

The RTL system is already integrated into the application. To use it:

1. **Automatic RTL**: The application is set to RTL by default
2. **Use RTL Components**: Replace regular HTML elements with RTL components
3. **Use RTL Hooks**: Use the provided hooks for RTL functionality
4. **Apply RTL Classes**: Use the provided CSS classes for RTL styling

## File Structure

```
src/
├── styles/
│   └── rtl.global.css          # Global RTL styles
├── utils/
│   └── rtlUtils.js             # RTL utility functions
├── hooks/
│   └── useRTL.js               # React hooks for RTL
├── components/
│   └── RTLProvider.jsx         # RTL context provider and components
├── config/
│   └── rtl.config.js           # RTL configuration
└── docs/
    └── RTL_GUIDE.md            # This guide
```

## Global RTL Styles

The `rtl.global.css` file contains comprehensive RTL styles that automatically apply to:

- **Root elements**: HTML and body direction
- **Form elements**: Inputs, textareas, selects
- **Layout elements**: Flexbox, grid, margins, padding
- **Navigation**: Navbars, dropdowns, breadcrumbs
- **Components**: Cards, modals, tables, buttons
- **Responsive design**: Mobile, tablet, desktop
- **Animations**: Slide and fade effects

### Key CSS Classes

```css
/* Basic RTL classes */
.rtl-container    /* Container with RTL direction */
/* Container with RTL direction */
.rtl-text         /* Text with RTL alignment */
.rtl-layout       /* Layout with RTL direction */
.rtl-flex         /* Flexbox with RTL direction */
.rtl-grid         /* Grid with RTL direction */

/* Component-specific classes */
.rtl-form         /* Form with RTL styling */
.rtl-nav          /* Navigation with RTL */
.rtl-table        /* Table with RTL */
.rtl-card         /* Card with RTL */
.rtl-modal        /* Modal with RTL */
.rtl-button       /* Button with RTL */
.rtl-alert        /* Alert with RTL */
.rtl-badge        /* Badge with RTL */
.rtl-progress     /* Progress bar with RTL */
.rtl-spinner      /* Spinner with RTL */
.rtl-pagination   /* Pagination with RTL */
.rtl-breadcrumb   /* Breadcrumb with RTL */
.rtl-tooltip      /* Tooltip with RTL */
.rtl-popover      /* Popover with RTL */

/* Utility classes */
.flex-row-rtl     /* Flex row reverse */
.justify-start-rtl /* Justify content start for RTL */
.text-start-rtl   /* Text align right */
.ml-rtl           /* Margin left to right */
.pr-rtl; /* Padding right to left */
```

## React Hooks

### useRTL Hook

The main hook for RTL functionality:

```javascript
import { useRTL } from "../hooks/useRTL";

function MyComponent() {
  const {
    isRTL,
    direction,
    toggleRTL,
    setRTLDirection,
    getRTLClassName,
    getRTLStyle,
    formatNumber,
    formatDate,
    formatCurrency,
  } = useRTL();

  return (
    <div className={getRTLClassName("my-component")}>
      <p>Current direction: {direction}</p>
      <button onClick={toggleRTL}>Toggle RTL</button>
      <p>Formatted number: {formatNumber(1234.56)}</p>
      <p>Formatted currency: {formatCurrency(99.99)}</p>
    </div>
  );
}
```

### Specialized Hooks

```javascript
import {
  useRTLForm,
  useRTLNavigation,
  useRTLTable,
  useRTLModal,
  useRTLComponent,
} from "../hooks/useRTL";

// Form hook
function MyForm() {
  const formRef = useRef();
  const { isRTL } = useRTLForm(formRef);

  return <form ref={formRef}>...</form>;
}

// Component hook with automatic styling
function MyComponent() {
  const { className, style } = useRTLComponent("my-class", { color: "red" });

  return (
    <div className={className} style={style}>
      ...
    </div>
  );
}
```

## RTL Components

Replace regular HTML elements with RTL components:

```javascript
import {
  RTLWrapper,
  RTLForm,
  RTLInput,
  RTLTextarea,
  RTLSelect,
  RTLButton,
  RTLCard,
  RTLTable,
  RTLNavigation,
  RTLList,
  RTLModal,
  RTLAlert,
  RTLBadge,
  RTLProgress,
  RTLSpinner,
  RTLPagination,
  RTLBreadcrumb,
} from "../components/RTLProvider";

function MyPage() {
  return (
    <RTLWrapper>
      <RTLForm>
        <RTLInput type="text" placeholder="Enter text" />
        <RTLTextarea placeholder="Enter description" />
        <RTLSelect>
          <option value="1">Option 1</option>
          <option value="2">Option 2</option>
        </RTLSelect>
        <RTLButton type="submit">Submit</RTLButton>
      </RTLForm>

      <RTLCard>
        <h3>Card Title</h3>
        <p>Card content</p>
      </RTLCard>

      <RTLTable>
        <thead>
          <tr>
            <th>Header 1</th>
            <th>Header 2</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Data 1</td>
            <td>Data 2</td>
          </tr>
        </tbody>
      </RTLTable>
    </RTLWrapper>
  );
}
```

## Configuration

The RTL configuration is in `rtl.config.js`:

```javascript
import { RTL_CONFIG, RTL_UTILS, RTL_CSS_VARS } from "../config/rtl.config";

// Check if language is RTL
const isRTL = RTL_UTILS.isRTLLanguage("ar");

// Get component settings
const formSettings = RTL_UTILS.getComponentSettings("form");

// Get responsive settings
const mobileSettings = RTL_UTILS.getResponsiveSettings("mobile");
```

## Usage Examples

### 1. Basic Component with RTL

```javascript
import { useRTL } from "../hooks/useRTL";

function BasicComponent() {
  const { isRTL, getRTLClassName } = useRTL();

  return (
    <div className={getRTLClassName("basic-component")}>
      <h2>Title</h2>
      <p>Content goes here</p>
    </div>
  );
}
```

### 2. Form with RTL

```javascript
import { RTLForm, RTLInput, RTLButton } from "../components/RTLProvider";

function ContactForm() {
  return (
    <RTLForm onSubmit={handleSubmit}>
      <div>
        <label>Name:</label>
        <RTLInput type="text" name="name" required />
      </div>
      <div>
        <label>Email:</label>
        <RTLInput type="email" name="email" required />
      </div>
      <RTLButton type="submit">Send</RTLButton>
    </RTLForm>
  );
}
```

### 3. Navigation with RTL

```javascript
import { RTLNavigation, RTLList } from "../components/RTLProvider";

function MainNavigation() {
  return (
    <RTLNavigation>
      <RTLList>
        <li>
          <a href="/">Home</a>
        </li>
        <li>
          <a href="/about">About</a>
        </li>
        <li>
          <a href="/contact">Contact</a>
        </li>
      </RTLList>
    </RTLNavigation>
  );
}
```

### 4. Table with RTL

```javascript
import { RTLTable } from "../components/RTLProvider";

function DataTable({ data }) {
  return (
    <RTLTable>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Phone</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item) => (
          <tr key={item.id}>
            <td>{item.name}</td>
            <td>{item.email}</td>
            <td>{item.phone}</td>
          </tr>
        ))}
      </tbody>
    </RTLTable>
  );
}
```

### 5. Modal with RTL

```javascript
import { RTLModal, RTLButton } from "../components/RTLProvider";

function ConfirmationModal({ isOpen, onClose, onConfirm }) {
  if (!isOpen) return null;

  return (
    <RTLModal className="modal">
      <div className="modal-content">
        <h3>Confirm Action</h3>
        <p>Are you sure you want to proceed?</p>
        <div className="modal-actions">
          <RTLButton onClick={onConfirm}>Yes</RTLButton>
          <RTLButton onClick={onClose}>No</RTLButton>
        </div>
      </div>
    </RTLModal>
  );
}
```

### 6. Responsive RTL Layout

```javascript
import { useRTL } from "../hooks/useRTL";

function ResponsiveLayout() {
  const { getRTLStyle } = useRTL();

  const mobileStyle = getRTLStyle({
    display: "flex",
    flexDirection: "column",
    padding: "1rem",
  });

  const desktopStyle = getRTLStyle({
    display: "grid",
    gridTemplateColumns: "1fr 2fr 1fr",
    gap: "2rem",
  });

  return (
    <div className="responsive-layout">
      <aside className="sidebar">Sidebar</aside>
      <main className="content">Main Content</main>
      <aside className="sidebar">Sidebar</aside>
    </div>
  );
}
```

## Best Practices

### 1. Use RTL Components

Always use RTL components instead of regular HTML elements:

```javascript
// ✅ Good
<RTLInput type="text" />

// ❌ Avoid
<input type="text" />
```

### 2. Use RTL Hooks

Use the provided hooks for RTL functionality:

```javascript
// ✅ Good
const { isRTL, getRTLClassName } = useRTL();

// ❌ Avoid
const isRTL = document.documentElement.dir === "rtl";
```

### 3. Apply RTL Classes

Use RTL CSS classes for styling:

```javascript
// ✅ Good
<div className="rtl-container rtl-card">

// ❌ Avoid
<div style={{ direction: 'rtl' }}>
```

### 4. Handle Text Formatting

Use RTL text utilities for proper formatting:

```javascript
// ✅ Good
const { formatNumber, formatCurrency } = useRTL();
<p>{formatCurrency(99.99)}</p>

// ❌ Avoid
<p>${99.99}</p>
```

### 5. Test Responsive Design

Always test RTL on different screen sizes:

```javascript
// ✅ Good
<div className="rtl-container mobile-rtl tablet-rtl desktop-rtl">

// ❌ Avoid
<div className="rtl-container">
```

## Troubleshooting

### Common Issues

1. **Text not aligning properly**

   - Ensure you're using RTL components
   - Check if RTL classes are applied
   - Verify CSS specificity

2. **Layout breaking on mobile**

   - Use responsive RTL classes
   - Test with different screen sizes
   - Check flexbox/grid properties

3. **Form inputs not working**

   - Use RTL form components
   - Ensure proper input group styling
   - Check validation message alignment

4. **Navigation not working**
   - Use RTL navigation components
   - Check dropdown positioning
   - Verify menu item alignment

### Debug Tools

```javascript
// Check RTL status
const { isRTL, direction } = useRTL();
console.log("RTL Status:", { isRTL, direction });

// Check element classes
const element = document.querySelector(".my-element");
console.log("Element classes:", element.className);

// Check computed styles
const styles = window.getComputedStyle(element);
console.log("Direction:", styles.direction);
console.log("Text align:", styles.textAlign);
```

### Performance Tips

1. **Use CSS classes instead of inline styles**
2. **Minimize DOM queries in hooks**
3. **Use React.memo for RTL components**
4. **Lazy load RTL components when possible**

## Conclusion

The RTL system provides comprehensive support for right-to-left languages and layouts. By following this guide and using the provided components, hooks, and utilities, you can ensure your application works perfectly in RTL mode.

For additional support or questions, refer to the configuration files and utility functions in the codebase.
