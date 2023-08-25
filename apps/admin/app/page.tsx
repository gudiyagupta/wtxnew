"use client"
/* eslint-disable */
import './page.css';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { useRouter } from 'next/navigation';
import { Amplify, Auth } from 'aws-amplify';
import awsExports from '../../../src/aws-exports';


type AuthCallbackProps = {
  signOut: () => any;
  user: any;
};
const components = {
  Header() {
    return (
      <>
        <img src='/Images/favicon.png' width={100} alt='logo' className='logo' />
        <h4 className='text-muted text-center mt-4'>
          World Trade X
        </h4>
      </>
    );
  }
}
export default async function Index() {
Amplify.configure(awsExports);

  const router = useRouter();

  return (
    <div>
      <div className="wrapper">
        <div className="container">
          <div className='authContainer'>
            <Authenticator components={components}>
              {({ signOut, user }) => { router?.push("/dashboard"); return <></> }}
            </Authenticator>
          </div>
        </div>
      </div>
    </div>
  );
}