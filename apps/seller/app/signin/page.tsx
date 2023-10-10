'use client'

import { Authenticator } from '@aws-amplify/ui-react';
import PublicLayout from 'apps/seller/components/public-layout/public-layout';
import Link from 'next/link';

/* eslint-disable-next-line */
export interface SigninProps { }

export function Signin(props: SigninProps) {

  const components = {
    Header() {
      return (
        <>
          <img src='/img/favicon.png' width={100} alt='logo' className='logo' />
          <h4 className='text-muted text-center mt-4'>
            World Trade X
          </h4>
        </>
      );
    },
    Footer() {
      return (
        <p className='text-center'>Don't have an Account?
          <Link href='/signup' className='text-primary'>Create Seller Profile</Link>
        </p>
      );
    },
  }

  const handelLogin = async (user: any) => {

  }

  return (
    <PublicLayout>
      <div className='wrapper'>
        <div className='container'>
          <div className='authContainer'>
            <Authenticator components={components}>
              {({ user }) => {
                if (user) {
                  handelLogin(user)
                }; return <></>
              }}
            </Authenticator>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export default Signin;
