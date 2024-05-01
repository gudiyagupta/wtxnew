'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Auth } from 'aws-amplify';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import messageIcon from '../../assets/messageIcon.png';
import notsIconDot from '../../assets/messageIconDot.png';

const SellerController = () => {
  const [seller, setSeller] = useState<any>({});
  const [sellers, setSellers] = useState<any>({});
  const [user, setUser] = useState<any>({});

  // useEffect(() => {
  //     try {
  //         if (typeof window !== 'undefined' && window.localStorage) {
  //             let currentSellerId = JSON.parse(window.localStorage.getItem("seller") || '');
  //             let allSellers = JSON.parse(window.localStorage.getItem("sellers") || '');
  //             setSeller(currentSellerId)
  //             setSellers(allSellers)
  //         } else {
  //             console.log("not avaialable");
  //         }
  //         getUserInfo()
  //     } catch (error) {
  //         window.location.href = "/"
  //       console.log(error)
  //     }
  // }, [])

  async function getUserInfo() {
    try {
      let user: any = await Auth.currentAuthenticatedUser();
      const currentUser = await API.graphql<GraphQLQuery<any>>({
        query: customGetUser,
        variables: {
          id: user?.attributes?.sub,
        },
      });
      setUser(currentUser?.data?.getUser);
    } catch (error) {
      console.log(error);
      window.location.href = '/';
    }
  }

  const handleGetPresentSeller = async (data: any) => {
    try {
      const presentSellerData: any = await API.graphql<GraphQLQuery<any>>({
        query: sellerUsersByUserId,
        variables: {
          filter: { sellerId: { eq: data?.sellerId } },
          userId: seller?.userId,
        },
      });
      localStorage.setItem(
        'seller',
        JSON.stringify(presentSellerData?.data?.sellerUsersByUserId?.items[0])
      );
      window.location.reload();
    } catch (err) {
      console.log(err);
    }
  };

  const handleLogout = async () => {
    localStorage.clear();
    // await Auth.signOut();
    window.location.href = '/login';
  };

  return (
    <div>
      <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0">
        {/* <p className='mt-3'>Welcome, {user?.name}</p> */}
        <li className="dropdown ms-4">
          <a
            href=""
            className="d-flex align-items-center w-auto"
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <img src={notsIconDot?.src} alt="bell" />
            <p className="m-0 ms-2 text-primary d-none d-sm-block">
              Notifications
            </p>
          </a>
          <div
            className="dropdown-menu dropdown-menu-end p-0 nots-menu"
            style={{
              boxShadow: '0px 4px 4px 0px #0000001A',
              height: '410px',
              width: '562px',
            }}
          >
            <div className="border-top px-1 py-1">
              <div className="p-2 d-flex align-items-center justify-content-between">
                <h2 className="header-main-2">Notifications</h2>
                <div>
                  <span>
                    <img
                      src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                      alt="tick"
                    />
                  </span>
                  <span> Mark as all read</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <span className="message-dot"></span>
                <h2 className="header-main-1-a">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <span className="message-dot"></span>
                <h2 className="header-main-1-a">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <h2 className="header-main-1-b">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <h2 className="header-main-1-b">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <h2 className="header-main-1-b">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div>
                <p className="see-all">See all</p>
              </div>
            </div>
          </div>
        </li>
        <li className="dropdown ms-4">
          <a
            href="#"
            className="d-flex align-items-center w-auto"
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <img className="messageIcon" src={messageIcon.src} alt="message" />
            <p className="m-0 ms-2 text-primary d-none d-sm-block">Messages</p>
          </a>
        </li>
        <li className="dropdown ms-4">
          <a
            href=""
            className="d-block w-auto"
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {seller?.seller?.image ? (
              <img
                src={seller?.seller?.image}
                width={200}
                alt=""
                className="avatar avatar-md rounded-circle"
              />
            ) : (
              <div className="d-flex align-items-center">
                <img
                  src="https://wtx-cdn.s3.amazonaws.com/img/profile.png"
                  width={200}
                  alt=""
                  className="avatar avatar-md rounded-circle"
                />
                <p className="m-0 ms-2 text-primary d-none d-sm-block">
                  John Smith
                </p>
              </div>
            )}
          </a>
          <div className="dropdown-menu dropdown-menu-end p-0">
            <div className="border-top px-1 py-1">
              <div>
                {sellers?.length > 0 && (
                  <>
                    <ul className="list-unstyled px-2 py-3">
                      {sellers?.map((item: any, index: number) => (
                        <li key={index} className="mb-1">
                          <div
                            className="d-flex gap-1 align-items-center cursor-pointer"
                            onClick={() => handleGetPresentSeller(item)}
                          >
                            <img
                              src={
                                item?.seller?.image ||
                                'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                              }
                              alt=""
                              width={200}
                              className="avatar avatar-md rounded-circle"
                            />
                            <p>{item?.seller?.name}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <hr className="p-0 m-0" />
                  </>
                )}
                <ul className="list-unstyled py-3">
                  <li>
                    <p
                      className="dropdown-item m-0"
                      style={{
                        cursor: 'pointer',
                        borderBottom: '1px solid #dfe2e1',
                      }}
                    >
                      Hi John Smith
                    </p>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="#"
                    >
                      Explore WorldTradeX
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="#"
                    >
                      My WorldTradeX
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="#"
                    >
                      Orders
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="#"
                    >
                      Messages
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="/app/rfq"
                    >
                      RFQ & PO
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="#"
                    >
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      style={{
                        cursor: 'pointer',
                        borderTop: '1px solid #dfe2e1',
                      }}
                      onClick={handleLogout}
                    >
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
};

export default SellerController;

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
          verified
          active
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
`;

const customGetUser = /* GraphQL */ `
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      name
    }
  }
`;
