'use client'
import { Authenticator } from '@aws-amplify/ui-react';
import 'react-toastify/dist/ReactToastify.css';
import AuthLayout from '../../components/admin-layout/admin-layout';


interface SellerUsersResponse {
  sellerUsersByUserId: {
    items: {
      id: string;
      sellerId: string;
      userId: string;
      role?: string;
      createdAt: string;
      updatedAt: string;
      seller: object;
      __typename?: string;
    }[];
    nextToken?: null | string;
  };
}

interface GetSellerUsersResponse {
  getSeller: {
    age: number | null
    address: string
    active: boolean | null
    bank: string
    attributes: string | null
    documents: string | null
    email: string
    name: string
    id: string
    image: string | null
    images: string | null
    products: {
      items: {}[]
    }
    orders: {}[]
  }
}

export default async function SignIn() {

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


const sellerUsersByUserId = /* GraphQL */ `
  query SellerUsersByUserId(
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
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;

const customGetSeller = /* GraphQL */ `
  query GetSeller($id: ID!) {
    getSeller(id: $id) {
       age
    address
    active
    bank
    attributes
    documents
    email
    gender
    name
    id
    image
    images
    products {
      items {
        active
        attributes
        createdAt
        description
        documents
        id
        image
        images
        keywords
        leadTime
        listPrice
        name
        productCategoryId
        productSubCategoryId
        rating
        sellerId
        stock
        taxCategoryId
        taxExempt
        tierPrice
        unitPrice
        unitType
        updatedAt
        verified
        weight
      }
    }
    orders {
      items {
        buyerId
        billingAddress
        changeLog
        code
        createdAt
        deliveryAddress
        deliveryInstructions
        deliveryTotal
        extCarrierId
        extShipmentId
        id
      }
    }
    }
  }
`;
