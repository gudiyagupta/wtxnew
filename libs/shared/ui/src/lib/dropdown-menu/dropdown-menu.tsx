'use client';

import React, { useState, useRef, useEffect } from 'react';
import styles from './dropdown-menu.module.css';

export interface DropdownMenuItem {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
}

export interface DropdownMenuProps {
  items: DropdownMenuItem[];
  trigger?: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  items,
  trigger,
  align = 'right',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleItemClick = (item: DropdownMenuItem) => {
    if (!item.disabled) {
      item.onClick();
      setIsOpen(false);
    }
  };

  const defaultTrigger = (
    <button
      type="button"
      className={styles.menuButton}
      onClick={handleToggle}
      aria-label="Open menu"
      aria-expanded={isOpen}
    >
      <div className={styles.menuDots}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
    </button>
  );

  return (
    <div ref={dropdownRef} className={`${styles.dropdown} ${className}`}>
      {trigger ? (
        <div onClick={handleToggle} style={{ cursor: 'pointer' }}>
          {trigger}
        </div>
      ) : (
        defaultTrigger
      )}
      {isOpen && (
        <div className={`${styles.dropdownMenu} ${styles[align]}`}>
          {items.map((item, index) => (
            <button
              key={index}
              type="button"
              className={`${styles.dropdownItem} ${item.danger ? styles.danger : ''} ${item.disabled ? styles.disabled : ''}`}
              onClick={() => handleItemClick(item)}
              disabled={item.disabled}
            >
              {item.icon && <span className={styles.icon}>{item.icon}</span>}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

