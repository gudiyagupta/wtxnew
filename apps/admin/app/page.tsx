"use client"

import { Authenticator } from '@aws-amplify/ui-react';
import React from 'react';
import '@aws-amplify/ui-react/styles.css';
import { Amplify, Auth } from "aws-amplify";
import awsConfig from "../../../src/aws-exports";
export default async function Index(){

  Amplify.configure(awsConfig);
  Auth.configure(awsConfig);
  const components = {
    Header() {
      return (
        <>
          <h6 className='display-4 text-center'>Sign In</h6>
          <p className='text-muted text-center'>
            World Trade X
          </p>
        </>
      );
    },
  }

  return (
    <div className='container-fluid'>
      <div className='row justify-content-center'>
        <div className='col-12 col-md-5 col-lg-6 col-xl-4 px-xl-6 my-5 align-self-center'>
          <Authenticator hideSignUp={true} components={components} className='handlenew'>
            {/* {({ signOut, user }) => router.push('/dashboard')} */}
          </Authenticator>
        </div>
        <div className='col-12 col-md-7 col-lg-6 col-xl-8 d-none d-lg-block'>
          <div className='bg-cover h-100 min-vh-100 mt-n1 me-n3' style={{ backgroundImage: 'url(/img/login-cover.jpg)' }} />
        </div>
      </div>
    </div>
  )
}
 
