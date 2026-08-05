'use client';

import { useMutation } from '@apollo/client';
import { clearAllCookies, clearUserData } from 'apps/seller/utils/functions';
import { LOGOUTFCMTOEKN } from 'apps/seller/graphql/queries';
import { Auth } from 'aws-amplify';
import Cookies from 'js-cookie';
import styles from './Logout.module.css';
import { LOGOUT_ICON } from 'libs/shared/new-rfq/assets';

export default function LogoutBtn() {
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN);

  const handleLogout = async () => {
    // delete fcm token (same as ppd side)
    const id = Cookies.get('FcmTokenId');
    if (id) {
      try {
        await deleteFCMToken({
          variables: {
            deleteUserDeviceId: id,
          },
        });
      } catch (err) {
        // never block logout if the device cleanup fails
        console.log(err);
      }
    } else {
      console.warn('Logout: FcmTokenId cookie missing, skipping DeleteUserDevice');
    }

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
            <img src={LOGOUT_ICON.src} alt="Logout" width={20} height={20} />
            {/* <i className="bi bi-box-arrow-right" /> */}
          </span>
          <span className={styles.logoutText}>Logout</span>
        </div>
      </a>
    </li>
  );
}
