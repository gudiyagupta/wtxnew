'use client';

import { useState } from 'react';
import { TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

// Static imports
import DriversList from './drivers_list';
// import Filters from '../../../components/modal/filters';
import Filters from '../../../components/modal/driver-filter';

const RFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div className="table-tabs rounded">
      <div className="mt-1">
        {/* <h2 className="table-title">Driver List </h2> */}
        <TableHeader
          isCalendar={false}
          dropdown={false}
          customFilter
          onFilter={() => {
            setOpen(!open);
          }}
          statusOptions={['Filter 1']}
          searchPlaceholder="Search"
          add="New Driver"
          onAdd={() => router.push('/app/add-new-driver')}
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />
        <DriversList />
        {open && <Filters onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
};

export default RFQ;
