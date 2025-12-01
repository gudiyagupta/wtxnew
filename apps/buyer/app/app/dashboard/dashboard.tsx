'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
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
import { getKycStatus, handleRequestKyc } from 'apps/buyer/utils/functions';
import { REQUEST_KYC } from '../../../graphql/mutation/shufti-pro';
import KycStartModal from 'apps/buyer/components/modal/kyc/KycStartModal';
import Cookies from 'js-cookie';
import WarningModal from 'apps/buyer/components/modal/WarningModal';
import IntercomDemo from 'apps/buyer/components/intercom';
import 'apps/buyer/app/(auth)/components/auth-layout.css';
import { useConvertedPrice } from 'apps/buyer/utils/currency';

const Dashboard = () => {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [buyerId, setBuyerId] = useState('');
  const [userId, setUserId] = useState('');
  const [showKycModal, setShowKycModal] = useState(false);
  const [kycLoading, setKycLoading] = useState(false);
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

  const [RequestKYC] = useMutation(REQUEST_KYC);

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
  const { convertPrice } = useConvertedPrice();
  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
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

    // If KYC is not completed, prompt user with KYC start modal
    if (getKycStatus(buyerData.kyc)) {
      setShowKycModal(true);
    }
  }, [buyerData]);
  useEffect(() => {
    if (getData?.orders) {
      setOrders(getData?.orders);
    }
  }, [getData]);

  const validateAuth = () => {
    const loggedIn = Cookies.get('accessToken');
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
  <IntercomDemo />
    <div className="pt-5 dashbaord-container" style={{ minHeight: '80vh' }}>
      <div className="stat-card-container w-100 mt-5 md-mt-0">
        <div className="container h-100 w-100">
          <div className="row h-100 w-100">
            {/* Profile Section */}
            <div className="col-12 col-lg-4 d-flex align-items-center ps-3 ps-lg-5 pt-2 pt-lg-0 mb-3 mb-lg-0">
              <img
                className="image icon-shape icon-xxxl bg-light rounded-50 me-3"
                style={{ objectFit: 'cover', width: '70px', height: '70px' }}
                onError={({ currentTarget }) => {
                  currentTarget.onerror = null;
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
                <h4 className="h5 font-size-22 mb-2">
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

            {/* Stats Section */}
            <div className="col-12 col-lg-8 d-flex flex-wrap justify-content-between justify-content-lg-end gap-2">
              <div className="stat-card flex-fill text-center">
                <h2>{getData?.invitedRFQs || 0}</h2>
                <p className="m-0">Invited RFQs</p>
              </div>
              <div className="stat-card flex-fill text-center">
                <h2>{getData?.ongoingRFQs || 0}</h2>
                <p className="m-0">Ongoing RFQs</p>
              </div>
              <div className="stat-card flex-fill text-center">
                <h2>{getData?.acceptedRFQs || 0}</h2>
                <p className="m-0">Accepted RFQs</p>
              </div>
              <div className="stat-card flex-fill text-center">
                <h2>{getData?.poRecived || 0}</h2>
                <p className="m-0">PO Received</p>
              </div>
              <div className="stat-card flex-fill text-center">
                <h2>{getData?.unreadMessages || 0}</h2>
                <p className="m-0">Unread Messages</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verify Section */}
      {getKycStatus(buyerData?.kyc) && ( 
      <div className="stat-card-container-1 mt-4 d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center ps-3 pe-3 w-100 gap-3">
        <div>
          <h4>Stay connected and competitive!</h4>
          <p className="m-0">
            A complete profile opens up new business opportunities.
          </p>
        </div>
        <button
          type="submit"
          onClick={() => router.push('/app/profile')}
          className="btn-filled mt-3 mt-md-0"
        >
          Verify Business Information
        </button>
      </div>
      )}


      {/* Order History */}
      <div className="container mt-4 mb-4 bg-white p-0 w-100 max-width-none">
        <div className="w-100">
          <div className="d-flex justify-content-between align-items-center w-100 px-3 px-md-0">
            <div className="tb-title">Order History</div>
          </div>
          <hr />

          <div className="card-body p-0 pb-4">
            <div className="table-responsive-mobile"
            style={{overflow:"scroll"}}>
              <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                <thead>
                  <tr>
                    {productListData?.data[
                      productListData?.data?.length - 1
                    ].tableColumn?.map((column: any) => (
                      <th key={column?.name} style={{ width: '5%' }}>
                        <span>{column?.name}</span>
                        <span
                          className={`${
                            !column?.status && 'd-none'
                          } cursor-pointer ms-2`}
                        >
                          <i className="fa fa-fw fa-sort"></i>
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getDataOrder?.length !== 0 ? (
                    getDataOrder?.slice(0, 5)?.map((product: any) => (
                      <tr key={product?.id} className="cursor-pointer">
                        <td>
                          {product?.poType == 'Seller' ? 'Sub PO' : 'Main PO'}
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
                          {product?.transXOrderType === 'Transx_Delivery' ||
                          product?.transXOrderType === 'Transx_Main'
                            ? product?.productName
                            : product?.item?.name}
                        </td>
                        <td>
                          {product?.transXOrderType === null
                            ? 'Action Needed'
                            : product?.transportedBy}
                        </td>
                        <td>{` ${convertPrice(product?.total)}`}</td>
                        <td>{moment(product?.createdAt).format('lll')}</td>
                        <td>{product?.orderStatus || 'N/A'}</td>
                        <td
                          className="link_button view-link"
                          onClick={() => {
                            window.location.href = `/app/orders/${product?.id}?PoType=${product?.poType}`;
                            trackMixpanelEvent(BUYER_DASHBOARD_VIEW_ORDER, {
                              PoId: product?.id,
                              PoType: product?.poType,
                            });
                          }}
                        >
                          View
                        </td>
                      </tr>
                    ))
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

    {/* KYC modal - shown when KYC not completed */}
    <KycStartModal
      open={showKycModal}
      loading={kycLoading}
      businessType={buyerData?.businessType}
      onClose={() => {
        setShowKycModal(false);
      }}
      onStart={async () => {
        try {
          setKycLoading(true);
          await handleRequestKyc(RequestKYC);
          setShowKycModal(false);
          router.push('/app/dashboard');
        } finally {
          setKycLoading(false);
        }
      }}
    />
  </>
</Spinner>

     
     
  );
};

export default Dashboard;
