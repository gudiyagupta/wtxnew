'use client';

import { clearAllCookies,clearUserData } from 'apps/buyer/utils/functions';
import { Auth } from 'aws-amplify';
import styles from './Logout.module.css';
import { LOGOUT_ICON } from 'libs/shared/new-rfq/assets';

export default function LogoutBtn() {
  const handleLogout = () => {  
    const keysToKeep = ["kycCompleted"];  
    Object.keys(localStorage).forEach((key) => {
      if (!keysToKeep.includes(key)) {
        localStorage.removeItem(key);
      }
    });
    Auth.signOut();
    clearUserData();

    window.sessionStorage.clear();
    clearAllCookies();
    window.location.href = '/';
  };

  return (
    <li className={styles.logoutItem}>
      <a className={styles.logoutLink} onClick={handleLogout} role="button">
        <div className={styles.logoutContent}>
          <span className={styles.logoutIcon}>
            <img src={LOGOUT_ICON.src} alt="Logout" width={20} height={20} />
            {/* <i className="bi bi-box-arrow-right" /> */}
          </span>
          <span className={styles.logoutText}>Logout</span>
        </div>
      </a>
    </li>
  );
}
