'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import QuotationDetailsList from './quotation_details_list';

const PreviousQuoteDetailsControl = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [disContinueOpen, setDisContinueOpen] = useState(false);
  return (
    <div className="table-tabs rounded">
      <div className="mt-5">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container m-4"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Quotation Details</h5>
        </div>
        <QuotationDetailsList setOpen={setDisContinueOpen} />
      </div>
    </div>
  );
};

export default PreviousQuoteDetailsControl;
