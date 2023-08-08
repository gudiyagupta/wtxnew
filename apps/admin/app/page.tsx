"use client"
import './page.css';
import { Amplify } from 'aws-amplify';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

import awsExports from '../../../src/aws-exports';
Amplify.configure(awsExports);
export default async function Index() {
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
        <Authenticator components={components}>
      {({ signOut, user }) => (
        <main>
          <h1>Hello {user?.username}</h1>
          <button onClick={signOut}>Sign out</button>
        </main>
      )}
    </Authenticator>
</div>


        </div>
      </div>
    </div>
  );
}