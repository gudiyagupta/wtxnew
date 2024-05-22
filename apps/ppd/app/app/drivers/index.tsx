'use client';

import { useState } from 'react';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { GET_DRIVER_LIST } from 'apps/ppd/graphql/queries';

// Static imports
import DriversList from './drivers_list';
import Filters from '../../../components/modal/driver-filter';

const RFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data, loading } = useQuery(GET_DRIVER_LIST, {
    variables: {
      filters: {
        vehicleType: null,
      },
    },
    errorPolicy: 'all',
  });

  return (
    <div className="table-tabs rounded">
      <div className="mt-1">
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
        />
        <Spinner show={loading}>
          <DriversList data={data} />
        </Spinner>
        {open && <Filters onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
};

export default RFQ;
