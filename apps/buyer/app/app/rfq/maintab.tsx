'use client';

import React, { useEffect, useState } from 'react';
import Tabs from '../../../components/custom-tab/index';
import RfqTabData from '.';

const MainTabRfq = () => {
  const [selectedMainTabIndex, setselectedMainTabIndex] = useState('0');
  const [options, setOptions] = useState([
    {
      name: 'Seller',
      status: false,
    },
    {
      name: 'PPD',
      status: false,
    },
    {
      name: 'TransX',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('rfqMainTabIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('rfqMainTabIndex') || '0';
    setselectedMainTabIndex(getTabIndex);
  }, [options]);
  return (
    <div className="table-tabs rounded poContainer custom-tab-container">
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
