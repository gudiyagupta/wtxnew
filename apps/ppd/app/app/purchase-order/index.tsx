'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

// Static imports
import Tabs from '../../../components/tabs';
import AcceptPoRequest from '../../../components/modal/accept-po-request';
import CancelPoOrder from '../../../components/modal/cancel-po-order';
import ViewCancelReason from '../../../components/modal/view-cancel-reason';
import CancelPoRequest from '../../../components/modal/cancel-po-request';

const PurchaseOrderControl = () => {
  const router = useRouter();
  const [acceptPo, setAcceptPo] = useState(false);
  const [cancelPoOrder, setCancelPoOrder] = useState(false);
  const [viewReason, setViewReason] = useState(false);
  const [cancelPoRequest, setCancelPoRequest] = useState(false);
  return (
    <div className="table-tabs rounded profile">
      <div className="position-relative">
        <p onClick={() => setAcceptPo(true)}>Accept</p>
        <p onClick={() => setCancelPoOrder(true)}>Cancel Order</p>
        <p onClick={() => setViewReason(true)}>View Reason</p>
        <p onClick={() => setCancelPoRequest(true)}>Cancel PO Request</p>
        <p onClick={() => router.push('/app/purchase-order/previous-version')}>Previous Versions</p>
        <p onClick={() => router.push('/app/purchase-order/change-request')}>Change Request</p>
      </div>
      {acceptPo && <AcceptPoRequest onClose={() => setAcceptPo(false)} />}
      {cancelPoOrder && (
        <CancelPoOrder onClose={() => setCancelPoOrder(false)} />
      )}
      {viewReason && <ViewCancelReason onClose={() => setViewReason(false)} />}
      {cancelPoRequest && (
        <CancelPoRequest onClose={() => setCancelPoRequest(false)} />
      )}
    </div>
  );
};

export default PurchaseOrderControl;
