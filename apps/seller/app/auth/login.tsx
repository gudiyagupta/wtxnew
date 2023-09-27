"use client"
/* eslint-disable */
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { API, Amplify, Auth } from 'aws-amplify';
import awsExports from 'src/aws-exports';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GraphQLQuery } from '@aws-amplify/api';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer, toast } from 'react-toastify';
import { useState } from 'react';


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
        seller {
        id
        name
        image
      }
        __typename
      }
      nextToken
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

export default async function LogIn() {
    Amplify.configure(awsExports);
    const router = useRouter()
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
        },
        Footer() {
            return (
                <p className='text-center'>Don't have any Restaurents?<Link href='/register' className='text-primary'> Create Restaurent</Link></p>
            );
        },
    }

    const handelLogin = async (user: any) => {
        try {
            let sellerUser = await API.graphql<GraphQLQuery<SellerUsersResponse>>({
                query: sellerUsersByUserId,
                variables: {
                    userId: user?.attributes?.sub
                }
            })
            if (sellerUser?.data?.sellerUsersByUserId?.items?.length ?? 0 > 0) {
                localStorage.setItem('all_sellers', JSON.stringify(sellerUser?.data?.sellerUsersByUserId?.items))
                let sellerData = await API.graphql<GraphQLQuery<GetSellerUsersResponse>>({
                    query: customGetSeller,
                    variables: {
                        id: sellerUser?.data?.sellerUsersByUserId?.items[0]?.sellerId
                    }
                })
                localStorage.setItem('present_seller', JSON.stringify(sellerData?.data?.getSeller))
                router.push('/dashboard')
            } else {
                Auth.signOut()
                toast.error('User Not Authorised')
            }
        } catch (err) {
            console.log(err)
        }
    }

    return (
        <div className="wrapper">
            <div className="container">
                <div className='authContainer'>
                    <ToastContainer />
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
    );
}