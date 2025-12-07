'use client'

import React from 'react'

interface TransportOption {
  value: string
  label: string
}

interface TransportTypeSelectProps {
  value: string
  onChange: (value: string) => void
  options?: TransportOption[]
  label?: string
  error?: string
  required?: boolean
  tooltipText?: string
}

const TransportTypeSelect: React.FC<TransportTypeSelectProps> = ({
  value,
  onChange,
  options = [
    { value: 'road', label: 'Road Transport' },
    { value: 'air', label: 'Air Transport' },
    { value: 'sea', label: 'Sea Transport' },
    { value: 'rail', label: 'Rail Transport' }
  ],
  label,
  error,
  required = false,
  tooltipText = 'Select the preferred transport type for your shipment'
}) => {
  const [showTooltip, setShowTooltip] = React.useState(false)

  return (
    <div className='rfq-form-field'>
      {label && (
        <label className='rfq-field-label d-flex align-items-center'>
          {label} {required && <span className='text-danger ms-1'>*</span>}
          <div className='position-relative ms-2'>
            <i
              className='bi bi-info-circle'
              style={{ cursor: 'pointer', color: '#666' }}
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            ></i>
            {showTooltip && (
              <div
                className='position-absolute'
                style={{
                  bottom: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: '#333',
                  color: '#fff',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  whiteSpace: 'nowrap',
                  zIndex: 1000,
                  marginBottom: '5px',
                  width: '200px',
                  whiteSpace: 'normal'
                }}
              >
                {tooltipText}
                <div
                  className='position-absolute'
                  style={{
                    top: '100%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    border: '5px solid transparent',
                    borderTopColor: '#333'
                  }}
                ></div>
              </div>
            )}
          </div>
        </label>
      )}
      {error && (
        <div className='rfq-error-message'>
          <i className='bi bi-exclamation-triangle-fill'></i>
          <span>{error}</span>
        </div>
      )}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`rfq-field-input ${error ? 'rfq-field-error' : ''}`}
      >
        <option value=''>Select transport type</option>
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default TransportTypeSelect

