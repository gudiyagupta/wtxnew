'use client';
// third party
import React, { useState } from 'react';
import { getIn } from 'formik';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { FieldInputProps, FormikProps } from 'formik';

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
  ref?: React.Ref<HTMLInputElement>;
  [key: string]: any; // Allow any additional props
}

const DynamicInput: React.FC<DynamicInputProps> = ({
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
}) => {
  // Internal password visibility state (if not controlled)
  const [internalPasswordVisible, setInternalPasswordVisible] = useState(false);
  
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
  
  // Determine input type (for password toggle)
  const inputType = shouldShowPasswordToggle && passwordVisible ? 'text' : type;
  
  // Get field value (Formik or controlled)
  // If using Formik (field exists), use field.value directly (can be undefined/null/empty string)
  // If standalone, use value prop or empty string
  const inputValue = field 
    ? (field.value ?? '')  // Formik field - use field.value, default to empty string
    : (value !== undefined ? value : '');
  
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
    className: `form-control ${inputClassName} ${hasError ? 'is-invalid' : ''}`.trim()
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
      {/* Label (if showLabel is true) */}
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
        <div className={shouldShowPasswordToggle && !hasError ? 'position-relative' : ''}>
          <input {...inputProps} />
          
          {/* Password toggle button - hidden when error is shown */}
          {shouldShowPasswordToggle && !hasError && (
            <button
              type="button"
              className="btn position-absolute end-0 top-50 translate-middle-y p-2 border-0 bg-transparent"
              onClick={handlePasswordToggle}
              tabIndex={-1}
              style={{ 
                zIndex: 10, 
                right: '12px',
                transform: 'translateY(-50%)'
              }}
              disabled={disabled}
            >
              {passwordVisible ? (
                <EyeOff size={18} className="text-secondary" />
              ) : (
                <Eye size={18} className="text-secondary" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DynamicInput;

