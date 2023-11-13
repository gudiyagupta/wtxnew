'use client'
import { Authenticator } from '@aws-amplify/ui-react';
import 'react-toastify/dist/ReactToastify.css';
import AuthLayout from '../../components/admin-layout/admin-layout';
import { API, Amplify, Auth } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import { GraphQLQuery } from '@aws-amplify/api';
import { toast } from 'react-toastify';

export default function SignIn() {
  Amplify.configure(awsExports);

  const handleLogin = async () => {
    const user = await Auth.currentAuthenticatedUser()
    if (user?.attributes?.sub) {
      try {
        const allSellers: any = await API.graphql<GraphQLQuery<any>>({
          query: sellerUsersByUserId,
          variables: {
            userId: user?.attributes?.sub
          }
        })
        console.log(allSellers?.data,'kahsjhfbkasdfgagbsdfkadbgkdabg')
        if (allSellers?.data?.sellerUsersByUserId?.items?.length) {
          localStorage.setItem('all_sellers', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items))
          localStorage.setItem('present_seller', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items[0]))
        }
        else {
          toast.warning('user not authorised')
          Auth.signOut()
          window.location.href = '/signin'
        }
      } catch (err) {
        console.log(err)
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
          <Authenticator initialState='signIn' className='login'>
            {({ user }) => {
              if (user) {
                handleLogin()
                window.location.href = '/dashboard'
              }; return <></>
            }}
          </Authenticator>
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
