'use client';

import { TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

// Static imports
import VehiclesList from './vehicle_list';

const RFQ = () => {
const router = useRouter();
  return (
    <div className="table-tabs rounded">
      <div className="mt-5">
        <h2 className="table-title">Vehicle List </h2>
        <TableHeader
          isCalendar={false}
          dropdown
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
      </div>
    </div>
  );
};

export default RFQ;
