'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';

import RecentIcon from '../../../assets/recentIcon.png';
import {
  GET_DASHBOARD_STATS,
  GET_MSG_UNREAD_COUNT,
  GET_USER_DATA,
} from '../../../../ppd/graphql/queries';
import { useSocketHook } from 'apps/ppd/utils/useSocketHook';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { PPD_DASHBOARD_VIEW } from 'apps/ppd/constants/mix_panel_constant';
import AddressModal from 'apps/ppd/components/modal/addressModal';
import { getKycStatus } from 'apps/ppd/utils';

const Dashboard = () => {
  const router = useRouter();
  const [userId,setUserId]=useState('')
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


  // api to get dashboard stats
  const { data: dashboardStatsData } = useQuery(GET_DASHBOARD_STATS);
    const {
    data: userData,
    loading: userLoading,
  } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
  });
  const PpdUserDetail=userData?.getUser?.data 
    useEffect(() => {
    if (PpdUserDetail && getKycStatus(PpdUserDetail.kyc)) {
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
  const data = [
    {
      text: 'You have new RFQ change request to <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new PO from <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new update on quotation send against RFQ #xxxxxxxxx',
      time: 'Today 04:59 PM',
    },
    {
      text: 'Status of order #xxxxxxxxxxx has been changed',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new message from <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'Status of order #xxxxxxxxxxx has been changed',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new message from <user Name>',
      time: 'Today 04:59 PM',
    },
    {
      text: 'Status of order #xxxxxxxxxxx has been changed',
      time: 'Today 04:59 PM',
    },
    {
      text: 'You have new PO from <user Name>',
      time: 'Today 04:59 PM',
    },
  ];

  return (
    <div className="mt-10">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-4 col-lg-3 mb-4">
            <div className="cardDiv">
              <h2>
                {dashboardStatsData?.getDashboardData?.data?.rfqRequest || 0}
              </h2>
              <p className="mb-0 text-dark">RFQ Requests</p>
            </div>
          </div>
          <div className="col-12 col-md-4 col-lg-3 mb-4">
            <div className="cardDiv">
              <h2>
                {dashboardStatsData?.getDashboardData?.data?.poReceived || 0}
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
              <p className="mb-0 text-dark">Earning</p>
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

        {/* Activities Section */}
        {/* <div className="mt-10">
          <p className="fw-bold text-dark">Recent Activities</p>
          <div className="recentDiv">
            <div>
              {data?.map((item: any, index: number) => (
                <div
                  className={`d-flex align-items-center p-4  ${
                    index !== data.length - 1 ? 'custom-border-bottom' : ''
                  }`}
                  key={index}
                >
                  <img
                    src={RecentIcon?.src}
                    alt="recent_icon"
                    width={32}
                    className="me-2"
                  />
                  <div className="flex-grow-1 me-2">{item.text}</div>
                  <div className="text-end">{item.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div> */}
        {/* Activities Section */}
                {showAddressPopUp && (
                <AddressModal
                  title={true}
                  onClose={() => setShowAddressPopup(false)}
                  buyerData={PpdUserDetail}
                />
              )}
      </div>
    </div>
  );
};

export default Dashboard;
