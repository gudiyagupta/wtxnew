'use client';
import React from 'react';
import clsx from 'clsx';
import Cookies from 'js-cookie';
import styles from './LinkedAccounts.module.css';

interface LinkedAccount {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Inactive';
  token?: string;
  tokenExpiredIn?: string;
  refreshAccessToken?: string;
  refreshTokenExpiresIn?: string;
}

interface LinkedAccountsProps {
  accounts?: LinkedAccount[];
  onAddAccount?: () => void;
  onUnlink?: (email: string) => void;
  onLink?: (account: LinkedAccount) => void;
  onRemovePayxAccount?:any;
  // Only allow linking additional accounts once KYB/KYC is verified.
  canAddAccount?: boolean;
}

const LinkedAccounts: React.FC<LinkedAccountsProps> = ({
  accounts = [],
  onAddAccount,
  onUnlink,
  onLink,
  onRemovePayxAccount,
  canAddAccount = true,
}) => {
  const displayAccounts = accounts;

  return (
    <div className={styles.linkedAccountsCard}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>Linked Accounts</h3>
        {canAddAccount && (
          <button
            type="button"
            className={styles.addButton}
            onClick={onAddAccount}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={16}
              height={16}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              className={styles.plusIcon}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Another Account
          </button>
        )}
      </div>

      <div className={styles.accountsList}>
        {displayAccounts.length > 0 ? (
          displayAccounts.map((account, index) => (
            <div key={account.id} className={styles.accountItem}>
              <div className={styles.accountIcon}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={styles.buildingIcon}
                  aria-hidden="true"
                >
                  <path d="M12 10h.01"></path>
                  <path d="M12 14h.01"></path>
                  <path d="M12 6h.01"></path>
                  <path d="M16 10h.01"></path>
                  <path d="M16 14h.01"></path>
                  <path d="M16 6h.01"></path>
                  <path d="M8 10h.01"></path>
                  <path d="M8 14h.01"></path>
                  <path d="M8 6h.01"></path>
                  <path d="M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
                  <rect x="4" y="2" width="16" height="20" rx="2"></rect>
                </svg>
              </div>
              <div className={styles.accountInfo}>
                <div className={styles.accountName}>{account.name}</div>
                <div className={styles.accountEmail}>{account.email}</div>
              </div>
              <div className={styles.accountActions}>
                <span
                  className={clsx(
                    styles.statusBadge,
                    account.status === 'Active' ? styles.statusActive : styles.statusInactive
                  )}
                >
                  {account.status}
                </span>
                {account.status === 'Active' ? (
                  <button
                    type="button"
                    className={styles.unlinkButton}
                    onClick={() => {
                      Cookies.remove('refreshAccessToken');
                      onUnlink?.(account.email);
                    }}
                  >
                    Unlink
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => onLink?.(account)}
                  >
                    Link
                  </button>
                )}
                  <button
                    type="button"
                    className={styles.unlinkButton}
                    onClick={() => onRemovePayxAccount(index)}
                  >
                    Remove
                  </button>
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <p className={styles.emptyStateTitle}>No Accounts Linked Yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkedAccounts;

