import { ChangeEvent, ReactNode } from 'react';
import { ActionButton, ButtonVariant } from './ui component/rfq-ui';

export interface FilterOption<T extends string> {
  label: string;
  value: T;
}

export interface ToolbarAction {
  label: string;
  onClick: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  disabled?: boolean;
  hidden?: boolean;
  manualclass?: string;
}

export interface RfqToolbarProps<
  StatusValue extends string,
  SortValue extends string,
> {
  styles: Record<string, string>;
  searchValue: string;
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  statusValue: StatusValue;
  onStatusChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  statusOptions: FilterOption<StatusValue>[];
  sortValue: SortValue;
  onSortChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  sortOptions: FilterOption<SortValue>[];
  actionButton?: ToolbarAction;
  placeholder?: string;
  extraFilter?: ReactNode;
}

export const RfqToolbar = <
  StatusValue extends string,
  SortValue extends string,
>({
  styles,
  searchValue,
  onSearchChange,
  statusValue,
  onStatusChange,
  statusOptions,
  sortValue,
  onSortChange,
  sortOptions,
  actionButton,
  placeholder,
  extraFilter,
}: RfqToolbarProps<StatusValue, SortValue>) => (
  <div className={styles.toolbar}>
    <div className={styles.searchField}>
      <SearchIcon className={styles.searchIcon} />
      <input
        type="search"
        placeholder={placeholder || "Search by product name"}
        value={searchValue}
        onChange={onSearchChange}
        className={styles.searchInput}
      />
    </div>

    <div className={styles.selectGroup}>
      <label className={styles.selectWrapper}>
        <select value={statusValue} onChange={onStatusChange} className={styles.select}>
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.selectWrapper}>
        <select value={sortValue} onChange={onSortChange} className={styles.select}>
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {extraFilter}
    </div>

    {actionButton && !actionButton.hidden && (
      <ActionButton
        label={actionButton.label}
        onClick={actionButton.onClick}
        variant={actionButton.variant}
        icon={actionButton.icon}
        disabled={actionButton.disabled}
        styles={styles}
        manualclass={actionButton.manualclass}
      />
    )}
  </div>
);

const SearchIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.65" y2="16.65" />
  </svg>
);

