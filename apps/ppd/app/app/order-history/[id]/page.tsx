//@ts-nocheck
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import mapsIcon from '../../../../assets/mapsIcon.png';
import OpenCameraModal from '../../../../components/modal/open-camera-modal';
import QRCodeModal from '../../../../components/modal/qr-code-modal';
import Link from 'next/link';
import { useMutation, useQuery } from '@apollo/client';
import {
  GET_BUYER_VEHICLE_LIST,
  GET_DRIVER_LIST,
  VIEW_ORDER_HISTORY,
} from '../../../../graphql/queries/index';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import { ASSIGN_VEHICLE_FOR_ORDER } from '../../../../graphql/mutation/query/index';
import toast from 'react-hot-toast';

const page = (props: any) => {
  const [open, setOpen] = useState<boolean>(false);
  const [open1, setOpen1] = useState<boolean>(false);
  const [openQRModal, setOpenQRModal] = useState<boolean>(false);
  const [openQRModal1, setOpenQRModal1] = useState<boolean>(false);
  const [open2, setOpen2] = useState<boolean>(false);
  const [openQRModal2, setOpenQRModal2] = useState<boolean>(false);
  const [open3, setOpen3] = useState<boolean>(false);

  // ORDER STATUS: Ready for Pick Up
  const [vehicleType, setVehicleType] = useState<string>('');
  const [vehicleType1, setVehicleType1] = useState<string>('');
  const [vehicleType2, setVehicleType2] = useState<string>('');
  const [vehicle, setVehicle] = useState<string>('');
  const [vehicleNumbers, setVehicleNumbers] = useState<string[]>([]);
  const [drivers, setDrivers] = useState<string[]>([]);
  const [driver, setDriver] = useState<string>('');
  const [isDataShow, setIsDataShow] = useState<boolean>(false);
  const [isDataShow1, setIsDataShow1] = useState<boolean>(false);

  // STATE FOR SETTING THE DEFAULT VALUES
  const [apiAssignedVehicleType, setAPIAssignedVehicleType] =
    useState<string>('');
  const [apiAssignedVehicleNumber, setAPIAssignedVehicleNumber] =
    useState<string>(null);
  const [apiAssignedDriver, setApiAssignedDriver] = useState<string>(null);

  // ORDER STATUS: OPEN
  const [openvehicleType, setOpenVehicleType] = useState<string>('');
  const [openvehicle, setOpenVehicle] = useState<string>('');
  const [openvehicleNumbers, setOpenVehicleNumbers] = useState<string[]>([]);
  const [opendrivers, setOpenDrivers] = useState<string[]>([]);
  const [opendriver, setOpenDriver] = useState<string>('');
  const [openisDataShow, setOpenIsDataShow] = useState<boolean>(false);
  const [openVehicleId, setOpenVehicleId] = useState<string>('');
  const [openDriverId, setOpenDriverId] = useState<string>('');

  // VARIABLES FOR MUTATION: READY FOR PICKUP SELLER
  const [driverId, setDriverId] = useState<string>('');
  const [vehicleId, setVehicleId] = useState<string>('');

  // ORDER STATUS: PROCESSING
  const [processingVehicleNumbers, setProcessingVehicleNumbers] = useState<
    string[]
  >([]);
  const [processingDrivers, setProcessingDrivers] = useState<string[]>([]);

  const [processingVehicleNumbers1, setProcessingVehicleNumbers1] = useState<
    string[]
  >([]);
  const [processingDrivers1, setProcessingDrivers1] = useState<string[]>([]);

  const router = useRouter();
  // console.log(props?.params?.id);
  // console.log(props?.searchParams?.status);

  const { data, loading } = useQuery(VIEW_ORDER_HISTORY, {
    variables: {
      viewOrderHistoryId: props?.searchParams?.id,
    },
    errorPolicy: 'all',
  });

  const {
    data: vehicleData,
    loading: vehicleLoading,
    error: vehicleError,
  } = useQuery(GET_BUYER_VEHICLE_LIST, {
    variables: {
      filter: {
        vehicleType: vehicleType == '' ? null : vehicleType,
      },
    },
    errorPolicy: 'all',
  });

  // OPEN : GET ALL VEHICLES API
  const {
    data: openVehicleData,
    loading: openVehicleLoading,
    error: openVehicleError,
  } = useQuery(GET_BUYER_VEHICLE_LIST, {
    variables: {
      filter: {
        vehicleType: openvehicleType == '' ? null : openvehicleType,
      },
    },
    errorPolicy: 'all',
  });

  // OPEN : GET ALL DRIVER API

  const {
    data: openDriverData,
    loading: openDriverLoading,
    error: openDriverError,
  } = useQuery(GET_DRIVER_LIST, {
    variables: {
      filter: {
        vehicleType: openvehicleType == '' ? null : openvehicleType,
      },
    },
    errorPolicy: 'all',
  });

  const {
    data: driverData,
    loading: driverLoading,
    error: driverError,
  } = useQuery(GET_DRIVER_LIST, {
    variables: {
      filter: {
        vehicleType: vehicleType == '' ? null : vehicleType,
      },
    },
    errorPolicy: 'all',
  });

  const {
    data: vehicleData1,
    loading: vehicleLoading1,
    error: vehicleError1,
  } = useQuery(GET_BUYER_VEHICLE_LIST, {
    variables: {
      filter: {
        vehicleType: vehicleType1 == '' ? null : vehicleType1,
      },
    },
    errorPolicy: 'all',
  });

  const {
    data: driverData1,
    loading: driverLoading1,
    error: driverError1,
  } = useQuery(GET_DRIVER_LIST, {
    variables: {
      filter: {
        vehicleType: vehicleType1 == '' ? null : vehicleType1,
      },
    },
    errorPolicy: 'all',
  });

  const {
    data: vehicleData2,
    loading: vehicleLoading2,
    error: vehicleError2,
  } = useQuery(GET_BUYER_VEHICLE_LIST, {
    variables: {
      filter: {
        vehicleType: vehicleType2 == '' ? null : vehicleType2,
      },
    },
    errorPolicy: 'all',
  });

  const {
    data: driverData2,
    loading: driverLoading2,
    error: driverError2,
  } = useQuery(GET_DRIVER_LIST, {
    variables: {
      filter: {
        vehicleType: vehicleType2 == '' ? null : vehicleType2,
      },
    },
    errorPolicy: 'all',
  });

  const [
    assignVehicleForOrder,
    {
      data: saveVehicleData,
      loading: saveVehicleLoading,
      error: saveVehicleError,
    },
  ] = useMutation(ASSIGN_VEHICLE_FOR_ORDER, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      toast.success(`${data.assignVehicleForOrder.message}`);
    },
  });

  const apiData = data?.viewOrderHistory?.data;
  const vehicleAPIData = vehicleData?.getAllVehiclesList?.data;
  const driverAPIData = driverData?.getDriversList?.data;
  const vehicleAPIData1 = vehicleData1?.getAllVehiclesList?.data;
  const driverAPIData1 = driverData1?.getDriversList?.data;

  const vehicleAPIData2 = vehicleData2?.getAllVehiclesList?.data;
  const driverAPIData2 = driverData2?.getDriversList?.data;

  // Status: Open
  const openVehicleAPIData = openVehicleData?.getAllVehiclesList?.data;
  const openDriverAPIData = openDriverData?.getDriversList?.data;

  const removeDuplicates2 = (array: any, key: string) => {
    const seen = new Set();
    return array?.filter((item: any) => {
      const duplicate = seen.has(item[key]);
      seen.add(item[key]);
      return !duplicate;
    });
  };

  const uniqueOpenData = removeDuplicates2(openVehicleAPIData, 'vehicleType');

  // Status: Open

  const removeDuplicates = (array: any, key: string) => {
    const seen = new Set();
    return array?.filter((item: any) => {
      const duplicate = seen.has(item[key]);
      seen.add(item[key]);
      return !duplicate;
    });
  };

  const uniqueData = removeDuplicates(vehicleAPIData, 'vehicleType');
  const removeDuplicates1 = (array: any, key: string) => {
    const seen = new Set();
    return array?.filter((item: any) => {
      const duplicate = seen.has(item[key]);
      seen.add(item[key]);
      return !duplicate;
    });
  };

  const uniqueData1 = removeDuplicates1(vehicleAPIData1, 'vehicleType');
  useEffect(() => {
    if (apiData) {
      const assignedVehicleId =
        apiData?.deliveryAddress?.[0]?.assignedVehicleId;
      const assignedVehicleType = uniqueData?.find(
        (type: any) => type?.id === assignedVehicleId
      )?.vehicleType;
      setAPIAssignedVehicleType(assignedVehicleType);

      const assignedVehicleNum = vehicleNumbers?.find(
        (number: any) => number?.id === assignedVehicleId
      )?.id;
      setAPIAssignedVehicleNumber(assignedVehicleNum);

      const assignedDriverId = apiData?.deliveryAddress?.[0]?.assignedDriverId;
      const assignedDriver = drivers?.find(
        (vehicle: any) => vehicle?.id === assignedDriverId
      )?.id;
      setApiAssignedDriver(assignedDriver);
      // if (
      //   assignedVehicleType !== '' &&
      //   assignedVehicleNum !== '' &&
      //   assignedDriver !== ''
      // ) {
      //   setIsDataShow(true);
      // } else {
      //   setIsDataShow(false);
      // }
    }
  }, [apiData, vehicleNumbers, uniqueData]);

  useEffect(() => {
    if (
      apiAssignedVehicleType !== undefined &&
      apiAssignedDriver !== undefined
    ) {
      setIsDataShow(true);
    } else {
      setIsDataShow(false);
    }
  }, [apiAssignedVehicleType, apiAssignedDriver]);

  const deliveredBy = props?.params?.id;

  const handleBack = () => {
    router.back();
  };

  const handleTrackOrderNav = () => {
    router.push('/app/track-order');
  };

  useEffect(() => {
    setVehicleNumbers(vehicleAPIData2);
    setDrivers(driverAPIData2);
  }, [vehicleAPIData2, driverAPIData2]);

  // ORDER STATUS: Ready for Pick Up
  const handleVehicleTypeChange = (e: any) => {
    const selectedType = e.target.value;
    if (selectedType == '') {
      setVehicleNumbers([]);
      setDrivers([]);
    }
    setVehicleType2(selectedType);
  };

  const handleVehicleNumberChange = (e: any) => {
    setVehicle(e.target.value);
    const index = e.target.selectedIndex;
    const el = e.target.childNodes[index];
    const option = el.getAttribute('id');
    setVehicleId(option);
  };

  const handleDriverChange = (e: any) => {
    setDriver(e.target.value);
    const index = e.target.selectedIndex;
    const el = e.target.childNodes[index];
    const option = el.getAttribute('id');
    setDriverId(option);
  };

  const addressIndex = apiData?.deliveryAddress?.length - 1;

  const handleSubmit = () => {
    setIsDataShow1(true);
    assignVehicleForOrder({
      variables: {
        input: {
          assignes: [
            {
              addressIndex: addressIndex,
              driverId: apiAssignedDriver ? apiAssignedDriver : driverId,
              vehicleId: apiAssignedVehicleNumber
                ? apiAssignedVehicleNumber
                : vehicleId,
            },
          ],
          orderId: apiData?.id,
        },
      },
    });
  };

  const handleUpdate = () => {
    setIsDataShow(false);
    assignVehicleForOrder({
      variables: {
        input: {
          assignes: [
            {
              addressIndex: addressIndex,
              driverId: apiAssignedDriver ? apiAssignedDriver : driverId,
              vehicleId: apiAssignedVehicleNumber
                ? apiAssignedVehicleNumber
                : vehicleId,
            },
          ],
          orderId: apiData?.id,
        },
      },
    });
  };

  // ORDER STATUS: PROCESSING
  const handleVehicleTypeChangeProcessing1 = (e: any) => {
    const selectedType = e.target.value;
    const index = e.target.selectedIndex;
    const el = e.target.childNodes[index];
    const option = el.getAttribute('id');

    setVehicleType(selectedType);
    setProcessingVehicleNumbers(vehicleAPIData);
    setProcessingDrivers(driverAPIData);
  };

  const handleVehicleTypeChangeProcessing2 = (e: any) => {
    const selectedType1 = e.target.value;
    const index = e.target.selectedIndex;
    const el = e.target.childNodes[index];
    const option = el.getAttribute('id');
    setVehicleType1(selectedType1);
    setProcessingVehicleNumbers1(vehicleAPIData1);
    setProcessingDrivers1(driverAPIData1);
  };

  // ORDER STATUS: OPEN
  const handleOpenVehicleTypeChange = (e: any) => {
    const selectedOpenType = e.target.value;
    setOpenVehicleType(selectedOpenType);
    const index = e.target.selectedIndex;
    const el = e.target.childNodes[index];
    const option = el.getAttribute('id');
    setVehicleId(option);
    // setOpenVehicleNumbers([]);
    // setOpenDrivers([]);
  };

  const handleOpenVehicleChange = (e: any) => {
    setOpenVehicle(e.target.value);
    const index = e.target.selectedIndex;
    const el = e.target.childNodes[index];
    const option = el.getAttribute('id');
    setOpenVehicleId(option);
  };

  const handleOpenDriverChange = (e: any) => {
    setOpenDriver(e.target.value);
    const index = e.target.selectedIndex;
    const el = e.target.childNodes[index];
    const option = el.getAttribute('id');
    setOpenDriverId(option);
  };

  // Filtering the Vehicle Number and Driver Name when saving the information
  const filterVehicleNumber = vehicleNumbers?.filter(
    (item) => item?.id === vehicle
  );
  const filterVehicleDriver = drivers?.filter((item) => item?.id === driver);

  const filterOpenVehicleNumber = openvehicleNumbers?.filter(
    (item) => item?.id === openvehicle
  );
  const filterOpenVehicleDriver = opendrivers?.filter(
    (item) => item?.id === opendriver
  );

  return (
    <Spinner show={loading}>
      {props?.searchParams?.status === 'delivered' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={handleBack}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="d-flex align-items-center">
                <h2 className="mb-0">PO ID: {apiData?.id}</h2>
                <p className="mb-0 status-box">{apiData?.orderStatus}</p>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <div>
                  <h5>Seller Details</h5>
                  <p className="mb-1">
                    Seller Name: {apiData?.seller?.businessName}
                  </p>
                  <p className="mb-1">Email ID: {apiData?.seller?.email}</p>
                  <p>Phone Number: {apiData?.seller?.phone}</p>
                </div>
              </div>
              <div className="col-md-4 col-xs-12">
                <div>
                  <h5>Order Details</h5>
                  <p className="mb-1">PO ID: {apiData?.id}</p>
                  <p className="mb-1">
                    Order Date:{' '}
                    {moment(apiData?.createdAt).format('DD-MM-YYYY HH:mm')}
                  </p>
                  <p>Total Amount: ${apiData?.total}</p>
                </div>
              </div>
              <div className="col-md-4 col-xs-12">
                <div>
                  <h5>NFT Card Details</h5>
                  <p className="mb-1">Current Owner: Buyer</p>
                  <p className="mb-1">NFT Card:</p>
                  <Link
                    className="order-history-link"
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{apiData?.item?.id}</td>
                  <td>{apiData?.item?.name}</td>
                  <td>${apiData?.item?.price}</td>
                  <td>
                    {apiData?.item?.price} {apiData?.item?.unit}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center justify-content-between">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link
                      href="/app/rfq-details/applied-0"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </Link>
                  </span>
                </h5>

                <button
                  className="btn-order-history"
                  onClick={handleTrackOrderNav}
                >
                  <img
                    src={mapsIcon?.src}
                    alt="map_icon"
                    width={32}
                    height={32}
                  />
                  Track Order
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="container mt-3 mb-16">
              <h5 className="mb-2"> Buyer Delivery Details</h5>
              <div>
                {/* <p>Address 1, City, State, Country, Zip Code</p> */}
                <p>{apiData?.deliveryAddress?.[0].addressLine1}</p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="48' Flatbed">48' Flatbed </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY{' '}
                      </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Denny Mathew">Denny Mathew </option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                {/* <p>Address 2, City, State, Country, Zip Code</p> */}
                <p>
                  {apiData?.deliveryAddress?.[0].addressLine2},{' '}
                  {apiData?.deliveryAddress?.[0].city},{' '}
                  {apiData?.deliveryAddress?.[0].state},{' '}
                  {apiData?.deliveryAddress?.[0].country},{' '}
                  {apiData?.deliveryAddress?.[0].postalCode}
                </p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="53' Reefer">53' Reefer </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY
                      </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="John Doe">John Doe </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {props?.searchParams?.status === 'in_transit' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="col d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <h2 className="mb-0">PO ID: {apiData?.id}</h2>
                  <p className="mb-0 status-box">{apiData?.orderStatus}</p>
                </div>
                <button className="status-box ps-3 pe-3">Cancel Order</button>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <h5>Seller Details</h5>
                <p className="mb-1">
                  Seller Name: {apiData?.seller?.businessName}
                </p>
                <p className="mb-1">Email ID: {apiData?.seller?.email}</p>
                <p>Phone Number: {apiData?.seller?.phone}</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>Order Details</h5>
                <p className="mb-1">PO ID: {apiData?.id}</p>
                <p className="mb-1">
                  Order Date:{' '}
                  {moment(apiData?.createdAt).format('DD-MM-YYYY HH:mm')}
                </p>
                <p>Total Amount: ${apiData?.total}</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>NFT Card Details</h5>
                <p className="mb-1">Current Owner: PPD</p>
                <p className="mb-1">NFT Card:</p>
                <Link
                  href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                  target="_blank"
                  className="order-history-link"
                >
                  https://etherscan.io/token/0xf4ecc1c74d120649f6598
                  c7a217abafdf76cd4f
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{apiData?.item?.id}</td>
                  <td>{apiData?.item?.name}</td>
                  <td>${apiData?.item?.price}</td>
                  <td>
                    {apiData?.item?.price} {apiData?.item?.unit}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center justify-content-between">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link
                      href="/app/rfq-details/applied-0"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </Link>
                  </span>
                </h5>

                <button
                  className="btn-order-history"
                  onClick={handleTrackOrderNav}
                >
                  <img
                    src={mapsIcon?.src}
                    alt="map_icon"
                    width={32}
                    height={32}
                  />
                  Track Order
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="container mt-3 mb-4">
              <h5 className="mb-2"> Buyer Delivery Details</h5>

              <p>{apiData?.deliveryAddress?.[0].addressLine1}</p>
              <div className="row">
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm"
                    aria-label="Disabled select example"
                    disabled
                  >
                    <option value="48' Flatbed">48' Flatbed </option>
                  </select>
                </div>
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm"
                    aria-label="Disabled select example"
                    disabled
                  >
                    <option value="Vehicle Number: XX12YY">
                      Vehicle Number: XX12YY{' '}
                    </option>
                  </select>
                </div>
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm"
                    aria-label="Disabled select example"
                    disabled
                  >
                    <option value="Denny Mathew">Denny Mathew </option>
                  </select>
                </div>
              </div>
              <div className="mt-3">
                {/* <p>Address 2, City, State, Country, Zip Code</p> */}
                <p>
                  {apiData?.deliveryAddress?.[0].addressLine2},{' '}
                  {apiData?.deliveryAddress?.[0].city},{' '}
                  {apiData?.deliveryAddress?.[0].state},{' '}
                  {apiData?.deliveryAddress?.[0].country},{' '}
                  {apiData?.deliveryAddress?.[0].postalCode}
                </p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="53' Reefer">53' Reefer </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="Vehicle Number: XX12YY">
                        Vehicle Number: XX12YY
                      </option>
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm"
                      aria-label="Disabled select example"
                      disabled
                    >
                      <option value="John Doe">John Doe </option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="container mt-5 ps-0">
                <div className="row">
                  <div className="col-md-6">
                    <div
                      className="d-flex"
                      style={{ justifyContent: 'space-between' }}
                    >
                      <button
                        className="btn-internal-4 mb-8"
                        onClick={() => setOpenQRModal(true)}
                      >
                        Show QR for delivery
                      </button>

                      <button
                        className="btn-internal-4 mb-8"
                        onClick={() => setOpen1(true)}
                      >
                        Use NFC for delivery
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {openQRModal && <QRCodeModal onClose={() => setOpenQRModal(false)} />}
          {open1 && <OpenCameraModal onClose={() => setOpen1(false)} />}
        </div>
      )}

      {props?.searchParams?.status === 'processing' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="col d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <h2 className="mb-0">PO ID: {apiData?.id}</h2>
                  <p className="mb-0 status-box">{apiData?.orderStatus}</p>
                </div>
                <button className="status-box ps-3 pe-3">Cancel Order</button>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <h5>Seller Details</h5>
                <p className="mb-1">
                  Seller Name: {apiData?.seller?.businessName}
                </p>
                <p className="mb-1">Email ID: {apiData?.seller?.email}</p>
                <p>Phone Number: {apiData?.seller?.phone}</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>Order Details</h5>
                <p className="mb-1">PO ID: {apiData?.id}</p>
                <p className="mb-1">
                  Order Date:{' '}
                  {moment(apiData?.createdAt).format('DD-MM-YYYY HH:mm')}
                </p>
                <p>Total Amount: ${apiData?.total}</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>NFT Card Details</h5>
                <p className="mb-1">Current Owner: PPD</p>
                <p className="mb-1">NFT Card:</p>
                <Link
                  href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                  target="_blank"
                  className="order-history-link"
                >
                  https://etherscan.io/token/0xf4ecc1c74d120649f6598
                  c7a217abafdf76cd4f
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{apiData?.item?.id}</td>
                  <td>{apiData?.item?.name}</td>
                  <td>${apiData?.item?.price}</td>
                  <td>
                    {apiData?.item?.price} {apiData?.item?.unit}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center justify-content-between">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link
                      href="/app/rfq-details/applied-0"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div>
            <div className="container mt-3 mb-4">
              <h5 className="mb-2"> Buyer Delivery Details</h5>

              <p>{apiData?.deliveryAddress?.[0].addressLine1}</p>
              <div className="row">
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                    onChange={(e: any) => handleVehicleTypeChangeProcessing1(e)}
                    value={vehicleType}
                  >
                    <option value="">Select Vehicle Type</option>
                    {uniqueData?.map((vehicle: any, index: number) => (
                      <option
                        key={index}
                        value={vehicle.vehicleType}
                        id={vehicle.id}
                      >
                        {vehicle.vehicleType}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                  >
                    <option value="">Select Vehicle</option>
                    {vehicleAPIData?.map((vehicle: any, index: number) => (
                      <option key={index} value={vehicle?.vehicleNumber}>
                        {vehicle?.vehicleNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 col-xs-12">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                  >
                    <option value="">Select Driver</option>
                    {driverAPIData?.map((driver: any, index: number) => (
                      <option key={index} value={driver?.assignedVehicleNumber}>
                        {driver?.firstName} {driver?.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-3">
                <p>
                  {apiData?.deliveryAddress?.[0].addressLine2},{' '}
                  {apiData?.deliveryAddress?.[0].city},{' '}
                  {apiData?.deliveryAddress?.[0].state},{' '}
                  {apiData?.deliveryAddress?.[0].country},{' '}
                  {apiData?.deliveryAddress?.[0].postalCode}
                </p>
                <div className="row">
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm cm-custom-select"
                      aria-label="Disabled select example"
                      onChange={(e: any) =>
                        handleVehicleTypeChangeProcessing2(e)
                      }
                      value={vehicleType1}
                    >
                      <option value="">Select Vehicle Type</option>
                      {uniqueData1?.map((vehicle: any, index: number) => (
                        <option
                          key={index}
                          value={vehicle?.vehicleType}
                          id={vehicle.id}
                        >
                          {vehicle?.vehicleType}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm cm-custom-select"
                      aria-label="Disabled select example"
                    >
                      <option value="">Select Vehicle</option>
                      {vehicleAPIData1?.map((vehicle: any, index: number) => (
                        <option key={index} value={vehicle?.vehicleNumber}>
                          {vehicle?.vehicleNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3 col-xs-12">
                    <select
                      className="form-select form-select-sm cm-custom-select"
                      aria-label="Disabled select example"
                    >
                      <option value="">Select Driver</option>
                      {driverAPIData1?.map((driver: any, index: number) => (
                        <option
                          key={index}
                          value={driver?.assignedVehicleNumber}
                        >
                          {driver?.firstName} {driver?.lastName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="container mt-5 ps-0">
                <div className="row">
                  <div className="col-md-6">
                    <div
                      className="d-flex"
                      style={{ justifyContent: 'space-between' }}
                    >
                      <button
                        className="btn-internal-4 mb-8"
                        onClick={() => setOpenQRModal1(true)}
                      >
                        Show QR for pickup
                      </button>

                      <button
                        className="btn-internal-4 mb-8"
                        onClick={() => setOpen2(true)}
                      >
                        Use NFC for pickup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {openQRModal1 && (
            <QRCodeModal onClose={() => setOpenQRModal1(false)} />
          )}
          {open2 && <OpenCameraModal onClose={() => setOpen2(false)} />}
        </div>
      )}

      {props?.searchParams?.status === 'delivered (logistics)' &&
        deliveredBy == 'logistics' && (
          <div className="card mt-5 p-4">
            <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
                onClick={handleBack}
              >
                <i
                  className="fa fa-angle-left back-arrow"
                  style={{
                    fontSize: '25px',
                    marginRight: '10px',
                    color: '#010101',
                  }}
                  aria-hidden="true"
                ></i>
                <h4 className="back-button m-0">Order Details</h4>
              </div>
            </div>

            <div className="container">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h2 className="mb-0">PO ID: #12323</h2>
                  <p className="mb-0 status-box">Delivered</p>
                </div>
              </div>
            </div>

            <div className="container mt-4">
              <div className="row">
                <div className="col-md-4 col-xs-12">
                  <h5>Seller Details</h5>
                  <p className="mb-1">Seller Name: Rush Farms</p>
                  <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                  <p>Phone Number: +01XXXXXXXXXX</p>
                </div>

                <div className="col-md-4 col-xs-12">
                  <h5>Order Details</h5>
                  <p className="mb-1">PO ID: #12323</p>
                  <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                  <p>Total Amount: $1000</p>
                </div>
                <div className="col-md-4 col-xs-12">
                  <h5>NFT Card Details</h5>
                  <p className="mb-1">Current Owner: Buyer</p>
                  <p className="mb-1">NFT Card:</p>
                  <Link
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className="order-history-link"
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </Link>
                </div>
              </div>
            </div>

            <div className="table-responsive mt-4 p-4">
              <table className="table table-striped table-hover table-bordered">
                <thead>
                  <tr>
                    <th scope="col">Product ID</th>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>#XXXXXX</td>
                    <td>Fresh Onions</td>
                    <td>$10</td>
                    <td>50 Tons</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center justify-content-between">
                  <h5 className="mb-0">
                    Seller Purchase Order:{' '}
                    <span>
                      <Link
                        href="/app/rfq-details/applied-0"
                        className="fs-6 order-history-link"
                      >
                        Click here to view
                      </Link>
                    </span>
                  </h5>

                  <button
                    className="btn-order-history"
                    onClick={handleTrackOrderNav}
                  >
                    <img
                      src={mapsIcon?.src}
                      alt="map_icon"
                      width={32}
                      height={32}
                    />
                    Track Order
                  </button>
                </div>
              </div>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Logistics Purchase Order:{' '}
                    <span>
                      <Link
                        href="/app/rfq-details/applied-0"
                        className="fs-6 order-history-link"
                      >
                        Click here to view
                      </Link>
                    </span>
                  </h5>
                </div>
              </div>
            </div>
          </div>
        )}

      {deliveredBy === 'logistics' &&
        props?.searchParams?.status === 'in transit (ppd)' && (
          <div className="card mt-5 p-4">
            <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
                onClick={() => router.back()}
              >
                <i
                  className="fa fa-angle-left back-arrow"
                  style={{
                    fontSize: '25px',
                    marginRight: '10px',
                    color: '#010101',
                  }}
                  aria-hidden="true"
                ></i>
                <h4 className="back-button m-0">Order Details</h4>
              </div>
            </div>

            <div className="container">
              <div className="row">
                <div className="col d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center">
                    <h2 className="mb-0">PO ID: #12323</h2>
                    <p className="mb-0 status-box">In Transit (PPD)</p>
                  </div>
                  <button className="status-box ps-3 pe-3">Cancel Order</button>
                </div>
              </div>
            </div>

            <div className="container mt-4">
              <div className="row">
                <div className="col-md-4 col-xs-12">
                  <h5>Seller Details</h5>
                  <p className="mb-1">Seller Name: Rush Farms</p>
                  <p className="mb-1">Email ID: rushfarms@hotmail.com</p>
                  <p>Phone Number: +01XXXXXXXXXX</p>
                </div>
                <div className="col-md-4 col-xs-12">
                  <h5>Order Details</h5>
                  <p className="mb-1">PO ID: #12323</p>
                  <p className="mb-1">Order Date: 04-11-2024 14:00</p>
                  <p>Total Amount: $1000</p>
                </div>

                <div className="col-md-4 col-xs-12">
                  <h5>NFT Card Details</h5>
                  <p className="mb-1">Current Owner: Buyer</p>
                  <p className="mb-1">NFT Card:</p>
                  <Link
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    // target="_blank"
                    className="order-history-link"
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </Link>
                </div>
              </div>
            </div>

            <div className="table-responsive mt-4">
              <table className="table table-striped table-hover table-bordered">
                <thead>
                  <tr>
                    <th scope="col">Product ID</th>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>#XXXXXX</td>
                    <td>Fresh Onions</td>
                    <td>$10</td>
                    <td>50 Tons</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center justify-content-between">
                  <h5 className="mb-0">
                    Seller Purchase Order:{' '}
                    <span>
                      <Link
                        href="/app/rfq-details/applied-0"
                        className="fs-6 order-history-link"
                      >
                        Click here to view
                      </Link>
                    </span>
                  </h5>

                  <button
                    className="btn-order-history"
                    onClick={handleTrackOrderNav}
                  >
                    <img
                      src={mapsIcon?.src}
                      alt="map_icon"
                      width={32}
                      height={32}
                    />
                    Track Order
                  </button>
                </div>
              </div>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Logistics Purchase Order:{' '}
                    <span>
                      <Link
                        href="/app/rfq-details/applied-0"
                        className="fs-6 order-history-link"
                      >
                        Click here to view
                      </Link>
                    </span>
                  </h5>
                </div>
              </div>
            </div>

            <div>
              <div className="container mt-3 mb-4">
                <h5 className="mb-3"> Vehicle and Driver details</h5>

                <p className="mb-2">Vehicle Type: 48' Conestoga</p>
                <p className="mb-2">Vehicle Number: XX12YY5468</p>
                <p className="mb-2">Driver: Denny Mathew</p>
                <p className="mb-2">Phone Number: +01 XXX XXXXX</p>

                <div className="container mt-5 ps-0">
                  <div className="row">
                    <div className="col-md-6">
                      <div
                        className="d-flex"
                        style={{ justifyContent: 'space-between' }}
                      >
                        <button
                          className="btn-internal-4 mb-8"
                          onClick={() => setOpen(true)}
                        >
                          Show QR from driver
                        </button>

                        <button className="btn-internal-4 mb-8">
                          Use NFC from driver
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {open && <OpenCameraModal onClose={() => setOpen(false)} />}
          </div>
        )}

      {props?.searchParams?.status === 'ready for pickup (ppd)' ||
        (props?.searchParams?.status === 'ready_for_pickup_seller' && (
          <div className="card mt-5 p-4">
            <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
                onClick={() => router.back()}
              >
                <i
                  className="fa fa-angle-left back-arrow"
                  style={{
                    fontSize: '25px',
                    marginRight: '10px',
                    color: '#010101',
                  }}
                  aria-hidden="true"
                ></i>
                <h4 className="back-button m-0">Order Details</h4>
              </div>
            </div>

            <div className="container">
              <div className="row">
                <div className="col d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center">
                    <h2 className="mb-0">PO ID: {apiData?.id}</h2>
                    <p className="mb-0 status-box">{apiData?.orderStatus}</p>
                  </div>
                  <button className="status-box ps-3 pe-3">Cancel Order</button>
                </div>
              </div>
            </div>

            <div className="container mt-4">
              <div className="row">
                <div className="col-md-4 col-xs-12">
                  <h5>Seller Details</h5>
                  <p className="mb-1">
                    Seller Name: {apiData?.seller?.businessName}
                  </p>
                  <p className="mb-1">Email ID: {apiData?.seller?.email}</p>
                  <p>Phone Number: {apiData?.seller?.phone}</p>
                </div>
                <div className="col-md-4 col-xs-12">
                  <h5>Order Details</h5>
                  <p className="mb-1">PO ID: {apiData?.id}</p>
                  <p className="mb-1">
                    Order Date:{' '}
                    {moment(apiData?.createdAt).format('DD-MM-YYYY HH:mm')}
                  </p>
                  <p>Total Amount: ${apiData?.total}</p>
                </div>

                <div className="col-md-4 col-xs-12">
                  <h5>NFT Card Details</h5>
                  <p className="mb-1">Current Owner: Seller</p>
                  <p className="mb-1">NFT Card:</p>
                  <Link
                    href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                    target="_blank"
                    className="order-history-link"
                  >
                    https://etherscan.io/token/0xf4ecc1c74d120649f6598
                    c7a217abafdf76cd4f
                  </Link>
                </div>
              </div>
            </div>

            <div className="table-responsive mt-4">
              <table className="table table-striped table-hover table-bordered">
                <thead>
                  <tr>
                    <th scope="col">Product ID</th>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{apiData?.item?.id}</td>
                    <td>{apiData?.item?.name}</td>
                    <td>${apiData?.item?.price}</td>
                    <td>
                      {apiData?.item?.price} {apiData?.item?.unit}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="container mb-3 mt-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Seller Purchase Order:{' '}
                    <span>
                      <Link
                        href="/app/rfq-details/applied-0"
                        className="fs-6 order-history-link"
                      >
                        Click here to view
                      </Link>
                    </span>
                  </h5>
                </div>
              </div>
            </div>

            <div className="container mb-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Logistics Purchase Order:{' '}
                    <span>
                      <Link
                        href="/app/rfq-details/applied-0"
                        className="fs-6 order-history-link"
                      >
                        Click here to view
                      </Link>
                    </span>
                  </h5>
                </div>
              </div>
            </div>
            {vehicleType == '' ? (
              <div className="ps-4 mt-4">
                <h5>Buyer Delivery Details</h5>
                {/* <p>Address 1, City, State, Country, Zip Code</p> */}
                <p>{apiData?.deliveryAddress?.[0].addressLine1}</p>
                <p>
                  {apiData?.deliveryAddress?.[0].addressLine2},{' '}
                  {apiData?.deliveryAddress?.[0].city},{' '}
                  {apiData?.deliveryAddress?.[0].state},{' '}
                  {apiData?.deliveryAddress?.[0].country},{' '}
                  {apiData?.deliveryAddress?.[0].postalCode}
                </p>
              </div>
            ) : (
              ''
            )}

            <div className="container mt-5 mb-10">
              <h5 className="mb-2">
                {vehicleType2 == ''
                  ? ' Assign Vehicle:'
                  : ' Assign Vehicle and Driver:'}
              </h5>

              <div className="row align-items-center">
                <div className="col-md-3 col-xs-12 mt-3">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                    onChange={handleVehicleTypeChange}
                    defaultValue={apiAssignedVehicleType}
                    required
                  >
                    <option value="">Select Vehicle Type</option>

                    {uniqueData?.map((vehicle: any, index: number) => (
                      <option
                        key={index}
                        value={vehicle.vehicleType}
                        selected={
                          vehicle.vehicleType === apiAssignedVehicleType
                        }
                      >
                        {vehicle.vehicleType}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 col-xs-12 mt-3">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                    required
                    disabled={
                      vehicleType2 !== '' ||
                      apiAssignedVehicleNumber !== undefined
                        ? false
                        : true
                    }
                    onChange={handleVehicleNumberChange}
                    defaultValue={apiAssignedVehicleNumber}
                  >
                    <option value="">Select Vehicle</option>

                    {vehicleNumbers?.map((number: any, index: number) => (
                      <option
                        key={index}
                        value={number.id}
                        id={number.id}
                        selected={number.id === apiAssignedVehicleNumber}
                      >
                        {number.vehicleNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 col-xs-12 mt-3">
                  <select
                    className="form-select form-select-sm cm-custom-select"
                    aria-label="Disabled select example"
                    required
                    disabled={
                      vehicleType2 !== '' || apiAssignedDriver !== undefined
                        ? false
                        : true
                    }
                    onChange={handleDriverChange}
                    defaultValue={apiAssignedDriver}
                  >
                    <option value="">Select Driver</option>

                    {drivers?.map((driver: any, index: number) => (
                      <option
                        key={index}
                        value={driver.id}
                        id={driver.id}
                        selected={driver.id === apiAssignedDriver}
                      >
                        {driver.firstName} {driver.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                {(vehicleType2 !== '' &&
                  driver !== '' &&
                  vehicle !== '' &&
                  vehicle !== null &&
                  // vehicle !== 'null' &&
                  driver !== null) ||
                // driver !== 'null'
                (apiAssignedVehicleNumber !== undefined &&
                  apiAssignedDriver !== undefined) ? (
                  <>
                    {isDataShow ? (
                      <div className="col-md-3 col-xs-12 mt-3">
                        <button
                          className="status-box ps-3 pe-3 "
                          onClick={handleUpdate}
                        >
                          Update
                        </button>
                      </div>
                    ) : (
                      <div className="col-md-3 col-xs-12 mt-3">
                        <button
                          className="status-box ps-3 pe-3"
                          onClick={handleSubmit}
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="container mt-5 ps-3">
                    <div className="row">
                      <div className="col-md-6">
                        <div
                          className="d-flex"
                          style={{ justifyContent: 'space-between' }}
                        >
                          <button
                            className="btn-internal-4 fs-6"
                            onClick={() => setOpenQRModal2(true)}
                          >
                            Show QR for pickup from seller
                          </button>

                          <button
                            className="btn-internal-4 fs-6"
                            onClick={() => setOpen3(true)}
                          >
                            Use NFC to pickup from seller
                          </button>
                        </div>
                      </div>
                    </div>

                    {openQRModal2 && (
                      <QRCodeModal onClose={() => setOpenQRModal2(false)} />
                    )}
                    {open3 && (
                      <OpenCameraModal onClose={() => setOpen3(false)} />
                    )}
                  </div>
                )}

                {isDataShow1 &&
                vehicleType2 !== '' &&
                vehicle !== '' &&
                vehicle !== null &&
                vehicle !== 'null' &&
                driver !== '' &&
                driver !== 'null' &&
                drivers?.length !== 0 &&
                vehicleNumbers?.length !== 0 &&
                driver !== null ? (
                  <div className="mt-4">
                    <p className="mb-2">Vehicle Type: {vehicleType2}</p>
                    {filterVehicleNumber?.map((item: any) => (
                      <p className="mb-2">
                        Vehicle Number: {item?.vehicleNumber}
                      </p>
                    ))}
                    {filterVehicleDriver?.map((item: any) => (
                      <p className="mb-2">
                        Driver: {item?.firstName + ' ' + item?.lastName}
                      </p>
                    ))}
                  </div>
                ) : (
                  ''
                )}
              </div>
            </div>
          </div>
        ))}

      {props?.searchParams?.status === 'open' && (
        <div className="card mt-5 p-4">
          <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1 mb-1"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h4 className="back-button m-0">Order Details</h4>
            </div>
          </div>

          <div className="container">
            <div className="row">
              <div className="col d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <h2 className="mb-0">PO ID: {apiData?.id}</h2>
                  <p className="mb-0 status-box">{apiData?.orderStatus}</p>
                </div>
                <button className="status-box ps-3 pe-3">Cancel Order</button>
              </div>
            </div>
          </div>

          <div className="container mt-4">
            <div className="row">
              <div className="col-md-4 col-xs-12">
                <h5>Seller Details</h5>
                <p className="mb-1">
                  Seller Name: {apiData?.seller?.businessName}
                </p>
                <p className="mb-1">Email ID: {apiData?.seller?.email}</p>
                <p>Phone Number: {apiData?.seller?.phone}</p>
              </div>
              <div className="col-md-4 col-xs-12">
                <h5>Order Details</h5>
                <p className="mb-1">PO ID: {apiData?.id}</p>
                <p className="mb-1">
                  Order Date:{' '}
                  {moment(apiData?.createdAt).format('DD-MM-YYYY HH:mm')}
                </p>
                <p>Total Amount: ${apiData?.total}</p>
              </div>

              <div className="col-md-4 col-xs-12">
                <h5>NFT Card Details</h5>
                <p className="mb-1">Current Owner: Seller</p>
                <p className="mb-1">NFT Card:</p>
                <Link
                  href="https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f"
                  target="_blank"
                  className="order-history-link"
                >
                  https://etherscan.io/token/0xf4ecc1c74d120649f6598
                  c7a217abafdf76cd4f
                </Link>
              </div>
            </div>
          </div>

          <div className="table-responsive mt-4">
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Product ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{apiData?.item?.id}</td>
                  <td>{apiData?.item?.name}</td>
                  <td>${apiData?.item?.price}</td>
                  <td>
                    {apiData?.item?.price} {apiData?.item?.unit}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="container mb-3 mt-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Seller Purchase Order:{' '}
                  <span>
                    <Link
                      href="/app/rfq-details/applied-0"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div className="container mb-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Logistics Purchase Order:{' '}
                  <span>
                    <Link
                      href="/app/rfq-details/applied-0"
                      className="fs-6 order-history-link"
                    >
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>

          <div className="container mt-5 mb-10">
            <h5 className="mb-2">
              {openvehicleType == ''
                ? ' Assign Vehicle:'
                : ' Assign Vehicle and Driver:'}
            </h5>

            <div className="row align-items-center">
              <div className="col-md-3 col-xs-12 mt-3">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  value={openvehicleType}
                  onChange={(e: any) => handleOpenVehicleTypeChange(e)}
                  required
                >
                  <option value="">Select Vehicle Type</option>
                  {uniqueOpenData?.map((vehicleTypes: any) => (
                    <option
                      value={vehicleTypes?.vehicleType}
                      id={vehicleTypes?.id}
                    >
                      {vehicleTypes?.vehicleType}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 col-xs-12 mt-3">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  required
                  disabled={openvehicleType !== '' ? false : true}
                  onChange={handleOpenVehicleChange}
                >
                  <option value="">Select Vehicle</option>

                  {openVehicleAPIData?.map((number: any, index: number) => (
                    <option key={index} value={number.id} id={number.id}>
                      {number.vehicleNumber}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 col-xs-12 mt-3">
                <select
                  className="form-select form-select-sm cm-custom-select"
                  aria-label="Disabled select example"
                  required
                  disabled={openvehicleType !== '' ? false : true}
                  onChange={handleOpenDriverChange}
                >
                  <option value="">Select Driver</option>
                  {openDriverAPIData?.map((driver: any, index: number) => (
                    <option key={index} value={driver.id} id={driver.id}>
                      {driver.firstName} {driver.lastName}
                    </option>
                  ))}
                </select>
              </div>

              {openvehicleType !== '' &&
              opendriver !== '' &&
              openvehicle !== '' ? (
                <>
                  {openisDataShow ? (
                    <div className="col-md-3 col-xs-12 mt-3">
                      <button
                        className="status-box ps-3 pe-3"
                        onClick={() => setOpenIsDataShow(false)}
                      >
                        Update
                      </button>
                    </div>
                  ) : (
                    <div className="col-md-3 col-xs-12 mt-3">
                      <button
                        className="status-box ps-3 pe-3"
                        onClick={() => setOpenIsDataShow(true)}
                      >
                        Save
                      </button>
                    </div>
                  )}
                </>
              ) : (
                ''
              )}

              {openisDataShow &&
              openvehicleType !== '' &&
              openvehicle !== '' &&
              opendriver !== '' ? (
                <div className="mt-4">
                  <p className="mb-2">Vehicle Type: {openvehicleType}</p>
                  {filterOpenVehicleNumber?.map((item: any) => (
                    <p className="mb-2">
                      Vehicle Number: {item?.vehicleNumber}
                    </p>
                  ))}
                  {filterOpenVehicleDriver?.map((item: any) => (
                    <p className="mb-2">
                      Driver: {item?.firstName + ' ' + item?.lastName}
                    </p>
                  ))}

                  {/* <p className="mb-2">Vehicle Number: {openvehicle}</p> */}
                  {/* <p className="mb-2">Driver: {opendriver}</p> */}
                </div>
              ) : (
                ''
              )}
            </div>
          </div>
        </div>
      )}
    </Spinner>
  );
};

export default page;
