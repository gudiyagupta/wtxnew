'use client';

import { Auth } from 'aws-amplify';
import Link from 'next/link';
import { useEffect, useState } from 'react';

function AuthControl() {
  const [currentUser, setCurrentUser] = useState<any>()
  const username = currentUser?.email.split('@')[0];


  useEffect(() => {
    getCurrentUser()
  }, [])


  const getCurrentUser = async () => {
    try {
      const user = await Auth.currentAuthenticatedUser()
      if (user?.attributes?.sub) {
        setCurrentUser(user?.attributes)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleLogout = async () => {
    localStorage.clear();
    await Auth.signOut();
    window.location.href = "/";
  }
  

  return (
    <div className='btn-hover-box auth_button'>
      {
        currentUser?.sub ? <>
          <button className='btn btn-dark'>
            Hi, {currentUser?.name ? currentUser?.name : username }
          </button>
          <div className='btn-hover-box-dropdown p-5'>
            <div>
              <Link href="/app/orders">
                <p className="text-primary">My Orders</p>
              </Link>
              <Link href="/app/messages">
                <p className="text-primary"> Messages</p>
              </Link>
              <Link href="/app/profile">
                <p className="text-primary"> Account</p>
              </Link>
              <a onClick={() => handleLogout()}>
                <p className="text-primary"> Logout</p>
              </a>
            </div>
          </div>
        </> :
        <>
          <Link className="btn btn-dark me-3" href="/login">
            Sign In
          </Link>
          <Link className="btn btn-outline-dark" href="/register">
            Sign Up
          </Link>
        </>
      }
    </div>
  );
}

export default AuthControl;
