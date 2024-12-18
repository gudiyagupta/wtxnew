'use client';

import React, { useEffect, useState } from 'react';
import Tabs from '../../../components/custom-tab/index';
import RfqTabData from '.';
import OrderList from './OrderList';
import SecondaryList from './SecondaryList';

const OrderHistoryTab = () => {
  const [selectedMainTabIndex, setselectedMainTabIndex] = useState('0');
  const [options, setOptions] = useState([
    {
      name: 'Primary Orders',
      status: false,
    },
    {
      name: 'Secondary Orders',
      status: false,
    },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('OrderMainTabIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex = window.localStorage.getItem('OrderMainTabIndex') || '0';
    setselectedMainTabIndex(getTabIndex);
  }, [options]);
  return (
    <div className="table-tabs rounded poContainer custom-tab-container">
      <Tabs
        options={options}
        updateState={updateOptions}
        selectedTab={selectedMainTabIndex}
        // type="Main-tab"
      />
      {(options[0]?.status || selectedMainTabIndex === '0') && (
        <>
        <OrderList/>
        </>
      )}
      {(options[1]?.status || selectedMainTabIndex === '1') && (
        <>
       <SecondaryList/>
        </>
      )}
    
    </div>
  );
};

export default OrderHistoryTab;
