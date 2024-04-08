'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PreviousVersionList from './previous_version_list';

const PreviousVersionControl = () => {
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
          <h5 className="back-button m-0">Previous Versions</h5>
        </div>
        <PreviousVersionList setOpen={setDisContinueOpen} />
      </div>
    </div>
  );
};

export default PreviousVersionControl;
