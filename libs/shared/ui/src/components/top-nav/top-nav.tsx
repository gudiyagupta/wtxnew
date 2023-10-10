/* eslint-disable */

"use client"
import { Auth } from "aws-amplify";
import { useRouter } from "next/navigation";
import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
export interface TopNavProps { }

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

export function TopNav(props: TopNavProps) {
  const router = useRouter()
  // const sellersString: any = localStorage.getItem('all_sellers');
  // const sellerUser: any = (sellersString ? JSON.parse(sellersString) : null)

  const signOut = async () => {
    await Auth.signOut({ global: true }).then((res) => {
      router.push("/");
    });
  };

  const handleProfile = () => {
    router.push("/profile");
  }

  const handelSelectSeller = async (seller: any) => {
    try {
      let sellerData = await API.graphql<GraphQLQuery<SellerUsersResponse>>({
        query: customGetSeller,
        variables: {
          id: seller?.sellerId
        }
      })
      // localStorage.setItem('present_seller', JSON.stringify(sellerData.data?.getSeller))
      location.reload();
    } catch (err) {
      console.log(err)
    }
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-glasspb-0 container-fluid">
      <div className="container-fluid">
        <div className="d-flex justify-content-between align-items-center w-100">
          <div className="d-flex align-items-center" />
          <div>
            <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0">
              <li className="dropdown-center">
                <a
                  className="position-relative btn-icon btn-ghost-secondary btn rounded-circle"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="bi bi-bell fs-5"></i>
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger mt-2 ms-n2">
                    2<span className="visually-hidden">unread messages</span>
                  </span>
                </a>
                <div className="dropdown-menu dropdown-menu-end dropdown-menu-lg p-0 border-0 ">
                  <div className="border-bottom p-5 d-flex justify-content-between align-items-center">
                    <div>
                      <h5 className="mb-1">Notifications</h5>
                      <p className="mb-0 small">You have 2 unread messages</p>
                    </div>
                    <a href="#!" className="text-muted"></a>
                    <a
                      href="#"
                      className="btn btn-ghost-secondary btn-icon rounded-circle"
                      data-bs-toggle="tooltip"
                      data-bs-placement="bottom"
                      data-bs-title="Mark all as read"
                    >
                    </a>
                  </div>
                  <div data-simplebar="init" style={{ height: '250px' }}>
                    <div
                      className="simplebar-wrapper"
                      style={{ margin: '0px' }}
                    >
                      <div className="simplebar-height-auto-observer-wrapper">
                        <div className="simplebar-height-auto-observer"></div>
                      </div>
                      <div className="simplebar-mask">
                        <div
                          className="simplebar-offset"
                          style={{ right: '0px', bottom: '0px' }}
                        >
                          <div
                            className="simplebar-content-wrapper"
                            role="region"
                            aria-label="scrollable content"
                            style={{ height: 'auto', overflow: 'hidden' }}
                          >
                            <div
                              className="simplebar-content"
                              style={{ padding: '0px' }}
                            >
                              <ul className="list-group list-group-flush notification-list-scroll fs-6">
                                <li className="list-group-item px-5 py-4 list-group-item-action active">
                                  <a href="#!" className="text-muted">
                                    <div className="d-flex">
                                      <img
                                        src="../assets/images/avatar/avatar-1.jpg"
                                        alt=""
                                        className="avatar avatar-md rounded-circle "
                                      />
                                      <div className="ms-4">
                                        <p className="mb-1">
                                          <span className="text-dark">
                                            Your order is placed
                                          </span>{' '}
                                          waiting for shipping
                                        </p>
                                        <span>
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="12"
                                            height="12"
                                            fill="currentColor"
                                            className="bi bi-clock text-muted"
                                            viewBox="0 0 16 16"
                                          >
                                            <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"></path>
                                            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"></path>
                                          </svg>
                                          <small className="ms-2">
                                            1 minute ago
                                          </small>
                                        </span>
                                      </div>
                                    </div>
                                  </a>
                                </li>
                                <li className="list-group-item  px-5 py-4 list-group-item-action">
                                  <a href="#!" className="text-muted">
                                    <div className="d-flex">
                                      <img
                                        src="../assets/images/avatar/avatar-5.jpg"
                                        alt=""
                                        className="avatar avatar-md rounded-circle "
                                      />
                                      <div className="ms-4">
                                        <p className="mb-1">
                                          <span className="text-dark">
                                            Jitu Chauhan{' '}
                                          </span>{' '}
                                          answered to your pending order list
                                          with notes
                                        </p>
                                        <span>
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="12"
                                            height="12"
                                            fill="currentColor"
                                            className="bi bi-clock text-muted"
                                            viewBox="0 0 16 16"
                                          >
                                            <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"></path>
                                            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"></path>
                                          </svg>
                                          <small className="ms-2">
                                            2 days ago
                                          </small>
                                        </span>
                                      </div>
                                    </div>
                                  </a>
                                </li>
                                <li className="list-group-item px-5 py-4 list-group-item-action">
                                  <a href="#!" className="text-muted">
                                    <div className="d-flex">
                                      <img
                                        src="../assets/images/avatar/avatar-2.jpg"
                                        alt=""
                                        className="avatar avatar-md rounded-circle "
                                      />
                                      <div className="ms-4">
                                        <p className="mb-1">
                                          <span className="text-dark">
                                            You have new messages
                                          </span>{' '}
                                          2 unread messages
                                        </p>
                                        <span>
                                          <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="12"
                                            height="12"
                                            fill="currentColor"
                                            className="bi bi-clock text-muted"
                                            viewBox="0 0 16 16"
                                          >
                                            <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z"></path>
                                            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"></path>
                                          </svg>
                                          <small className="ms-2">
                                            3 days ago
                                          </small>
                                        </span>
                                      </div>
                                    </div>
                                  </a>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="simplebar-placeholder"
                        style={{ width: '0px', height: '0px' }}
                      ></div>
                    </div>
                    <div
                      className="simplebar-track simplebar-horizontal"
                      style={{ visibility: 'hidden' }}
                    >
                      <div
                        className="simplebar-scrollbar"
                        style={{ width: '0px', display: 'none' }}
                      ></div>
                    </div>
                    <div
                      className="simplebar-track simplebar-vertical"
                      style={{ visibility: 'hidden' }}
                    >
                      <div
                        className="simplebar-scrollbar"
                        style={{ height: '0px', display: 'none' }}
                      ></div>
                    </div>
                  </div>
                  <div className="border-top px-5 py-4 text-center">
                    <a href="/notifications" className=" ">
                      View All
                    </a>
                  </div>
                </div>
              </li>
              <li className="dropdown ms-4">
                <a
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <img
                    src="https://freshcart.codescandy.com/assets/images/avatar/avatar-1.jpg"
                    alt=""
                    className="avatar avatar-md rounded-circle"
                  />
                </a>
                <div className="dropdown-menu dropdown-menu-end p-0">
                  <div className="lh-1 pt-4">
                    {/* {sellerUser?.map((item: any, index: number) =>
                      <>
                        <div className="px-2 cursor-pointer" onClick={() => handelSelectSeller(item)}>
                          <div className="d-flex align-items-center my-2 gap-2">
                            <img src={`${item?.seller?.image}`} alt="seller" className="avatar avatar-md rounded-circle" />
                            <h5 className="mb-2 h6 p-0" key={index} >{item?.seller?.name}</h5>
                          </div>
                        </div>
                        <hr className="p-0 m-0" />
                      </>)} */}
                  </div>
                  <div className="cursor-pointer d-flex gap-3 px-5 py-2 align-items-center">
                    <h4 border-rounded className="m-0 p-0">
                      <i className="bi bi-person"></i>
                    </h4>
                    <p className="m-0" onClick={handleProfile}>Profile</p>
                  </div>
                  <div className="cursor-pointer d-flex gap-3 align-items-center px-5 pb-2">
                    <h4 border-rounded className="m-0 p-0">
                      <i className="bi bi-box-arrow-left"></i>
                    </h4>
                    <p className="m-0" onClick={signOut}>Log Out</p>
                  </div>
                </div>
              </li>

            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default TopNav;
