'use client';

import { useState } from 'react';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { motion } from 'framer-motion';
import { GET_DRIVER_LIST } from 'apps/ppd/graphql/queries';
import {
  pageEnterVariants,
  pageChildVariants,
} from 'apps/ppd/utils/motionVariants';

// Static imports
import DriversList from './drivers_list';
import Filters from '../../../components/modal/driver-filter';

const RFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  const [driverFilterData, setDriverFilterData] = useState({
    vehicleType: null,
    sort: 'NEW_TO_OLD',
    experience: {
      max: null,
      min: null,
    },
    vehicleStatus: [],
    search: null,
    status: ['FREE', 'ASSIGNED'],
  });

  const { data, loading } = useQuery(GET_DRIVER_LIST, {
    variables: {
      filter: {
        vehicleType: null,
        sort:
          driverFilterData.sort == '' || driverFilterData.sort == null
            ? 'NEW_TO_OLD'
            : driverFilterData.sort,
        experience:
          (driverFilterData.experience.min === null &&
            driverFilterData.experience.max === null) ||
          (driverFilterData.experience.min === '' &&
            driverFilterData.experience.max === '')
            ? null
            : {
                max: driverFilterData.experience.max,
                min: driverFilterData.experience.min,
              },
        vehicleStatus:
          driverFilterData?.vehicleStatus?.length == 0
            ? null
            : driverFilterData?.vehicleStatus,
      },
      search: search === '' ? null : search,
    },
    errorPolicy: 'all',
  });

  return (
    <motion.section
      className="table-tabs rounded"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="mt-1">
        <motion.div variants={pageChildVariants}>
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
            setSearch={setSearch}
          />
        </motion.div>
        <motion.div variants={pageChildVariants}>
          <Spinner show={loading}>
            <DriversList data={data} />
          </Spinner>
        </motion.div>
        {open && (
          <Filters
            onClose={() => setOpen(false)}
            setDriverFilterData={setDriverFilterData}
            driverFilterData={driverFilterData}
          />
        )}
      </div>
    </motion.section>
  );
};

export default RFQ;
