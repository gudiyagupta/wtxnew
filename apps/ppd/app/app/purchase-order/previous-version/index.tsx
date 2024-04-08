'use client';

import { useState } from 'react';
import { TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import PreviousVersionList from './previous_version_list';

// Static imports
// import VehiclesList from './vehicle_list';
// import Filters from '../../../components/modal/filters';
// import DiscontinueVehicle from '../../../components/modal/discontinue-vehicle';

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
        {/* {open && <Filters onClose={() => setOpen(false)} />}
        {disContinueOpen && <DiscontinueVehicle onClose={() => setDisContinueOpen(false)} />} */}
      </div>
    </div>
  );
};

export default PreviousVersionControl;
