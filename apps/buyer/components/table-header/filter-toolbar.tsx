'use client';

import { ChangeEvent, FormEvent, ReactNode } from 'react';

type DropdownOptionValue = string | number | readonly string[];

export interface FilterToolbarOption {
  label: string;
  value: DropdownOptionValue;
  disabled?: boolean;
}

export interface FilterToolbarDropdown {
  id?: string;
  /**
   * Optional helper label rendered above the dropdown on all viewports.
   * Useful when multiple dropdowns are present to add clarity.
   */
  label?: ReactNode;
  /**
   * Placeholder text rendered as the first option. When provided the select
   * value defaults to an empty string.
   */
  placeholder?: string;
  /**
   * Current value of the dropdown. Falls back to an empty string to keep the
   * select controlled.
   */
  value?: DropdownOptionValue;
  /**
   * Custom class name applied to the select element wrapper.
   */
  className?: string;
  /**
   * Optional width hint. Consumers can pass classes such as `w-100` or `w-auto`
   * to adapt layout per breakpoint.
   */
  widthClassName?: string;
  /**
   * Available options for the dropdown.
   */
  options: FilterToolbarOption[];
  /**
   * Change handler fired when the select value updates.
   */
  onChange?: (value: DropdownOptionValue, event: ChangeEvent<HTMLSelectElement>) => void;
}

export interface FilterToolbarSearchConfig {
  placeholder?: string;
  value?: string;
  className?: string;
  widthClassName?: string;
  isDisabled?: boolean;
  hideIcon?: boolean;
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (value: string, event: FormEvent<HTMLFormElement>) => void;
}

export interface FilterToolbarProps {
  className?: string;
  searchConfig?: FilterToolbarSearchConfig;
  dropdowns?: FilterToolbarDropdown[];
  /**
   * Render additional custom elements before the search input.
   * Useful for buttons, tabs etc.
   */
  prefix?: ReactNode;
  /**
   * Render additional custom elements after the dropdown list.
   */
  suffix?: ReactNode;
}

export const FilterToolbar = ({
  className = '',
  searchConfig,
  dropdowns = [],
  prefix,
  suffix,
}: FilterToolbarProps) => {
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (searchConfig?.onChange) {
      searchConfig.onChange(event.target.value, event);
    }
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (searchConfig?.onSubmit) {
      searchConfig.onSubmit(searchConfig.value ?? '', event);
    }
  };

  return (
    <div
      className={[
        'filter-toolbar d-flex flex-column flex-md-row flex-wrap align-items-stretch gap-2 gap-md-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {prefix && <div className="filter-toolbar__prefix d-flex align-items-center">{prefix}</div>}

      {searchConfig && (
        <form
          className={[
            'filter-toolbar__search position-relative flex-grow-1',
            searchConfig.widthClassName ?? 'min-w-0',
            searchConfig.className ?? '',
          ]
            .filter(Boolean)
            .join(' ')}
          role="search"
          onSubmit={handleSearchSubmit}
        >
          {!searchConfig.hideIcon && (
            <span className="filter-toolbar__search-icon position-absolute top-50 translate-middle-y ms-3">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
              >
                <path
                  d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.71.71l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z"
                  fill="currentColor"
                />
              </svg>
            </span>
          )}
          <input
            type="search"
            className={[
              'form-control',
              searchConfig.hideIcon ? '' : 'ps-8',
              searchConfig.isDisabled ? 'disabled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            placeholder={searchConfig.placeholder ?? 'Search'}
            aria-label={searchConfig.placeholder ?? 'Search'}
            value={searchConfig.value ?? ''}
            onChange={handleSearchChange}
            disabled={searchConfig.isDisabled}
          />
        </form>
      )}

      {dropdowns.map(
        (
          { id, label, placeholder, value, options, onChange, className: dropdownClassName, widthClassName },
          index,
        ) => (
          <div
            key={id ?? `${placeholder ?? 'dropdown'}-${index}`}
            className={[
              'filter-toolbar__dropdown d-flex flex-column flex-md-row align-items-stretch',
              widthClassName ?? '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {label && <div className="filter-toolbar__dropdown-label mb-1 mb-md-0 me-md-2">{label}</div>}
            <select
              className={[
                'form-select',
                'flex-grow-1 flex-md-grow-0',
                dropdownClassName ?? '',
              ]
                .filter(Boolean)
                .join(' ')}
              value={value ?? ''}
              onChange={(event) => onChange?.(event.target.value, event)}
            >
              {placeholder !== undefined && (
                <option value="" disabled={false}>
                  {placeholder}
                </option>
              )}
              {options.map((option) => (
                <option key={String(option.value)} value={option.value} disabled={option.disabled}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ),
      )}

      {suffix && <div className="filter-toolbar__suffix d-flex align-items-center">{suffix}</div>}
    </div>
  );
};

export default FilterToolbar;

