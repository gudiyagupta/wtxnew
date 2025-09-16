'use client';

import React, { useEffect, useState } from 'react';
import Tabs from '../../../components/custom-tab/index';
import RfqTabData from '.';
import { GOX_TAB_ICON, PPD_TAB_ICON, SELLER_TAB_ICON } from 'apps/buyer/assets';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_RFQGOX_TABVIEW,
  BUYER_RFQPPD_TABVIEW,
  BUYER_RFQSELLER_TABVIEW,
} from 'apps/buyer/constants/mix_panel_constant';

const MainTabRfq = () => {
  const [selectedMainTabIndex, setselectedMainTabIndex] = useState('0');
  const [options, setOptions] = useState([
    {
      name: 'Seller',
      status: false,
      imgUrl: SELLER_TAB_ICON,
    },
    {
      name: 'PPD',
      status: false,
      imgUrl: PPD_TAB_ICON,
    },
    {
      name: 'GoX',
      status: false,
      imgUrl: GOX_TAB_ICON,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    const tabEvents = [
      BUYER_RFQSELLER_TABVIEW,
      BUYER_RFQPPD_TABVIEW,
      BUYER_RFQGOX_TABVIEW,
    ];
    // Track Mixpanel event
    trackMixpanelEvent(tabEvents[index], {
      tabName: options[index].name,
      tabIndex: index,
    });
    window.localStorage.setItem('rfqMainTabIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('rfqMainTabIndex') || '0';
    setselectedMainTabIndex(getTabIndex);
  }, [options]);
  return (
    <div className="table-tabs rounded poContainer custom-tab-container mt-10 mt-md-0">
      <Tabs
        options={options}
        updateState={updateOptions}
        selectedTab={selectedMainTabIndex}
        type="Main-tab"
      />
      {(options[0]?.status || selectedMainTabIndex === '0') && (
        <>
          <RfqTabData TabType="Seller" />
        </>
      )}
      {(options[1]?.status || selectedMainTabIndex === '1') && (
        <>
          <RfqTabData TabType="PPD" />
        </>
      )}
      {(options[2]?.status || selectedMainTabIndex === '2') && (
        <>
          <RfqTabData TabType="TransX" />
        </>
      )}
    </div>
  );
};

export default MainTabRfq;
