
/* eslint-disable */
"use client"
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';

export interface LeftNavProps {
  SideNav: Array<Navdata>
}
interface Navdata {
  pathname: string;
  text: string;
  icon: string
}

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

type SellerProps = {
  name: string
  image: string | null
}


export function LeftNav(props: LeftNavProps) {
  const { SideNav } = props
  const pathname = usePathname();
  // const initialUser: any = localStorage.getItem('present_seller')
  const [seller, setSeller] = useState<SellerProps>()
  const [key, setKey] = useState<number>(Math.random())

  const handelGetSeller = async () => {
    try {
      // if (JSON.parse(initialUser)?.id) {
      //   setKey(Math.random())
      //   let seller = await API.graphql<GraphQLQuery<SellerUsersResponse>>({
      //     query: customGetSeller,
      //     variables: {
      //       id: JSON.parse(initialUser)?.id
      //     }
      //   })
      //   setSeller(seller?.data?.getSeller)
      // }
    } catch (err) {
      console.log(err, 'hello error')
    }
  }

  useEffect(() => {
    handelGetSeller()
  }, [])

  return (
    <section>
      <nav className="navbar-vertical-nav d-none d-xl-block" key={key}>
        <div className="navbar-vertical">
          {/* THIS DIV CONTAINS LOGO */}
          <div className="px-4 py-5 nav-logo-res">
            <a href="/dashboard" className="navbar-brand">
              <img src="https://buy.dev.worldtradex.com/images/Logo2.png" alt="" style={{ width: "16rem" }} />
            </a>
          </div>
          {/* THIS DIV CONTAINS LOGO */}
          <div className="navbar-vertical-content flex-grow-1 simplebar-scrollable-y">
            <div className="simplebar-wrapper" style={{ margin: 0 }}>
              <div className="simplebar-offset" style={{ right: 0, bottom: 0 }}>
                <div className="simplebar-content-wrapper" tabIndex={0} role="region" aria-label="scrollable content" style={{ height: '100%', overflow: 'hidden scroll' }}>
                  <div className="simplebar-content" style={{ padding: 0 }}>
                    <ul className="navbar-nav flex-column" id="sideNavbar">
                      <li className="nav-item mb-3">
                        {(seller?.image && seller?.name) &&
                          <>
                            <div className="px-2 cursor-pointer">
                              <div className="d-flex align-items-center my-2 gap-2">
                                <img src={`${seller?.image}`} alt="seller" className="avatar avatar-md rounded-circle" />
                                <h5 className="mb-2 h6 p-0">{seller?.name}</h5>
                              </div>
                            </div>
                            <hr className="p-0 m-0" />
                          </>
                        }
                      </li>
                      <li className="nav-item ">
                        <Link className={`nav-link  ${pathname == "/dashboard" ? 'active' : ''}`} href="/dashboard">
                          <div className="d-flex align-items-center">
                            <span className="nav-link-icon"><i className="bi bi-house" /></span>
                            <span className="nav-link-text">Dashboard</span>
                          </div>
                        </Link>
                      </li>
                      <li className="nav-item mb-3">
                        <span className="nav-label">Store Managements</span>
                      </li>
                      {
                        SideNav.map((data) =>
                        (
                          <li key={data.pathname} className="nav-item ">
                            <Link className={`nav-link  ${pathname == data.pathname ? 'active' : ''}`} href={data.pathname}>
                              <div className="d-flex align-items-center">
                                <span className="nav-link-icon"> <i className={data?.icon} /></span>
                                <span className="nav-link-text">{data.text}</span>
                              </div>
                            </Link>
                          </li>
                        ))
                      }
                    </ul>
                  </div>
                </div>
              </div>
              {/* <div className="simplebar-placeholder" style={{ width: 279, height: 1066 }} /> */}
            </div>
          </div>
        </div>
      </nav>
    </section>
  );
}

export default LeftNav;
