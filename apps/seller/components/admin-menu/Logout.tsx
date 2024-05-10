'use client';

import { Auth } from 'aws-amplify';
import logoutWhite from "../../assets/logoutWhite.png"
import logout from "../../assets/logout.png"
import { useState } from 'react';

export default function LogoutBtn() {
  const [logoutToggle, setLogoutToggle] = useState(false)
  return (
    <li
      className="nav-item cursor-pointer logout-head"
      // onClick={() => {
      //   Auth.signOut();
      //   window.localStorage.clear();
      //   window.location.href = '/';
      // }}
    >
      <a className="nav-link logout-btn">
        <div className="d-flex align-items-center">
          <span className="nav-link-icon">
            {/* <i className="bi bi-box-arrow-left" /> */}
            <img
              src={logoutToggle ? logoutWhite.src : logout.src }
            />
          </span>
          <span
           className={`nav-link-text log-text ${
            logoutToggle === true && 'menu-active'
          }`}
          style={{color:"red"}}
           onClick={() => setLogoutToggle(true)}>Logout</span>

          {/* <span className="nav-link-text logout" onClick={() => setLogoutToggle(true)}>Logout</span> */}
        </div>
      </a>
    </li>
  );
}
