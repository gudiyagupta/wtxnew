'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Auth } from 'aws-amplify';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
const items = require('./../../data/admin_menu.json');

const AdminController = () => {
  const pathname = usePathname();

  useEffect(() => {
    handleGetAllSellers()
  }, [])

  const handleGetAllSellers = async () => {
    const user = await Auth.currentAuthenticatedUser()
    if (user?.attributes?.sub) {
      try {
        console.log(user?.attributes?.sub, 'user current')
        const allSellers: any = await API.graphql<GraphQLQuery<any>>({
          query: sellerUsersByUserId,
          variables: {
            userId: user?.attributes?.sub
          }
        })
        if (allSellers?.data?.sellerUsersByUserId?.items?.length) {
          localStorage.setItem('allSellers', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items))
          localStorage.setItem('presentSeller', JSON.stringify(allSellers?.data?.sellerUsersByUserId?.items[0]))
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
    <div className='simplebar-content' style={{ padding: '0px' }}>
      <ul className='navbar-nav flex-column'>
        {
          items && items.map((item: any, index: number) => {
            return (
              <li className='nav-item' key={index}>
                <a className={`nav-link ${item.href == pathname ? 'active' : ''}`} href={item.href}>
                  <div className='d-flex align-items-center'>
                    <span className='nav-link-icon'>
                      <i className={`bi bi-${item.icon}`} />
                    </span>
                    <span className='nav-link-text'>{item.name}</span>
                  </div>
                </a>
              </li>
            )
          })
        }
      </ul>
    </div>
  )
}

export default AdminController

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