'use client'
import { Authenticator } from '@aws-amplify/ui-react';
import 'react-toastify/dist/ReactToastify.css';
import AuthLayout from '../../components/admin-layout/admin-layout';
import { API, Amplify, Auth } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
import { useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';

awsExports.oauth.domain = 'auth.worldtradex.com';
awsExports.oauth.redirectSignIn = process.env.NX_AUTH_SIGN_IN_REDIRECT || 'http://localhost:4200';
awsExports.oauth.redirectSignOut = process.env.NX_AUTH_SIGN_OUT_REDIRECT || 'http://localhost:4200/';

export default function SignIn() {
  Amplify.configure(awsExports);
  const [spinner, showSpinner] = useState(false)

  const handleLogin = async () => {
    showSpinner(true)
    const user = await Auth.currentAuthenticatedUser()
    if (user?.attributes?.sub) {
      try {
        const allSellers: any = await API.graphql<GraphQLQuery<any>>({
          query: sellerUsersByUserId,
          variables: {
            userId: user?.attributes?.sub
          }
        })
        if (allSellers?.data?.sellerUsersByUserId?.items?.length) {
          localStorage.setItem('all_sellers', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items))
          localStorage.setItem('present_seller', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items[0]))
          window.location.href = '/dashboard'
        }
        else {
          console.log('hello logout')
          toast.error('user not authorised')
          Auth.signOut()
          // window.location.href = '/signin'
          showSpinner(false)
        }
      } catch (err) {
        console.log(err)
        showSpinner(false)
      }
    }
  }

  return (
    <section>
      <AuthLayout type='auth'>
        <div className='col-12 col-md-5 col-xl-4 order-md-1 my-5'>
          <div className='text-center'>
            <h1 className='display-4 text-dark mb-3'>Sign in</h1>
            <img src='https://cdn.worldtradex.com/img/logo.png' width={200} alt="" />
            <p className='text-muted mb-5'>Free access to our dashboard.</p>
          </div>
          <Spinner show={spinner}>
            <Authenticator initialState='signIn' className='login'>
              {({ user }) => {
                if (user) {
                  handleLogin()
                }; return <></>
              }}
            </Authenticator>
          </Spinner>
          <div className='text-muted text-center fs-6'>
            Don't have an account yet? <span onClick={() => window.location.href = '/signup'} className='text-blue cursor-pointer fs-6' >Sign up</span>.
          </div>
        </div>
      </AuthLayout>
    </section>
  );
}

const sellerUsersByUserId = /* GraphQL */ `query SellerUsersByUserId(
  $userId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelSellerUserFilterInput
  $limit: Int
  $nextToken: String
) {
  sellerUsersByUserId(
    userId: $userId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      sellerId
      userId
      role
       seller {
        age
        address
        email
        image
        documents
        name
        phone
        profile
        rating
      }
      user {
        email
        id
        deleted
        phone
        photo
        role
        name
      }
      createdAt
      updatedAt
      __typename
    }
    nextToken
    __typename
  }
}
`
