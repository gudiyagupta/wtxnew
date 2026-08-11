'use client';
// third party
import React, { useState, useRef, memo } from 'react';
import { getIn } from 'formik';
import { AlertTriangle, Eye, EyeOff, HelpCircle } from 'lucide-react';
import { FieldInputProps, FormikProps } from 'formik';
import styles from './dynamic-input.module.css';

export interface DynamicInputProps {
  // Basic props
  label?: string;
  name: string;
  type?: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url' | 'search' | 'date' | 'time' | 'datetime-local';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  
  // Formik integration (optional - can be used standalone)
  field?: FieldInputProps<any>;
  form?: FormikProps<any>;
  
  // Display options
  showLabel?: boolean;
  showError?: boolean;
  isRequired?: boolean;
  errorMessage?: string; // Custom error message, defaults to "This is a required field"
  
  // Tooltip
  tooltip?: string | React.ReactNode;

  // Prefix shown inside the field, before the value (e.g. "$").
  // Only rendered once the field has a value, so the placeholder stays intact.
  prefix?: React.ReactNode;

  // Password visibility toggle
  showPasswordToggle?: boolean;
  passwordVisible?: boolean;
  onPasswordToggle?: (visible: boolean) => void;
  
  // Styling
  className?: string;
  inputClassName?: string;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  style?: React.CSSProperties;
  
  // Layout
  labelCol?: string; // Bootstrap column class for label (e.g., "col-4")
  inputCol?: string; // Bootstrap column class for input (e.g., "col-8")
  fullWidth?: boolean; // If true, input takes full width (ignores labelCol/inputCol)
  
  // Functionality
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  maxLength?: number;
  min?: string | number;
  max?: string | number;
  step?: number;
  
  // Event handlers
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onKeyUp?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  
  // Additional props
  id?: string;
  [key: string]: any; // Allow any additional props
}

const DynamicInputComponent = ({
  label = '',
  name,
  type = 'text',
  placeholder = '',
  value,
  defaultValue,
  field,
  form,
  showLabel = false,
  showError = true,
  isRequired = false,
  errorMessage,
  tooltip,
  prefix,
  showPasswordToggle = false,
  passwordVisible: controlledPasswordVisible,
  onPasswordToggle,
  className = '',
  inputClassName = '',
  containerClassName = '',
  labelClassName = '',
  errorClassName = '',
  style,
  labelCol = 'col-4',
  inputCol = 'col-8',
  fullWidth = false,
  disabled = false,
  readOnly = false,
  autoFocus = false,
  autoComplete,
  maxLength,
  min,
  max,
  step,
  onChange,
  onBlur,
  onFocus,
  onKeyDown,
  onKeyUp,
  id,
  ...restProps
}: DynamicInputProps) => {
  // Internal password visibility state (if not controlled)
  const [internalPasswordVisible, setInternalPasswordVisible] = useState(false);
  
  // Tooltip state
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipAbove, setTooltipAbove] = useState(false);
  const tooltipIconRef = useRef<HTMLButtonElement>(null);
  
  // Use controlled or internal password visibility
  const isPasswordType = type === 'password';
  const shouldShowPasswordToggle = isPasswordType && showPasswordToggle;
  const passwordVisible = controlledPasswordVisible !== undefined 
    ? controlledPasswordVisible 
    : internalPasswordVisible;
  
  // Get Formik state if form is provided
  const touch = form && field ? getIn(form.touched, field.name) : false;
  const error = form && field ? getIn(form.errors, field.name) : undefined;
  
  // Determine if input should show error state
  const hasError = showError && error && touch;
  
  // Create placeholder with label and mandatory symbol
  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    if (!showLabel && label) {
      return `${label}${isRequired ? '*' : ''}`;
    }
    if (label && isRequired) {
      return `${label}*`;
    }
    return label || '';
  };
  
  // Handle password toggle
  const handlePasswordToggle = () => {
    const newVisible = !passwordVisible;
    if (onPasswordToggle) {
      onPasswordToggle(newVisible);
    } else {
      setInternalPasswordVisible(newVisible);
    }
  };
  
  // Handle tooltip hover
  const handleTooltipMouseEnter = () => {
    if (!tooltipIconRef.current) return;
    const iconRect = tooltipIconRef.current.getBoundingClientRect();
    const tooltipHeight = 150;
    const spaceBelow = window.innerHeight - iconRect.bottom;
    setTooltipAbove(spaceBelow < tooltipHeight + 16);
    setShowTooltip(true);
  };
  
  const handleTooltipMouseLeave = () => {
    setShowTooltip(false);
  };
  
  // Check if we need to show any icon on the right
  const hasRightIcon = (shouldShowPasswordToggle && !hasError) || tooltip;
  
  // Determine input type (for password toggle)
  const inputType = shouldShowPasswordToggle && passwordVisible ? 'text' : type;
  
  // Get field value (Formik or controlled)
  // If using Formik (field exists), use field.value directly (can be undefined/null/empty string)
  // If standalone, use value prop or empty string
  const inputValue = field 
    ? (field.value ?? '')  // Formik field - use field.value, default to empty string
    : (value !== undefined ? value : '');

  // Only show the prefix once something has been typed, so the placeholder
  // (which usually already spells out the unit) is left as-is when empty.
  const hasPrefix =
    prefix !== undefined &&
    prefix !== null &&
    prefix !== '' &&
    String(inputValue ?? '').trim() !== '';

  // Merge field props with custom handlers
  // Critical: Don't override field's onChange/onBlur/value if field exists - Formik needs these
  const inputProps: any = {
    ...restProps,
    id: id || name,
    name: field?.name || name,
    type: inputType,
    placeholder: getPlaceholder(),
    ...(defaultValue && !field && { defaultValue }),
    disabled,
    readOnly,
    autoFocus,
    autoComplete,
    maxLength,
    min,
    max,
    step,
    onFocus,
    onKeyDown,
    onKeyUp,
    onWheel: type === 'number' 
      ? (e: React.WheelEvent<HTMLInputElement>) => e.currentTarget.blur()
      : undefined,
    style: {
      ...(hasError ? {
        borderColor: '#dc3545',
        backgroundColor: '#fff5f5',
        color: '#dc3545'
      } : {}),
      ...style
    },
    className: `form-control ${inputClassName} ${hasError ? 'is-invalid' : ''} ${hasPrefix ? styles.inputWithPrefix : ''}`.trim()
  };

  // Handle Formik integration
  if (field) {
    // Use Formik's field props directly
    inputProps.value = field.value ?? '';
    inputProps.onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Call Formik's onChange first (this updates Formik state)
      field.onChange(e);
      // Then call custom onChange if provided
      if (onChange) {
        onChange(e);
      }
    };
    inputProps.onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Call Formik's onBlur first
      if (field.onBlur) {
        field.onBlur(e);
      }
      // Then call custom onBlur if provided
      if (onBlur) {
        onBlur(e);
      }
    };
  } else {
    // Standalone mode - use controlled value and custom handlers
    inputProps.value = inputValue;
    if (onChange) {
      inputProps.onChange = onChange;
    }
    if (onBlur) {
      inputProps.onBlur = onBlur;
    }
  }
  
  // Container classes
  const containerClasses = fullWidth 
    ? `position-relative ${containerClassName}`.trim()
    : `row mt-3 ${containerClassName}`.trim();
  
  // Input wrapper classes
  const inputWrapperClasses = fullWidth 
    ? 'w-100'
    : showLabel ? inputCol : 'col-12';
  
  return (
    <div className={containerClasses}>
      {/* Label (if showLabel is true and not fullWidth) */}
      {showLabel && !fullWidth && (
        <div className={labelCol}>
          <label className={`form-label-custom ${labelClassName}`.trim()} htmlFor={id || name}>
            <span className="form-label-custom">
              {label} {isRequired && <span className="text-danger">*</span>}
            </span>
          </label>
        </div>
      )}
      
      {/* Input wrapper */}
      <div className={`${inputWrapperClasses} ${fullWidth ? 'position-relative' : ''}`}>
        {/* Label for fullWidth mode */}
        {showLabel && fullWidth && (
          <label className={`onboarding-label ${labelClassName}`.trim()} htmlFor={id || name}>
            {label}
            {isRequired && <span className="required-indicator">*</span>}
          </label>
        )}
        
        {/* Error message with icon */}
        {hasError && (
          <div 
            className={`d-flex align-items-center mb-1 ${errorClassName}`.trim()} 
            style={{ color: '#dc3545', fontSize: '14px' }}
          >
            <AlertTriangle size={16} className="me-1" style={{ color: '#dc3545' }} />
            <span>{errorMessage || error || 'This is a required field'}</span>
          </div>
        )}
        
        {/* Input field */}
        <div className={hasRightIcon || hasPrefix ? 'position-relative' : ''}>
          {/* Prefix rendered inside the field, ahead of the value */}
          {hasPrefix && (
            <span
              className="position-absolute d-flex align-items-center"
              style={{
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '1rem',
                lineHeight: 1.5,
                fontFamily: 'inherit',
                color: hasError ? '#dc3545' : (inputProps.style?.color ?? 'inherit'),
                pointerEvents: 'none',
                zIndex: 2,
              }}
            >
              {prefix}
            </span>
          )}
          <input
            {...inputProps}
            style={{
              ...inputProps.style,
              ...(hasRightIcon ? { paddingRight: shouldShowPasswordToggle && tooltip ? '70px' : '40px' } : {})
            }}
          />

          {/* Right side icons container */}
          {hasRightIcon && (
            <div 
              className="position-absolute d-flex align-items-center gap-1"
              style={{ 
                right: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                zIndex: 10 
              }}
            >
              {/* Password toggle button */}
              {shouldShowPasswordToggle && !hasError && (
                <button
                  type="button"
                  className="btn p-1 border-0 bg-transparent d-flex align-items-center justify-content-center"
                  onClick={handlePasswordToggle}
                  tabIndex={-1}
                  disabled={disabled}
                  style={{ width: '24px', height: '24px' }}
                >
                  {passwordVisible ? (
                    <Eye size={18} className="text-secondary" />
                  ) : (
                    <EyeOff size={18} className="text-secondary" />
                  )}
                </button>
              )}
              
              {/* Tooltip icon */}
              {tooltip && (
                <div className="position-relative">
                  <button
                    ref={tooltipIconRef}
                    type="button"
                    className="btn p-0 border-0 bg-transparent d-flex align-items-center justify-content-center"
                    onMouseEnter={handleTooltipMouseEnter}
                    onMouseLeave={handleTooltipMouseLeave}
                    onClick={(e) => e.preventDefault()}
                    tabIndex={-1}
                    style={{ width: '24px', height: '24px' }}
                  >
                    <HelpCircle size={18} className="text-white" style={{ fill: '#1f2933', color: '#fff' }} />
                  </button>
                  
                  {/* Tooltip content */}
                  {showTooltip && (
                    <div
                      className="position-absolute bg-white border rounded shadow-sm p-2"
                      style={{
                        right: 0,
                        [tooltipAbove ? 'bottom' : 'top']: '100%',
                        marginTop: tooltipAbove ? 0 : '8px',
                        marginBottom: tooltipAbove ? '8px' : 0,
                        minWidth: '200px',
                        maxWidth: '280px',
                        fontSize: '13px',
                        color: '#5b6475',
                        zIndex: 1000,
                        lineHeight: '1.4',
                      }}
                    >
                      {tooltip}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DynamicInputComponent;
