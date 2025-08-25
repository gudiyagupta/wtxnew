'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';

import {
  GET_PROFILE_INFO,
  GET_DASHBOARD_DATA,
  GET_ORDERS,
} from '../../../graphql/queries';
import productListData from '../../../data/buyer-order.json';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_DASHBOARD_VIEW,
  BUYER_DASHBOARD_VIEW_ORDER,
} from 'apps/buyer/constants/mix_panel_constant';
import { getKycStatus } from 'apps/buyer/utils/functions';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import WarningModal from 'apps/buyer/components/modal/WarningModal';

const Dashboard = () => {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [buyerId, setBuyerId] = useState('');
  const [userId, setUserId] = useState('');
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [ShowOnboardingModal, setShowOnboardingModal] = useState<boolean>(false)
  const [orderFIlter, SetOrderFilter] = useState<any>({
    asc: false,
  });
  const { data: profileData, loading: profileLoader } = useQuery(
    GET_PROFILE_INFO,
    {
      variables: {
        getBuyerId: buyerId,
      },
      skip: !buyerId,
    }
  );

  const { data: dashboardData, loading: dashboardLoader } =
    useQuery(GET_DASHBOARD_DATA);

  // const getBuyerID = () => {
  //   const userID = window.localStorage.getItem('userId') || '';
  //   setBuyerId(userID);
  // };

  // useEffect(() => {
  //   getBuyerID();
  // }, []);
  const { data } = useQuery(GET_ORDERS, {
    variables: {
      input: orderFIlter,
    },
    skip: !userId, // Skip query execution until userId is set
  });
  useEffect(() => {
    // Fetch userid
    const userid = window.localStorage.getItem('userId') || '';
    setBuyerId(userid);
    trackMixpanelEvent(BUYER_DASHBOARD_VIEW);
    SetOrderFilter({ ...orderFIlter, buyerId: userid });
    setUserId(userid);
  }, []);

  const getDataOrder = data?.searchOrders?.items;
  const getData = dashboardData?.getDashboard?.data;

  const buyerData = profileData?.getBuyer?.data;
  useEffect(() => {
  if (!buyerData) return;

  if (!buyerData?.onboardedStatus) {
    setShowOnboardingModal(true);
    return;
  }

  if (getKycStatus(buyerData.kyc)) {
    setShowAddressPopup(true);
  }
}, [buyerData]);
  useEffect(() => {
    if (getData?.orders) {
      setOrders(getData?.orders);
    }
  }, [getData]);

  const validateAuth = () => {
    const loggedIn = window.localStorage.getItem('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (!validateAuth()) {
      router.push('/login');
    }
  }, []);
  return (
    <Spinner show={profileLoader || dashboardLoader}>
      <>
        <div className="pt-5" style={{ height: '80vh' }}>
          <div className="stat-card-container w-100">
            <div className="container h-100 w-100">
              <div className="row h-100 w-100">
                <div className="col-12 col-md-12 col-lg-3 col-xl-4 d-flex align-items-center h-100 ps-5 pt-2 pt-lg-0">
                  <img
                    className="image icon-shape icon-xxxl bg-light rounded-50"
                    style={{ objectFit: 'cover' }}
                    onError={({ currentTarget }) => {
                      currentTarget.onerror = null; // prevents looping
                      currentTarget.src =
                        'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png';
                    }}
                    src={
                      buyerData?.image ||
                      'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png'
                    }
                    alt="Image"
                  />
                  <div className="d-flex flex-column">
                    <h4 className="h5 ms-3 font-size-22">
                      {buyerData?.fullName &&
                        `${buyerData?.fullName?.slice(0, 20)}${
                          buyerData?.fullName.length > 20 ? '...' : ''
                        }`}
                    </h4>
                    <button
                      type="submit"
                      onClick={() => router.push('/app/profile')}
                      className="btn-contained h-30"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
                <div className="col-12 col-md-12 col-lg-9 col-xl-8 d-flex h-100 align-items-center justify-content-md-end px-2 px-lg-0 flex-column flex-md-row my-2 my-lg-0">
                  <div className="stat-card me-2">
                    <h2>{getData?.invitedRFQs || 0}</h2>
                    <p className="m-0 text-center">Invited RFQs</p>
                  </div>
                  <div className="stat-card me-2">
                    <h2>{getData?.ongoingRFQs || 0}</h2>
                    <p className="m-0 text-center">Ongoing RFQs</p>
                  </div>
                  <div className="stat-card me-2">
                    <h2>{getData?.acceptedRFQs || 0}</h2>
                    <p className="m-0 text-center">Accepted RFQs</p>
                  </div>
                  <div className="stat-card me-2">
                    <h2>{getData?.poRecived || 0}</h2>
                    <p className="m-0 text-center">PO Recieved</p>
                  </div>
                  <div className="stat-card">
                    <h2>{getData?.unreadMessages || 0}</h2>
                    <p className="m-0 text-center">Unread Messages</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* <div className="stat-card-container-1 mt-5 justify-content-between ps-3 pe-3 w-100">
            <div className="d-flex flex-column">
              <h4>Stay connected and competitive!</h4>
              <p className="m-0">
                A complete profile open up new business opportunities.
              </p>
            </div>
            {!buyerData?.onboardedStatus && (<button
              type="submit"
              onClick={() => router.push('/app/profile/edit/company-info')}
              className="btn-filled mt-5 mt-md-0"
            >
              Verify Business Information
            </button>)}
          </div> */}
          <div className="container mt-4 mb-4 bg-white p-0 w-100 max-width-none">
            <div className="w-100">
              <div className="d-flex justify-content-between align-items-center w-100">
                <div>
                  <div className="tb-title">Order History</div>
                </div>
              </div>

              <hr />

              <div className="card-body p-0 pb-4">
                <div className="table-responsive">
                  <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="">
                      <tr>
                        {productListData?.data[
                          productListData?.data?.length - 1
                        ].tableColumn?.map((column: any) => (
                          <th key={column?.name} style={{ width: '5%' }}>
                            <span>{column?.name}</span>
                            <span
                              className={`${
                                !column?.status && 'd-none '
                              } cursor-pointer ml-5`}

                              // onClick={() => sortTable(column?.key)}
                            >
                              <i className="fa fa-fw fa-sort"></i>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {getDataOrder?.length !== 0 ? (
                        getDataOrder?.slice(0, 5)?.map((product: any) => {
                          return (
                            <tr
                              key={product?.id}
                              /* onClick={() => router.push(`/app/product/${product?.id}`)} */ className="cursor-pointer"
                            >
                              <td>
                                {product?.poType == 'Seller'
                                  ? 'Sub PO'
                                  : 'Main PO'}
                              </td>
                              <td>
                                {product?.poType === 'Transx'
                                  ? 'GoX'
                                  : product?.poType}
                              </td>
                              <td>
                                {product?.poType === 'Seller'
                                  ? product?.seller?.businessName
                                  : product?.poType === 'Ppd'
                                  ? product?.ppd?.businessName
                                  : product?.poType === 'Transx'
                                  ? product?.transx?.businessName
                                  : 'N/A'}
                              </td>
                              <td>{product?.id || 'N/A'}</td>
                              <td className="text-truncate">
                                {product?.transXOrderType ==
                                  'Transx_Delivery' ||
                                product?.transXOrderType == 'Transx_Main'
                                  ? product?.productName
                                  : product?.item?.name}
                                {/* {product?.item?.name || 'N/A'} */}
                              </td>
                              {/* <td>{product?.seller?.businessName || 'N/A'}</td> */}
                              <td>
                                {product?.transXOrderType === null
                                  ? 'Action Needed'
                                  : product?.transportedBy}
                              </td>

                              <td>{`$ ${product?.total}`}</td>
                              <td>
                                {moment(product?.createdAt).format('lll')}
                              </td>
                              <td>{product?.orderStatus || 'N/A'}</td>
                              <td
                                className="link_button view-link"
                                onClick={() => {
                                  window.location.href = `/app/orders/${product?.id}?PoType=${product?.poType}`;
                                  trackMixpanelEvent(
                                    BUYER_DASHBOARD_VIEW_ORDER,
                                    {
                                      PoId: product?.id,
                                      PoType: product?.poType,
                                    }
                                  );
                                  // GTI
                                }}
                              >
                                View
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr className="text-center py-3">
                          <td colSpan={9}>
                            <h3 className="m-0 text-muted py-4">
                              <i className="fa fa-warning me-2" />
                              No Orders Available
                            </h3>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
        {showAddressPopUp && (
          <AddressModal
            title={true}
            onClose={() => setShowAddressPopup(false)}
            buyerData={buyerData}
          />
        )}
         {ShowOnboardingModal && (
          <WarningModal
            handleAlert={() => {
              setShowOnboardingModal(false);
              window.location.href = '/app/profile';
            }}
            handleClose={() => {
              setShowOnboardingModal(false);
            }}
            textLine1="Please complete your onboarding."
            textLine2="To complete onboarding, please click yes."
          />
        )}
      </>
    </Spinner>
  );
};

export default Dashboard;
