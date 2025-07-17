'use client';

import { useRouter, useParams } from 'next/navigation';
import React, { useState } from 'react';

// Static imports
import Tabs from '../../../../components/tabs';
import RFQCard from '../../../../components/cards/rfq-card';
import DiscontinueVehicle from '../../../../components/modal/discontinue-vehicle';
import AssignDriver from '../../../../components/modal/assign-driver';
import Orders from './orders';
import { useMutation, useQuery } from '@apollo/client';
import {
  GET_VEHICLE_DETAILS_BY_ID,
  GET_DRIVER_LIST,
  GET_VEHICLE_LIST,
} from '../../../../graphql/queries/index';
import { Spinner } from '@wtx/shared/ui';
import { DISCONTINUE_VEHICLE_MUTATION } from 'apps/ppd/graphql/mutation/query';
import toast from 'react-hot-toast';

const VehicleDetails = (props: any) => {
  const { params } = props;
  const router = useRouter();
  const { id } = useParams();

  // const [open, setOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);

  const [modalState, setModalState] = useState({
    open: false,
    title: 'Discontinue Vehicle',
    msg: 'Are you sure you want to discontinue this vehicle?',
    type: 'discontinue',
  });

  const [options, setOptions] = useState([
    {
      name: 'Details',
      status: true,
    },
    {
      name: 'Drivers',
      status: false,
    },
    {
      name: 'Orders',
      status: false,
    },
  ]);

  const newArray: {
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    id: string;
    status: string;
    image: string;
    items: { key: string; value: string }[];
    features: never[];
  }[] = [];

  const { data: vehicleData } = useQuery(GET_VEHICLE_DETAILS_BY_ID, {
    variables: {
      getVehicleDetailById: id,
    },
  });
  const [discontinueVehicle] = useMutation(DISCONTINUE_VEHICLE_MUTATION, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data?.discontinueVehicleById?.success) {
        toast.success('Updated vehicle status succesfully');
        window.location.href = '/app/vehicles';
      } else {
        setModalState({
          open: false,
          title: '',
          msg: '',
          type: '',
        });
        toast.error(data?.discontinueVehicleById?.message);
      }
    },
  });
  const apiData = vehicleData?.getVehicleDetailById?.data;

  const { data: allVehicleData, loading: vehicleLoading } = useQuery(
    GET_VEHICLE_LIST,
    {
      variables: {
        filter: {
          vehicleType: null,
          sort: null,
          experience: null,
          vehicleStatus: null,
        },
        search: null,
      },
      errorPolicy: 'all',
    }
  );

  const allVehicleList = allVehicleData?.getAllVehiclesList?.data;

  const filterData = allVehicleList?.filter((item: any) => item.id === id);

  const previousFilter =
    filterData?.length > 0 ? filterData[0]?.previousDrivers : null;

  const { data: allDriverData, loading: driverLoading } = useQuery(
    GET_DRIVER_LIST,
    {
      variables: {
        filter: {
          vehicleType: null,
          sort: null,
          experience: null,
          vehicleStatus: null,
          driverId: previousFilter ? previousFilter : ['null'],
        },
        search: null,
      },
      errorPolicy: 'all',
    }
  );

  allDriverData?.getDriversList?.data?.forEach((item: any, index: number) => {
    const newItem = {
      subtitle1: `${item?.firstName} ${item?.lastName}`,
      subtitle2: 'Driver Phone: ',
      subtitle2_value: item?.phone,
      id: item?.id,
      status: item?.status,
      image: item.profilePhoto.map((item: any) =>
        item === 'null'
          ? 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
          : item
      ),
      items: [
        {
          key: 'Email: ',
          value: item?.email,
        },
      ],
      features: [],
      isCurrent: item?.assignedVehicleId === id,
    };
    newArray.push(newItem);
  });

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  const handleEdit = () => {
    router.push(`app/add-new-vehicle?id=${id}`);
  };
  const handleDiscontinue = () => {
    discontinueVehicle({
      variables: {
        input: {
          id: id,
          status: apiData?.status === 'InActive' ? 'Active' : 'InActive',
        },
      },
    });
  };
  return (
    <div className="table-tabs rounded rf-det-container">
      <div className="d-flex justify-content-between detail-top-box">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '#010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Vehicle Details</h5>
          <button className="vehicle_status_button ms-3">
            {apiData?.status}
          </button>
        </div>
        <div className="d-flex mt-5 mt-sm-0 detail-top-box1">
          <div>
            <button
              onClick={() =>
                setModalState({
                  open: true,
                  title:
                    apiData?.status === 'InActive'
                      ? 'Continue Vehicle'
                      : 'Discontinue Vehicle',
                  msg: `Are you sure you want to ${
                    apiData?.status === 'InActive' ? 'continue' : 'discontinue'
                  } this vehicle?`,
                  type:
                    apiData?.status === 'InActive' ? 'continue' : 'discontinue',
                })
              }
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
            >
              {apiData?.status === 'InActive' ? 'Continue' : 'Discontinue'}
            </button>
            <button
              className="btn-internal-1"
              onClick={handleEdit}
              style={{ marginRight: '10px' }}
            >
              Edit
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5">
        <div className="">
          <div
            className="h-100 mb-7 image-container1 d-flex rfq-details2"
            style={{
              content: 'inline-size',
              ...(apiData?.vehicleImages?.length > 6
                ? { overflowX: 'scroll' }
                : {}),
            }}
          >
            {apiData?.vehicleImages?.map((item: any) => (
              <img
                onError={({ currentTarget }) => {
                  currentTarget.onerror = null; // prevents looping
                  currentTarget.src =
                    item?.url ||
                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                }}
                src={
                  item?.url ||
                  'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                }
                className="p-image1 object-fit-cover"
                alt="product"
              />
            ))}
          </div>
          {assignOpen && <AssignDriver onClose={() => setAssignOpen(false)} />}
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
                })
              }
              onSubmit={handleDiscontinue}
            />
          )}
          <Tabs options={options} updateState={updateOptions} />
          {options[0]?.status && (
            <div className="mt-7">
              <div className="container table-list">
                <div className="row">
                  <div className="col-lg-4">
                    <div className="w-100">
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Vehicle Number</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">{apiData?.vehicleNumber}</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Vehicle Type</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">{apiData?.vehicleType}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {options[1]?.status && (
            <>
              <div>
                <div className="">
                  {newArray?.length > 0 ? (
                    <Spinner show={driverLoading}>
                      {newArray
                        ?.sort((a: any, b: any) => b.isCurrent - a.isCurrent)
                        ?.map((item: any, index: number) => (
                          <RFQCard
                            data={item}
                            key={index}
                            index={index}
                            type="drivers"
                            status={item?.status}
                            cancel={true}
                            onView={() => {
                              window.location.href = `/app/rfq-details/applied/${item.id}`;
                              // GTI
                              // routerr.push(`/app/rfq-details/applied/${item.id}`)
                            }}
                            vehicleId={id}
                            isCurrent={item?.isCurrent}
                          />
                        ))}
                    </Spinner>
                  ) : (
                    <div className="text-center py-3">
                      <h3 className="m-0 text-muted py-4">
                        <i className="fa fa-warning me-2" />
                        No Result Found
                      </h3>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
          {options[2]?.status && <Orders />}
        </div>
      </div>
    </div>
  );
};

export default VehicleDetails;
