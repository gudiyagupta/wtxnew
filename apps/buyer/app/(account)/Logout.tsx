import React from 'react'
import { Auth } from 'aws-amplify';

const Logout = () => {

    const handleLogout = async () => {
        await Auth.signOut();
        window.location.href = "/";
      }
    

  return (
    <li className="nav-item">
    <button className="nav-link " onClick={() => handleLogout()}>
      <i className="feather-icon icon-log-out me-2"></i>Log out
    </button>
  </li>
  )
}

export default Logout