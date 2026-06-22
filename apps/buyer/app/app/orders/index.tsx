'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Tabs from '../../../components/custom-tab/index';
import RfqTabData from '.';
import OrderList from './OrderList';
import SecondaryList from './SecondaryList';
import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';

const OrderHistoryTab = () => {
  const [showSecondarySuccess, setShowSecondarySuccess] = useState(false);

  useEffect(() => {
    const shouldShow = window.localStorage.getItem(
      'showSecondaryOrderSuccess'
    );
    if (shouldShow === '1') {
      setShowSecondarySuccess(true);
      window.localStorage.removeItem('showSecondaryOrderSuccess');
    }
  }, []);

  return (
    <div className="table-tabs rounded poContainer mt-10 mt-md-0">
      <SecondaryList />

      {showSecondarySuccess && (
        <RejectInvitedRfq
          title="Congratulation! your order is listed in the Secondary Marketplace."
          btnName="Close"
          variant="card"
          successHandler={() => setShowSecondarySuccess(false)}
        />
      )}
    </div>
  );
};

export default OrderHistoryTab;
