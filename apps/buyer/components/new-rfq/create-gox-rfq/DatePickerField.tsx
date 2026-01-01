'use client'

import React from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import moment from 'moment'

interface DatePickerFieldProps {
  label?: string
  selected: Date | null
  onChange: (date: Date | null) => void
  placeholder?: string
  error?: string
  required?: boolean
  minDate?: Date | null
  className?: string
  disabled?: boolean
}

const DatePickerField: React.FC<DatePickerFieldProps> = ({
  label,
  selected,
  onChange,
  placeholder = 'DDMMYY',
  error,
  required = false,
  minDate = null,
  className = '',
  disabled = false
}) => {
  const formatDate = (date: Date | null): string => {
    if (!date) return ''
    return moment(date).format('DDMMYY')
  }

  return (
    <div className={`rfq-form-field ${className}`}>
      {label && (
        <label className='rfq-field-label'>
          {label} {required && <span className='text-danger'>*</span>}
        </label>
      )}
      {error && (
        <div className='rfq-error-message'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
      <div className='position-relative'>
        <DatePicker
          selected={selected}
          onChange={onChange}
          placeholderText={placeholder}
          dateFormat='dd/MM/yyyy'
          minDate={minDate || undefined}
          className={`rfq-field-input ${error ? 'rfq-field-error' : ''}`}
          wrapperClassName='w-100'
          disabled={disabled}
        />
        <i
          className='bi bi-calendar3 position-absolute'
          style={{
            right: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: '#666'
          }}
        ></i>
      </div>
    </div>
  )
}

export default DatePickerField

