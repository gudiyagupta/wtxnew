'use client';

import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Clock } from 'lucide-react';
import styles from './ArrangeTransport.module.css';

interface TimePickerFieldProps {
  label?: string;
  selected: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
  isInline?: boolean;
}

const TimePickerField: React.FC<TimePickerFieldProps> = ({
  label,
  selected,
  onChange,
  placeholder = 'Select time',
  error,
  required = false,
  className = '',
  disabled = false,
  isInline = false,
}) => {
  if (isInline) {
    return (
      <div className={`${styles.timePickerInline} ${className}`}>
        <DatePicker
          selected={selected}
          onChange={onChange}
          showTimeSelect
          showTimeSelectOnly
          timeIntervals={15}
          timeCaption="Time"
          dateFormat="h:mm aa"
          placeholderText={placeholder}
          className={`${styles.timeInputInline} ${error ? styles.inputError : ''}`}
          wrapperClassName={styles.timePickerWrapperClassInline}
          disabled={disabled}
          popperPlacement="bottom-start"
          popperClassName="react-datepicker-popper-custom"
          withPortal={false}
        />
        <Clock size={16} className={styles.clockIconInline} />
      </div>
    );
  }

  return (
    <div className={`${styles.timePickerField} ${className}`}>
      {error && (
        <div className={styles.errorMessage}>
          <span>{error}</span>
        </div>
      )}
      <div className={styles.timePickerWrapper}>
        <DatePicker
          selected={selected}
          onChange={onChange}
          showTimeSelect
          showTimeSelectOnly
          timeIntervals={15}
          timeCaption="Time"
          dateFormat="h:mm aa"
          placeholderText={placeholder}
          className={`${styles.timeInput} ${error ? styles.inputError : ''}`}
          wrapperClassName={styles.timePickerWrapperClass}
          disabled={disabled}
          popperPlacement="bottom-start"
          popperClassName="react-datepicker-popper-custom"
          withPortal={false}
        />
        <Clock size={18} className={styles.clockIcon} />
      </div>
    </div>
  );
};

export default TimePickerField;

