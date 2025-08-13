'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import {
  GET_DASHBOARD_STATS,
  GET_ORDER_HISTORY,
  GET_USER_DATA,
} from '../../../../ppd/graphql/queries';
import { useSocketHook } from 'apps/ppd/utils/useSocketHook';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_DASHBOARD_VIEW,
  PPD_ORDER_HISTORY_VIEW_ORDER_DETAIL,
} from 'apps/ppd/constants/mix_panel_constant';
import AddressModal from 'apps/ppd/components/modal/addressModal';
import { getKycStatus } from 'apps/ppd/utils';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';
import { GET_CONSENT } from 'apps/ppd/graphql/mutation/auth';

const Dashboard = () => {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [ssoProfileOpen, setSSoProfileOpen] = useState(false);
  const [showOnboardingAlert, setShowOnboardingAlert] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);

  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
    return loggedIn;
  };
  useEffect(() => {
    // Fetch userid
    const userid = window.localStorage.getItem('userId') || '';
    setUserId(userid);
  }, []);
  const { data: UserConsnet } = useQuery(GET_CONSENT, {
    variables: {},
  });
  const ConsentData = UserConsnet?.getConsent?.data;
  console.log('ConsentData', ConsentData);

  // api to get dashboard stats
  const { data: dashboardStatsData, loading: dashboardLoader } =
    useQuery(GET_DASHBOARD_STATS);
  const { data: userData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
  });

  const { data, loading } = useQuery(GET_ORDER_HISTORY, {
    variables: {
      filter: {},
      sort: 'NEW_TO_OLD',
    },
    errorPolicy: 'all',
  });
  function truncateText(text: string, wordCount: number) {
    const words = text?.split(' ');
    if (words?.length > wordCount) {
      return words?.slice(0, wordCount)?.join(' ') + '...';
    }
    return text;
  }
  const orderData = data?.getOrderHistory?.data;
  const PpdUserDetail = userData?.getUser?.data;

  const handleAlert = () => {
    setShowOnboardingAlert(false);
    window.location.href = '/app/profile';
  };

  const handleClose = () => {
    setShowOnboardingAlert(false);
  };

  useEffect(() => {
    if (!PpdUserDetail) return;

    if (ConsentData !== null && !PpdUserDetail?.onboardedStatus) {
      setSSoProfileOpen(true);
      return;
    }

    if (!PpdUserDetail?.onboardedStatus) {
      setShowOnboardingAlert(true);
      setShowAddressPopup(false);
      return;
    }
    if (
      PpdUserDetail &&
      getKycStatus(PpdUserDetail?.kyc) &&
      PpdUserDetail?.onboardedStatus
    ) {
      setShowOnboardingAlert(false);
      setShowAddressPopup(true);
    }
  }, [PpdUserDetail]);

  useSocketHook();

  useEffect(() => {
    if (!validateAuth()) {
      router.push('/login');
    }
  }, []);

  useEffect(() => {
    trackMixpanelEvent(PPD_DASHBOARD_VIEW);
  }, []);

  return (
    <>
      <div className="mt-10">
        <div className="container">
          <>
            <Spinner show={dashboardLoader || loading}>
              <div className="row">
                <div className="col-12 col-md-4 col-lg-3 mb-4">
                  <div
                    className="cardDiv cursor-pointer"
                    onClick={() => {
                      window.location.href = '/app/rfq';
                      window.localStorage.setItem('rfqTabIndex', '0');
                    }}
                  >
                    <h2>
                      {dashboardStatsData?.getDashboardData?.data?.rfqRequest ||
                        0}
                    </h2>
                    <p className="mb-0 text-dark">RFQ Requests</p>
                  </div>
                </div>
                <div className="col-12 col-md-4 col-lg-3 mb-4">
                  <div
                    className="cardDiv cursor-pointer"
                    onClick={() => {
                      window.location.href = '/app/rfq';
                      window.localStorage.setItem('rfqTabIndex', '2');
                    }}
                  >
                    <h2>
                      {dashboardStatsData?.getDashboardData?.data?.poReceived ||
                        0}
                    </h2>
                    <p className="mb-0 text-dark">PO Received</p>
                  </div>
                </div>
                <div className="col-12 col-md-4 col-lg-3 mb-4">
                  <div className="cardDiv">
                    <h2>
                      $
                      {dashboardStatsData?.getDashboardData?.data?.totalEarnings
                        ? dashboardStatsData?.getDashboardData?.data?.totalEarnings.toFixed(
                            2
                          )
                        : 0}
                    </h2>
                    <p className="mb-0 text-dark">Earnings</p>
                  </div>
                </div>
                {/* <div className="col-12 col-md-4 col-lg-3 mb-4">
            <div className="cardDiv">
              <h2>{dashboardStatsData?.getDashboardData?.data?.vehicles || 0}</h2>
              <p className="mb-0 text-dark">Vehicles</p>
            </div>
          </div> */}
                {/* <div className="col-12 col-md-4 col-lg-3 mb-4">
            <div className="cardDiv">
              <h2>{dashboardStatsData?.getDashboardData?.data?.drivers || 0}</h2>
              <p className="mb-0 text-dark">Drivers</p>
            </div>
          </div> */}
                {/* <div className="col-12 col-md-4 col-lg-2 mb-4">
            <div className="cardDiv">
              <h2>
                $
                {dashboardStatsData?.getDashboardData?.data?.expenses
                  ? dashboardStatsData?.getDashboardData?.data?.expenses.toFixed(2)
                  : 0}
              </h2>
              <p className="pt-3 text-dark">Expenses</p>
            </div>
          </div> */}
              </div>
              <div className="card-body p-0 mt-5">
                <div className="table-responsive bg-white">
                  <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="">
                      <tr>
                        <th>PO ID</th>
                        <th>Product Name</th>
                        <th>Buyer Name</th>
                        <th>Total Amount</th>
                        <th>Created At</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderData?.length > 0 ? (
                        orderData
                          ?.slice(0, 5)
                          ?.map((order: any, index: number) => (
                            <>
                              <tr key={index} className="tables-font-size">
                                <td
                                  className="cursor-pointer"
                                  onClick={() => {
                                    window.location.href = `/app/order-history/${order?.id}?ppd-poID=${order?.ppdPo?.poId}`;
                                    trackMixpanelEvent(
                                      PPD_ORDER_HISTORY_VIEW_ORDER_DETAIL,
                                      {
                                        orderId: order?.id,
                                      }
                                    );
                                  }}
                                >
                                  {order?.id}
                                </td>
                                <td
                                  className="text-truncate"
                                  data-toggle="tooltip"
                                  title={order?.item?.name}
                                >
                                  {truncateText(order?.item?.name, 2)}
                                </td>
                                <td>{order?.buyer?.fullName}</td>
                                {/* <td>
                                     {order.shipmentDetails !== null ? 'Logistics' : 'PPD'}
                                   </td> */}
                                <td>${order?.total}</td>
                                <td>
                                  {moment(order?.createdAt).format(
                                    'MM/DD/YYYY, HH:mm'
                                  )}
                                </td>
                                <td>
                                  {order?.orderStatus === 'READY_FOR_PICKUP'
                                    ? 'Ready for Pickup (PPD)'
                                    : order?.orderStatus === 'PROCESSING'
                                    ? 'Processing'
                                    : order?.orderStatus === 'IN_TRANSIT'
                                    ? 'In Transit (PPD)'
                                    : order?.orderStatus === 'PROCESS'
                                    ? 'Process'
                                    : order?.orderStatus === 'DELIVERED'
                                    ? 'Delivered (PPD)'
                                    : order?.orderStatus}
                                </td>
                              </tr>
                            </>
                          ))
                      ) : (
                        <tr>
                          <td colSpan={8}>No order found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </Spinner>
          </>
        </div>

        {/* Activities Section */}
        {showAddressPopUp && (
          <AddressModal
            title={true}
            onClose={() => setShowAddressPopup(false)}
            buyerData={PpdUserDetail}
          />
        )}
        {showOnboardingAlert && (
          <AlertWarningModal
            textLine1="Please complete your onboarding."
            textLine2="To complete onboarding, please click yes."
            handleAlert={handleAlert}
            handleClose={handleClose}
          />
        )}
      </div>
    </>
  );
};

export default Dashboard;
