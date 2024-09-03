'use client';

import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

//Static imports
import Tabs from '../../../../components/tabs';
import RFQCard from '../../../../components/cards/rfq-card';
import DiscontinueVehicle from '../../../../components/modal/discontinue-vehicle';
import Documents from './documents';
import Orders from './order';
import {
  GET_VEHICLE_LIST,
  GET_DRIVER_DETAILS,
  GET_DRIVER_PREVIOUS_VEHICLE_LIST,
  GET_VEHICLE_DETAILS_BY_ID,
} from '../../../../graphql/queries/index';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment, { MomentInput } from 'moment';
import {
  DISABLE_DRIVER_MUTATION,
  REMOVE_DRIVER_MUTATION,
} from 'apps/ppd/graphql/mutation/query';
import toast from 'react-hot-toast';

const DriverDetails = (props: any) => {
  const router = useRouter();

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    id: string;
    image: string;
    status: string;
    items: never[];
    features: never[];
    isCurrent: any;
  }[] = [];

  const { id } = useParams();
  // const [open, setOpen] = useState(false);
  const [modalState, setModalState] = useState({
    open: false,
    title: 'Disable Driver',
    msg: 'Are you sure you want to disable this driver?',
    type: 'disable',
  });

  // const [text, setText] = useState('');
  const [options, setOptions] = useState([
    {
      name: 'Details',
      status: true,
    },
    {
      name: 'Vehicles',
      status: false,
    },
    {
      name: 'Documents',
      status: false,
    },
    {
      name: 'Orders',
      status: false,
    },
  ]);
  const [disableDriver] = useMutation(DISABLE_DRIVER_MUTATION, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data?.disablePpdDriver?.success) {
        toast.success('Driver disabled succesfully');
        window.location.href = '/app/drivers';
      } else {
        setModalState({
          open: false,
          title: '',
          msg: '',
          type: '',
        });
        toast.error(data?.disablePpdDriver?.message);
      }
    },
  });
  const [removeDriver] = useMutation(REMOVE_DRIVER_MUTATION, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data?.removePpdDriver?.success) {
        toast.success('Driver removed succesfully');
        window.location.href = '/app/drivers';
      } else {
        setModalState({
          open: false,
          title: '',
          msg: '',
          type: '',
        });
        toast.error(data?.removePpdDriver?.message);
      }
    },
  });
  const { data: driverData, loading } = useQuery(GET_DRIVER_DETAILS, {
    variables: {
      getDriverDataId: id,
    },
  });
  const [getVehicleData, { data: assignedVehicleNumber }] = useLazyQuery(
    GET_VEHICLE_DETAILS_BY_ID,
    {
      variables: {
        getVehicleDetailById:
          driverData?.getDriverData?.data?.assignedVehicleId,
      },
    }
  );
  const apiData1 = driverData?.getDriverData?.data;

  const previousFilter =
    apiData1?.previousVehicles?.length > 0 ? apiData1?.previousVehicles : null;

  const {
    data: driverPreviousVehicleData,
    loading: vehicledriverPreviousVehicleLoading,
  } = useQuery(GET_DRIVER_PREVIOUS_VEHICLE_LIST, {
    variables: {
      getDriverPreviousVehicleId: id,
    },
    errorPolicy: 'all',
  });

  const { data: vehicleData, loading: vehicleLoading } = useQuery(
    GET_VEHICLE_LIST,
    {
      variables: {
        filter: {
          sort: null,
          vehicleType: null,
          vehicleStatus: null,
          vehicleId: previousFilter ? previousFilter : ['null'],
        },
        search: null,
      },
      errorPolicy: 'all',
    }
  );

  const apiVehicleData = vehicleData?.getAllVehiclesList?.data;

  driverPreviousVehicleData?.getDriverPreviousVehicle?.data?.forEach(
    (item: any, index: number) => {
      const newItem = {
        title: '',
        title_value: '',
        subtitle1: item?.vehicleType,
        subtitle2: 'Vehicle Number: ',
        subtitle2_value: item?.vehicleNumber,
        type: item?.status,
        status: item.status,
        id: item?.id,
        image:
          item?.vehicleImages[0]?.url ||
          'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg',
        items: [],
        features: [],
        isCurrent: item?.assignedDriverId === id,
      };
      newArray.push(newItem);
    }
  );

  function formatDateAndCalculateAge(dateString: MomentInput) {
    // Parse the date from the API
    const date = moment.utc(dateString);

    // Calculate the age
    const today = moment();
    const age = today.diff(date, 'years');

    // Format the date in "dd MMM, yyyy" format
    const formattedDate = date.format('DD MMM, YYYY');

    return `${formattedDate} (${age})`;
  }

  const dateString = apiData1?.dateofBirth;

  const data = {
    title: '',
    title_value: '#xxxxxx',
    subtitle1: apiData1?.firstName + ' ' + apiData1?.lastName,
    subtitle2: 'Driver Phone: ',
    subtitle2_value: apiData1?.phone,
    image:
      apiData1?.profilePhoto === null
        ? 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
        : apiData1?.profilePhoto,
    items: [
      {
        key: '',
        value: apiData1?.email,
      },
      {
        key: '',
        value: apiData1?.addressLine1 + ' ,' + apiData1?.addressLine2,
      },
    ],
    features: [],
  };
  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  useEffect(() => {
    if (driverData?.getDriverData?.data?.assignedVehicleId) {
      getVehicleData();
    }
  }, [driverData?.getDriverData?.data]);
  const handleNavigate = () => {
    router.push(`app/add-new-driver?id=${id}`);
  };
  const handleDisable = () => {
    disableDriver({
      variables: {
        input: {
          id: id,
          status: apiData1?.status === 'Active' ? 'InActive' : 'Active',
        },
      },
    });
  };
  const handleRemove = () => {
    removeDriver({ variables: { removePpdDriverId: id } });
  };
  return (
    <div className="table-tabs rounded rf-det-container driverContainer">
      <div className="d-flex justify-content-between detail-top-box">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Driver Details</h5>
          {loading ? (
            ''
          ) : (
            <button className="vehicle_status_button ms-3">
              {apiData1?.status}
            </button>
          )}
        </div>
        <div className="h-50 d-flex mt-5 mt-sm-0 detail-top-box1 mobile-margin-left-auto">
          <div>
            <button
              onClick={() => {
                setModalState({
                  open: true,
                  title:
                    apiData1?.status === 'Active'
                      ? 'Disable Driver'
                      : 'Enable Driver',
                  msg: `Are you sure you want to ${
                    apiData1?.status === 'Active' ? 'disable' : 'enable'
                  } this driver?`,
                  type: apiData1?.status === 'Active' ? 'disable' : 'enable',
                });
              }}
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
            >
              {apiData1?.status === 'Active' ? 'Disable' : 'Enable'}
            </button>
            <button
              onClick={() => {
                // setOpen(true);
                // setText('Remove Driver');
                setModalState({
                  open: true,
                  title: 'Remove Driver',
                  msg: 'Are you sure you want to remove this driver?',
                  type: 'remove',
                });
              }}
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
            >
              Remove
            </button>
            <button className="btn-internal-dark" onClick={handleNavigate}>
              Edit
            </button>
          </div>
        </div>
      </div>
      <Spinner show={loading}>
        <div className="mt-5 innerContainer">
          <div className="">
            <div className="h-100 mb-7 image-container1 d-flex rfq-details2 w-100">
              <div
                className={`col-sm-12 col-md-10 col-lg-11 right-grid1 d-flex`}
              >
                <div className="h-100 position-relative">
                  <img
                    className="p-image object-fit-cover"
                    src={
                      data?.image
                        ? data?.image
                        : 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                    }
                    alt="product"
                  />
                  {/* <button className="btn-accept-a position-absolute d-block d-sm-none">
                  Available
                </button> */}
                </div>
                <div className="d-flex flex-column prod-detail position-relative h-100">
                  <p className="tit-3-a mt-0">
                    {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
                  </p>
                  <p className="tit-4 mb-0 mt-0">
                    {data?.subtitle2 ? data?.subtitle2 : 'Quantity Ordered:'}
                    {data?.subtitle2_value ? data?.subtitle2_value : '0 Units'}
                  </p>
                  <div className="position-absolute bottom-0">
                    <p className="tit-5 mt-4">
                      <b>{apiData1?.email}</b>
                    </p>
                    <p className="tit-5 mt-4">
                      <b>
                        {' '}
                        {apiData1?.addressLine1 && apiData1?.addressLine1},
                        {apiData1?.addressLine2 && apiData1?.addressLine2}
                        {apiData1?.addressLine2 ? ',' : ''}
                        {apiData1?.city && apiData1?.city} ,
                        {apiData1?.state && apiData1?.state} ,
                        {apiData1?.country && apiData1?.country},
                        {(apiData1?.pincode && apiData1?.pincode) || 'N/A'}
                      </b>
                    </p>
                  </div>
                </div>
              </div>
            </div>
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
                onSubmit={
                  modalState.type === 'disable' || modalState.type === 'enable'
                    ? handleDisable
                    : handleRemove
                }
              />
            )}
            <Tabs options={options} updateState={updateOptions} />
            {options[0]?.status && (
              <div className="mt-7">
                <div className="rfq-container table-list">
                  <div className="row">
                    <div className="col-lg-6">
                      <div className="w-100">
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Driver Name</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {apiData1?.firstName + ' ' + apiData1?.lastName}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Email</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">{apiData1?.email}</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Mobile Number</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">{apiData1?.phone}</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Location</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {apiData1?.addressLine1 &&
                                  apiData1?.addressLine1}
                                {','}
                                {apiData1?.addressLine2 &&
                                  apiData1?.addressLine2}
                                {apiData1?.addressLine2 ? ',' : ''}
                                {apiData1?.city && apiData1?.city} ,
                                {apiData1?.state && apiData1?.state} ,
                                {apiData1?.country && apiData1?.country},
                                {(apiData1?.pincode && apiData1?.pincode) ||
                                  'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Date of Birth (Age)</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {formatDateAndCalculateAge(dateString)}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Experience</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {apiData1?.experience === '1'
                                  ? apiData1?.experience + 'Yr'
                                  : apiData1?.experience + 'Yrs'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">License Number</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">{apiData1?.licenseNumber}</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Current Vehicle Type</p>
                            </div>
                            <div className="col-8">
                              {assignedVehicleNumber?.getVehicleDetailById?.data
                                ?.vehicleType ? (
                                <p className="tit-7">
                                  {
                                    assignedVehicleNumber?.getVehicleDetailById
                                      ?.data?.vehicleType
                                  }
                                </p>
                              ) : (
                                <p className="tit-7">Vehicle not assigned</p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1 mb-5">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Current Vehicle Number</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {assignedVehicleNumber?.getVehicleDetailById
                                  ?.data?.vehicleNumber
                                  ? assignedVehicleNumber?.getVehicleDetailById
                                      ?.data?.vehicleNumber
                                  : 'Vehicle not assigned'}
                              </p>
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
                      <>
                        {newArray
                          ?.sort((a, b) => b.isCurrent - a.isCurrent)
                          ?.map((item: any, index: number) => (
                            <RFQCard
                              data={item}
                              key={index}
                              index={index}
                              type="vehicles"
                              status={item?.status}
                              cancel={true}
                              onView={() =>
                                router.push(
                                  `/app/rfq-details/applied-${item.id}`
                                )
                              }
                              vehicleId={id}
                              isCurrent={item?.isCurrent}
                            />
                          ))}
                      </>
                    ) : (
                      <div className="text-center py-3">
                        <h3 className="m-0 text-muted py-4">
                          <i className="fa fa-warning me-2" />
                          No List Found
                        </h3>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
            {options[2]?.status && (
              <Documents licenseImage={apiData1?.license} />
            )}
            {options[3]?.status && <Orders />}
          </div>
        </div>
      </Spinner>
    </div>
  );
};

export default DriverDetails;
