'use client'
import { useState, useEffect } from "react"
import Logout from "./logout"
import { storeAllSellers, storePresentSeller } from '@wtx/helper';
import { API, Auth } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import { useDispatch, useSelector } from "react-redux";

const SellerController = () => {
    const dispatch = useDispatch()
    const [spinner, showSpinner] = useState(false)
    const allSellers: any = useSelector((store: any) => store.slice)
    const [presentSeller, setPresentSeller] = useState<any>()

    useEffect(() => {
        setPresentSeller(allSellers?.present_seller)
    }, [])

    const handleGetPresentSeller = async (seller: any) => {
        console.log(seller, 'hello seller')
        try {
            const presentSellerData: any = await API.graphql<GraphQLQuery<any>>({
                query: sellerUsersByUserId,
                variables: {
                    filter: { sellerId: { eq: seller?.sellerId } },
                    userId: seller?.userId
                }
            })
            dispatch(storePresentSeller(presentSellerData?.data?.sellerUsersByUserId?.items[0]))
        } catch (err) {
            console.log(err)
        }
    }

    return (
        <div>
            <ul className='list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0'>
                <li className='dropdown ms-4'>
                    <a href='' role='button' data-bs-toggle='dropdown' aria-expanded='false'>
                        {presentSeller?.seller?.image ?
                            <img src={presentSeller?.seller?.image} width={200} alt='' className='avatar avatar-md rounded-circle' /> :
                            <img src='https://wtx-cdn.s3.amazonaws.com/img/profile.png' width={200} alt='' className='avatar avatar-md rounded-circle' />
                        }
                    </a>
                    <div className='dropdown-menu dropdown-menu-end p-0'>
                        <div className='border-top px-1 py-1'>
                            <div>
                                <ul className='list-unstyled px-2 py-3'>
                                    {
                                        allSellers?.all_sellers?.map((item: any, index: number) => (
                                            <li key={index} className='mb-1'>
                                                <div className='d-flex gap-1 align-items-center cursor-pointer' onClick={() => handleGetPresentSeller(item)}>
                                                    <img src={item?.seller?.image} alt="" width={200} className='avatar avatar-md rounded-circle' />
                                                    <p>{item?.seller?.name}</p>
                                                </div>
                                            </li>
                                        ))
                                    }
                                </ul>
                                <hr className='p-0 m-0' />
                                <ul className='list-unstyled py-3'>
                                    <li>
                                        <a className='dropdown-item' href='/app/profile'>
                                            Profile
                                        </a>
                                    </li>
                                    <Logout />
                                </ul>
                            </div>
                        </div>
                    </div>
                </li>
            </ul>
        </div>
    )
}

export default SellerController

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