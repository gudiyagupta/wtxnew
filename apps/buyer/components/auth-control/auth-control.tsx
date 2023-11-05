'use client';

import { Amplify, Auth } from 'aws-amplify';
import { useEffect, useState } from 'react';
import awsExports from 'src/aws-exports';

awsExports.oauth.domain = 'auth.worldtradex.com';
awsExports.oauth.redirectSignIn = process.env.NX_AUTH_SIGN_IN_REDIRECT || 'http://localhost:4200';
awsExports.oauth.redirectSignOut = process.env.NX_AUTH_SIGN_OUT_REDIRECT || 'http://localhost:4200/';
Amplify.configure(awsExports);

export interface AuthProps { }

function AuthControl(props: AuthProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    Auth.currentUserInfo().then((user: any) => {
      if (user) setIsLoggedIn(true);
    })
  }, [])

  return (
    <div className='btn-hover-box me-4'>
      {
        isLoggedIn ? <>
          <button className='btn btn-dark'>
            Hi, User
          </button>
          <div className='btn-hover-box-dropdown p-5'>
            <div>
              <a href='/' >
                <p className='text-primary'> My WorldTradeX</p>
              </a>
              <a href='/'>
                <p className='text-primary'>My Orders</p>
              </a>
              <a href='/'>
                <p className='text-primary'> Messages</p>
              </a>
              <a href='/'>
                <p className='text-primary'> RFQ</p>
              </a>
              <a href='/'>
                <p className='text-primary'> Favourites</p>
              </a>
              <a href='/profile'>
                <p className='text-primary'> Account</p>
              </a>
            </div>
          </div>
        </> : <a className='btn btn-dark' href='/sign-in'>
          Sign In
        </a>
      }
    </div>
  );
}

export default AuthControl;