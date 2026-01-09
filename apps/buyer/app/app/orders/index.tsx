'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Tabs from '../../../components/custom-tab/index';
import RfqTabData from '.';
import OrderList from './OrderList';
import SecondaryList from './SecondaryList';

const OrderHistoryTab = () => {
  const [selectedMainTabIndex, setselectedMainTabIndex] = useState('0');
  const [primaryCount, setPrimaryCount] = useState(0);
  const [secondaryCount, setSecondaryCount] = useState(0);
  const [options, setOptions] = useState([
    {
      label: 'Primary Orders',
      status: false,
    },
    {
      label: 'Secondary Orders',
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

  const tabOptions = useMemo(
    () =>
      options.map((opt: any, index: number) => ({
        ...opt,
        name: `${opt.label} (${index === 0 ? primaryCount : secondaryCount})`,
      })),
    [options, primaryCount, secondaryCount]
  );

  return (
    <div className="table-tabs rounded poContainer mt-10 mt-md-0">
      {/* <h4 className="mb-3 "
      style={{ marginLeft: '17px' }}
      >
        Secondary Orders
      </h4> */}
      {/* <Tabs
        options={tabOptions}
        updateState={updateOptions}
        selectedTab={selectedMainTabIndex}
        // type="Main-tab"
      />
      {(options[0]?.status || selectedMainTabIndex === '0') && (
        <>
          <OrderList onCountChange={setPrimaryCount} />
        </>
      )}
      {(options[1]?.status || selectedMainTabIndex === '1') && (
        <> */}
          <SecondaryList onCountChange={setSecondaryCount} />
        {/* </> */}
      {/* )} */}
    </div>
  );
};

export default OrderHistoryTab;
