'use client';

import { useState } from 'react';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';

// Static imports
import VehiclesList from './vehicle_list';
import Filters from '../../../components/modal/vehicle-filters';
import DiscontinueVehicle from '../../../components/modal/discontinue-vehicle';
import {
  GET_DRIVER_LIST,
  GET_VEHICLE_LIST,
} from '../../../../ppd/graphql/queries';
import { useMutation, useQuery } from '@apollo/client';
import { DISCONTINUE_VEHICLE_MUTATION } from 'apps/ppd/graphql/mutation/query';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  pageEnterVariants,
  pageChildVariants,
} from 'apps/ppd/utils/motionVariants';

const RFQ = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [vehicleData, setVehicleData] = useState({
    sort: 'NEW_TO_OLD',
    vehicleType: null,
    vehicleStatus: ['FREE', 'ASSIGNED'],
  });
  const [modalState, setModalState] = useState({
    open: false,
    title: 'Discontinue Vehicle',
    msg: 'Are you sure you want to discontinue this vehicle?',
    type: 'discontinue',
    id: '',
    status: '',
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

  const { data: driverData } = useQuery(GET_DRIVER_LIST, {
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

  const { data, loading, refetch } = useQuery(GET_VEHICLE_LIST, {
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
  const [discontinueVehicle] = useMutation(DISCONTINUE_VEHICLE_MUTATION, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data?.discontinueVehicleById?.success) {
        setModalState({
          open: false,
          title: '',
          msg: '',
          type: '',
          id: '',
          status: '',
        });
        refetch();
        toast.success('Updated vehicle status succesfully');
      } else {
        setModalState({
          open: false,
          title: '',
          msg: '',
          type: '',
          id: '',
          status: '',
        });
        toast.error(data?.discontinueVehicleById?.message);
      }
    },
  });

  const handleDiscontinue = () => {
    discontinueVehicle({
      variables: {
        input: {
          id: modalState.id,
          status: modalState.status === 'InActive' ? 'Active' : 'InActive',
        },
      },
    });
  };
  return (
    <motion.section
      className="table-tabs rounded"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div>
        {/* <h2 className="table-title">Vehicle List </h2> */}
        <motion.div variants={pageChildVariants}>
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
        </motion.div>
        <motion.div variants={pageChildVariants}>
          <Spinner show={loading}>
            <VehiclesList setOpen={setModalState} data={data} />
          </Spinner>
        </motion.div>

        {open && (
          <Filters
            onClose={() => setOpen(false)}
            setVehicleData={setVehicleData}
            vehicleData={vehicleData}
          />
        )}
        {modalState.open && (
          <DiscontinueVehicle
            title={modalState.title}
            msg={modalState.msg}
            onClose={() =>
              setModalState({
                open: false,
                title: '',
                msg: '',
                type: '',
                id: '',
                status: '',
              })
            }
            onSubmit={handleDiscontinue}
          />
        )}
      </div>
    </motion.section>
  );
};

export default RFQ;
