"use client"

import './login.css';
import { Amplify } from 'aws-amplify';
import { useRouter } from 'next/navigation'

import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import Link from 'next/link';


/* eslint-disable-next-line */
// export interface LoginProps {}



const components = {
  Header() {
    return (
      <>
        <h1 className='display-4 text-center'>Login</h1>
        <p className='text-muted text-center'>
     Word Trade X-Admin
        </p>
      </>
    );
  },
 
}


export function Login() {
  // const router = useRouter()
  return (
    <div className='container mt-5 h-100'>
         <div className="row h-100">
          <div className="col-lg-6 mx-auto h-100">
          <Authenticator hideSignUp={true} components={components} className='handlenew'>
        {({ user }) => (
          <div>
            {/* {console.log('user', user)} */}
            {/* Other JSX elements can be added here */}
          </div>
        )}
      </Authenticator>
          </div>
         </div>
    </div>
  );
}

export default Login;
