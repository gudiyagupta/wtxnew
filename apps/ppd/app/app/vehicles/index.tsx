'use client';

import { useState } from 'react';
import { TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

// Static imports
import VehiclesList from './vehicle_list';
import Filters from '../../../components/modal/filters';

const RFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div className="table-tabs rounded">
      <div className="mt-5">
        <h2 className="table-title">Vehicle List </h2>
        <TableHeader
          isCalendar={false}
          dropdown={false}
          customFilter
          onFilter={() => {
            setOpen(!open);
          }}
          statusOptions={['Filter 1']}
          searchPlaceholder="Search"
          add="New Vehicle"
          onAdd={() => router.push('/app/add-new-vehicle')}
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />
        <VehiclesList />
        {open && <Filters onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
};

export default RFQ;
