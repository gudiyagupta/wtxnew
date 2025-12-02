'use client';

import { clearAllCookies, clearUserData } from 'apps/seller/utils/functions';
import { Auth } from 'aws-amplify';
import Cookies from 'js-cookie';

export default function LogoutBtn() {
  return (
    <li
      className="nav-item cursor-pointer"
      onClick={() => {
        Auth.signOut();
        clearUserData();
        window.localStorage.clear();
        window.sessionStorage.clear();
        clearAllCookies();
        window.location.href = '/';
      }}
    >
      <a className="nav-link">
        <div className="d-flex align-items-center">
          <span className="nav-link-icon">
            <i className="bi bi-box-arrow-left" />
          </span>
          <span className="nav-link-text">Logout</span>
        </div>
      </a>
    </li>
  );
}
