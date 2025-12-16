'use client';
// third party
import React, { useState, useRef } from 'react';
import { getIn } from 'formik';
import { AlertTriangle, HelpCircle } from 'lucide-react';
import { FieldInputProps, FormikProps } from 'formik';

export interface DynamicTextareaProps {
  // Basic props
  label?: string;
  name: string;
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
  errorMessage?: string;
  
  // Tooltip
  tooltip?: string | React.ReactNode;
  
  // Styling
  className?: string;
  textareaClassName?: string;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  style?: React.CSSProperties;
  
  // Layout
  labelCol?: string;
  inputCol?: string;
  fullWidth?: boolean;
  
  // Functionality
  disabled?: boolean;
  readOnly?: boolean;
  rows?: number;
  maxLength?: number;
  
  // Event handlers
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  
  // Additional props
  id?: string;
  [key: string]: any;
}

const DynamicTextarea: React.FC<DynamicTextareaProps> = ({
  label = '',
  name,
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
  className = '',
  textareaClassName = '',
  containerClassName = '',
  labelClassName = '',
  errorClassName = '',
  style,
  labelCol = 'col-4',
  inputCol = 'col-8',
  fullWidth = false,
  disabled = false,
  readOnly = false,
  rows = 3,
  maxLength,
  onChange,
  onBlur,
  onFocus,
  onKeyDown,
  id,
  ...restProps
}) => {
  // Tooltip state
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipAbove, setTooltipAbove] = useState(false);
  const tooltipIconRef = useRef<HTMLButtonElement>(null);
  
  // Get Formik state if form is provided
  const touch = form && field ? getIn(form.touched, field.name) : false;
  const error = form && field ? getIn(form.errors, field.name) : undefined;
  
  // Determine if textarea should show error state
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
  
  // Get field value
  const textareaValue = field 
    ? (field.value ?? '')
    : (value !== undefined ? value : '');
  
  // Build textarea props
  const textareaProps: any = {
    ...restProps,
    id: id || name,
    name: field?.name || name,
    placeholder: getPlaceholder(),
    disabled,
    readOnly,
    rows,
    maxLength,
    onFocus,
    onKeyDown,
    style: {
      ...(hasError ? {
        borderColor: '#dc3545',
        backgroundColor: '#fff5f5',
        color: '#dc3545'
      } : {}),
      ...style
    },
    className: `form-control ${textareaClassName} ${hasError ? 'is-invalid' : ''}`.trim()
  };

  // Handle Formik integration
  if (field) {
    textareaProps.value = field.value ?? '';
    textareaProps.onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      field.onChange(e);
      if (onChange) {
        onChange(e);
      }
    };
    textareaProps.onBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      if (field.onBlur) {
        field.onBlur(e);
      }
      if (onBlur) {
        onBlur(e);
      }
    };
  } else {
    textareaProps.value = textareaValue;
    if (onChange) {
      textareaProps.onChange = onChange;
    }
    if (onBlur) {
      textareaProps.onBlur = onBlur;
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
      
      {/* Textarea wrapper */}
      <div className={`${inputWrapperClasses} ${fullWidth ? 'position-relative' : ''}`}>
        {/* Label with tooltip for fullWidth */}
        {showLabel && fullWidth && (
          <div className="d-flex align-items-center mb-1">
            <label className={`onboarding-label mb-0 ${labelClassName}`.trim()} htmlFor={id || name}>
              {label}
              {isRequired && <span className="required-indicator">*</span>}
            </label>
            {tooltip && (
              <div className="position-relative ms-2">
                <button
                  ref={tooltipIconRef}
                  type="button"
                  className="btn p-0 border-0 bg-transparent d-flex align-items-center justify-content-center"
                  onMouseEnter={handleTooltipMouseEnter}
                  onMouseLeave={handleTooltipMouseLeave}
                  onClick={(e) => e.preventDefault()}
                  tabIndex={-1}
                  style={{ width: '20px', height: '20px' }}
                >
                  <HelpCircle size={16} className="text-dark" style={{ fill: '#1f2933', color: '#fff' }} />
                </button>
                
                {/* Tooltip content */}
                {showTooltip && (
                  <div
                    className="position-absolute bg-white border rounded shadow-sm p-2"
                    style={{
                      left: 0,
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
        
        {/* Textarea field */}
        <textarea {...textareaProps} />
      </div>
    </div>
  );
};

export default DynamicTextarea;

