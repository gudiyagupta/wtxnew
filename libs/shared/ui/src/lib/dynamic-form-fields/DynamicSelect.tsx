'use client';
// third party
import React, { useState, useRef } from 'react';
import { getIn } from 'formik';
import { AlertTriangle, HelpCircle } from 'lucide-react';
import { FieldInputProps, FormikProps } from 'formik';

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface DynamicSelectProps {
  // Basic props
  label?: string;
  name: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string | number;
  defaultValue?: string | number;
  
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
  selectClassName?: string;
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
  
  // Event handlers
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLSelectElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLSelectElement>) => void;
  
  // Additional props
  id?: string;
  [key: string]: any;
}

const DynamicSelect: React.FC<DynamicSelectProps> = ({
  label = '',
  name,
  placeholder = 'Select',
  options = [],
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
  selectClassName = '',
  containerClassName = '',
  labelClassName = '',
  errorClassName = '',
  style,
  labelCol = 'col-4',
  inputCol = 'col-8',
  fullWidth = false,
  disabled = false,
  onChange,
  onBlur,
  onFocus,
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
  
  // Determine if select should show error state
  const hasError = showError && error && touch;
  
  // Create placeholder with label and mandatory symbol
  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    if (!showLabel && label) {
      return `${label}${isRequired ? '*' : ''}`;
    }
    return 'Select';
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
  const selectValue = field 
    ? (field.value ?? '')
    : (value !== undefined ? value : '');
  
  // Build select props
  const selectProps: any = {
    ...restProps,
    id: id || name,
    name: field?.name || name,
    disabled,
    required: isRequired,
    onFocus,
    style: {
      ...(hasError ? {
        borderColor: '#dc3545',
        backgroundColor: '#fff5f5',
        color: '#dc3545'
      } : {}),
      ...(tooltip ? { paddingRight: '40px' } : {}),
      ...style
    },
    className: `form-control ${selectClassName} ${hasError ? 'is-invalid' : ''}`.trim()
  };

  // Handle Formik integration
  if (field) {
    selectProps.value = field.value ?? '';
    selectProps.onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      field.onChange(e);
      if (onChange) {
        onChange(e);
      }
    };
    selectProps.onBlur = (e: React.FocusEvent<HTMLSelectElement>) => {
      if (field.onBlur) {
        field.onBlur(e);
      }
      if (onBlur) {
        onBlur(e);
      }
    };
  } else {
    selectProps.value = selectValue;
    if (onChange) {
      selectProps.onChange = onChange;
    }
    if (onBlur) {
      selectProps.onBlur = onBlur;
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
      
      {/* Select wrapper */}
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
        
        {/* Select field */}
        <div className={tooltip ? 'position-relative' : ''}>
          <select {...selectProps}>
            <option value="" disabled hidden style={{ fontWeight: 400, color: '#9ca3af' }}>
              {getPlaceholder()}
            </option>
            {options.map((option, index) => (
              <option key={index} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          
          {/* Tooltip icon */}
          {tooltip && (
            <div 
              className="position-absolute d-flex align-items-center"
              style={{ 
                right: '30px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                zIndex: 10 
              }}
            >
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
                  <HelpCircle size={18} className="text-dark" style={{ fill: '#1f2933', color: '#fff' }} />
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DynamicSelect;

