import { AnyCnameRecord } from 'node:dns';
import { ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary';

export interface ActionButtonProps {
  label?: string;
  onClick?: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  disabled?: boolean;
  styles?: any;
  manualclass?: string;
}

export const ActionButton = ({
  label,
  onClick,
  variant = 'primary',
  icon,
  disabled,
  styles,
  manualclass
}: ActionButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`${styles.actionButton} ${styles[`actionButton${variant}`]} ${manualclass}`}
  >
    {icon && <span className={styles.buttonIcon}>{icon}</span>}
    {label}
  </button>
);