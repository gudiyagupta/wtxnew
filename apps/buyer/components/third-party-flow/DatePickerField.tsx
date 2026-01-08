'use client';

import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Calendar } from 'lucide-react';
import styles from './ArrangeTransport.module.css';

interface DatePickerFieldProps {
  selected: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
}

const DatePickerField: React.FC<DatePickerFieldProps> = ({
  selected,
  onChange,
  placeholder = 'DDMMYY',
  error,
  required = false,
  className = '',
  disabled = false,
}) => {
  return (
    <div className={`${styles.datePickerField} ${className}`}>
      {error && (
        <div className={styles.errorMessage}>
          <span>{error}</span>
        </div>
      )}
      <div className={styles.datePickerBox}>
        <div className={styles.datePickerLabel}>
          Pickup Date
        </div>
        <div className={styles.datePickerDivider}></div>
        <div className={styles.datePickerInputSection}>
          <DatePicker
            selected={selected}
            onChange={onChange}
            placeholderText={placeholder || "Select date"}
            dateFormat="dd/MM/yyyy"
            className={`${styles.dateInput} ${error ? styles.inputError : ''}`}
            wrapperClassName={styles.datePickerWrapperClass}
            disabled={disabled}
            minDate={new Date()}
            calendarStartDay={1}
            popperPlacement="bottom-start"
            popperClassName="react-datepicker-popper-custom"
            shouldCloseOnSelect={true}
            withPortal={false}
            showYearDropdown
            showMonthDropdown
            dropdownMode="select"
          />
          <Calendar 
            size={18} 
            className={styles.calendarIcon}
          />
        </div>
      </div>
    </div>
  );
};

export default DatePickerField;

