'use client';

import { clearAllCookies, clearUserData } from 'apps/seller/utils/functions';
import { Auth } from 'aws-amplify';
import styles from './Logout.module.css';

export default function LogoutBtn() {
  const handleLogout = () => {
    Auth.signOut();
    clearUserData();
    window.localStorage.clear();
    window.sessionStorage.clear();
    clearAllCookies();
    window.location.href = '/';
  };

  return (
    <li className={styles.logoutItem}>
      <a className={styles.logoutLink} onClick={handleLogout} role="button">
        <div className={styles.logoutContent}>
          <span className={styles.logoutIcon}>
            <i className="bi bi-box-arrow-right" />
          </span>
          <span className={styles.logoutText}>Logout</span>
        </div>
      </a>
    </li>
  );
}
