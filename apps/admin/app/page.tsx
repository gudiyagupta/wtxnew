"use client"
/* eslint-disable */
import './page.css';
import { Amplify } from 'aws-amplify';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { useRouter } from 'next/navigation';

import awsExports from '../../../src/aws-exports';
Amplify.configure(awsExports);
type AuthCallbackProps = {
  signOut: () => any;
  user: any;
};
export default async function Index() {
  const router =useRouter();
 const components={
  Header() {
    return (
      <>
        <img src='/Images/favicon.png' width={100} alt='logo' className='logo'/>
        <h4 className='text-muted text-center mt-4'>
          World Trade X
        </h4>
      </>
    );
  }
 }
  return (
    <div>
      <div className="wrapper">
        <div className="container">
         <div className='authContainer'> 
        {/* <Authenticator components={components}>
      {({ signOut, user }) => router.push("/dashboard")
      }
    </Authenticator> */}
    <Authenticator components={components}>
        {({ signOut, user }:AuthCallbackProps) => router.push("/dashboard")}
      </Authenticator>
</div>
        </div>
      </div>
    </div>
  );
}