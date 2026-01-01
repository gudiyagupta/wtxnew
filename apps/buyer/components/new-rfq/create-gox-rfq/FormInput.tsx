'use client'

import React from 'react'

interface FormInputProps {
  label?: string
  name: string
  placeholder?: string
  error?: string
  required?: boolean
  type?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void
  className?: string
  disabled?: boolean
}

const FormInput: React.FC<FormInputProps> = ({
  label,
  name,
  placeholder,
  error,
  required = false,
  type = 'text',
  value,
  onChange,
  onBlur,
  className = '',
  disabled = false
}) => {
  return (
    <div className={`rfq-form-field ${className}`}>
      {label && (
        <label htmlFor={name} className='rfq-field-label'>
          {label} {required && <span className='text-danger'>*</span>}
        </label>
      )}
      {error && (
        <div className='rfq-error-message'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
      <input
        type={type}
        id={name}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        className={`rfq-field-input ${error ? 'rfq-field-error' : ''}`}
        disabled={disabled}
      />
    </div>
  )
}

export default FormInput

