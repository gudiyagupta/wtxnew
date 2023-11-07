'use client';
/* eslint-disable*/
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Categories from "../../data/categories.json"
import { Modal, Spinner } from '@wtx/shared/ui'
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
const onboarding = require('../../data/onboarding.json')
const page = () => {
  return (
    <div className="row">
    <div className="col-md-6 offset-md-3">
      <Authenticator initialState='signUp'>
        {
          ({ signOut, user }) => {
            if (user) {
              console.log('user', user)
            }
            return <>

            </>
          }
        }
      </Authenticator>
    </div>
  </div>
  )
}

export default page