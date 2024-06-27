'use client';

import { useState } from 'react';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

// Static imports
import VehiclesList from './vehicle_list';
import Filters from '../../../components/modal/vehicle-filters';
import DiscontinueVehicle from '../../../components/modal/discontinue-vehicle';
import { GET_DRIVER_LIST, GET_VEHICLE_LIST } from '../../../../ppd/graphql/queries';
import { useQuery } from '@apollo/client';

const RFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [vehicleData, setVehicleData] = useState({
    sort: null,
    vehicleType: null,
    vehicleStatus: null,
  });
  const [search, setSearch] = useState<string>('');

  const [driverFilterData, setDriverFilterData] = useState({
    vehicleType: null,
    sort: null,
    experience: {
      max: null,
      min: null,
    },
    vehicleStatus: [],
    search: null,
  });

  const { data:driverData} = useQuery(GET_DRIVER_LIST, {
    variables: {
      filter: {
        vehicleType: null,
        sort:
          driverFilterData.sort == '' || driverFilterData.sort == null
            ? null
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

  const { data, loading } = useQuery(GET_VEHICLE_LIST, {
    variables: {
      filter: {
        sort: vehicleData.sort,
        vehicleType: vehicleData.vehicleType,
        vehicleStatus: vehicleData.vehicleStatus,
      },
      search: search == '' ? null : search,
    },
    errorPolicy: 'all',
  });

  const [disContinueOpen, setDisContinueOpen] = useState(false);
  return (
    <div className="table-tabs rounded">
      <div>
        {/* <h2 className="table-title">Vehicle List </h2> */}
        <TableHeader
          isCalendar={false}
          dropdown={false}
          customFilter
          onFilter={() => {
            setOpen(true);
          }}
          statusOptions={['Filter 1']}
          searchPlaceholder="Search"
          add="New Vehicle"
          assign=""
          onAdd={() => router.push('/app/add-new-vehicle')}
          setSearch={setSearch}
          driverData={driverData}
        />
        <Spinner show={loading}>
          <VehiclesList setOpen={setDisContinueOpen} data={data}  />
        </Spinner>

        {open && (
          <Filters
            onClose={() => setOpen(false)}
            setVehicleData={setVehicleData}
            vehicleData={vehicleData}
          />
        )}
        {disContinueOpen && (
          <DiscontinueVehicle
            title="Discontinue Vehicle"
            onClose={() => setDisContinueOpen(false)}
          />
        )}
      </div>
    </div>
  );
};

export default RFQ;
