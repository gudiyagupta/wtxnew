'use client';

import { useState } from 'react';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

// Static imports
import VehiclesList from './vehicle_list';
import Filters from '../../../components/modal/vehicle-filters';
import DiscontinueVehicle from '../../../components/modal/discontinue-vehicle';
import { GET_VEHICLE_LIST } from '../../../../ppd/graphql/queries';
import { useQuery } from '@apollo/client';

const RFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [vehicleData, setVehicleData] = useState({
    sort: null,
    vehicleType: null,
    vehicleStatus: null,
  });
  const [searchVehicleText, setSearchVehicleText] = useState(null);

  const { data, loading } = useQuery(GET_VEHICLE_LIST, {
    variables: {
      filter: {
        sort: vehicleData.sort,
        vehicleType: vehicleData.vehicleType,
        vehicleStatus: vehicleData.vehicleStatus,
      },
      search: searchVehicleText == '' ? null : searchVehicleText,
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
          assign="Assign Driver"
          onAdd={() => router.push('/app/add-new-vehicle')}
          setSearchVehicleText={setSearchVehicleText}
        />
        <Spinner show={loading}>
          <VehiclesList setOpen={setDisContinueOpen} data={data} />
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
