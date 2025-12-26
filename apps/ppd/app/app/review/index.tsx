'use client';

import React, { useState } from 'react';

// Static imports
import Filters from '../../../components/modal/reviews-filters';
import SellerReviews from './seller-reviews';

const RFQ = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="table-tabs rounded poContainer">
      <div className="mt-5">
        <SellerReviews onOpenFilters={() => setOpen(true)} />
      </div>
      {open && <Filters onClose={() => setOpen(false)} />}
    </div>
  );
};

export default RFQ;
