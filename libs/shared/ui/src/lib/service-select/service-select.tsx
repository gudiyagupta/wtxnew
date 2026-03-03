'use client';

import styles from './service-select.module.css';

export type ServiceSelectOption = {
  id: string;
  title: string;
};

type ServiceSelectProps = {
  options: ServiceSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export const ServiceSelect = ({
  options,
  value,
  onChange,
  placeholder = 'Select Service',
  disabled,
}: ServiceSelectProps) => {
  return (
    <select
      className={styles.select}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.title}
        </option>
      ))}
    </select>
  );
};
