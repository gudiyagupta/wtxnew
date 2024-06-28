//@ts-nocheck
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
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
import {
  ASSIGN_VEHICLE_FOR_ORDER,
  GENERATE_QR_FOR_PPD,
} from '../../../../graphql/mutation/query/index';
import toast from 'react-hot-toast';
import NftCardPreview from 'apps/ppd/components/nft-card-preview';
import PickupQr from 'apps/ppd/components/modal/pickup-qr';
import NftReceivedCard from 'apps/ppd/components/nft-received/page';

const ASSIGN_DRIVER_STATUS = ['OPEN', 'READY_FOR_PICKUP_SELLER', 'PROCESSING'];

const page = (props: any) => {
  const [isloading, setIsloading] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [open1, setOpen1] = useState<boolean>(false);
  const [openQRModal, setOpenQRModal] = useState<boolean>(false);
  const [openQRModal1, setOpenQRModal1] = useState<boolean>(false);
  const [open2, setOpen2] = useState<boolean>(false);
  const [openQRModal2, setOpenQRModal2] = useState<boolean>(false);
  const [open3, setOpen3] = useState<boolean>(false);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [generateData, setGenerateData] = useState<any>();
  const [showQr, setShowQr] = useState(false);
  const [generateQRDataPPD] = useMutation(GENERATE_QR_FOR_PPD);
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
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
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
  const {id}=useParams();

  // const [id, queryString] = props?.searchParams?.id?.split('?');

  // Parse the query string to get the status parameter
  // const params = new URLSearchParams(queryString);
  // const status = params.get('status');

  const { data, loading } = useQuery(VIEW_ORDER_HISTORY, {
    variables: {
      viewOrderHistoryId: id,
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

  const apiData: any = data?.viewOrderHistory?.data;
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
  const generateQrCodeHandler = async () => {
    setIsloading(true);
    try {
      const { data } = await generateQRDataPPD({
        variables: {
          poId: id,
        },
      });
      if (data?.generateQRDataPPD?.success) {
        toast.success(data?.generateQRDataPPD?.message);
        setGenerateData(data?.generateQRDataPPD?.data);
        setShowQr(true);
      } else {
        toast.error(data?.generateQRDataPPD?.message);
      }
      setIsloading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setIsloading(false);
    }
  };
  const handleClose = () => {
    setShowQr(false);
  };
  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };
  return (
    <Spinner show={loading}>
      <div className="card mt-5 p-4">
        <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-  mt-1 mb-1"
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

        <div className="">
          <div className="row">
            <div className="col d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <h2 className="mb-0">PO ID: {apiData?.id}</h2>
                <p className="mb-0 status-box">{apiData?.orderStatus}</p>
              </div>
              {apiData?.orderStatus === 'OPEN' && (
                <button className="status-box ps-3 pe-3">Cancel Order</button>
              )}
              {/* {apiData?.orderStatus === 'IN_TRANSIT' && (
                <button className="status-box ps-3 pe-3"
                onClick={()=>router.push(`/app/order-history/track-order/${id}`)}>Track Order</button>
              )} */}
            </div>
          </div>
        </div>

        <div className=" mt-4">
          <div className="row">
            <div className="col-md-4 col-xs-12">
              <h5>Seller Details</h5>
              <p className="mb-1">
                <sapn style={{ width: 150, display: 'inline-block' }}>
                  Seller Name:
                </sapn>
                {apiData?.seller?.businessName}
              </p>
              <p className="mb-1">
                <sapn style={{ width: 150, display: 'inline-block' }}>
                  Email ID:
                </sapn>
                {apiData?.seller?.email}
              </p>
              <p>
                <sapn style={{ width: 150, display: 'inline-block' }}>
                  Phone Number:
                </sapn>
                {apiData?.seller?.phone}
              </p>
            </div>
            <div className="col-md-4 col-xs-12">
              <h5>Order Details</h5>
              <p className="mb-1">
                <sapn style={{ width: 150, display: 'inline-block' }}>
                  PO ID:
                </sapn>
                {apiData?.id}
              </p>
              <p className="mb-1">
                <sapn style={{ width: 150, display: 'inline-block' }}>
                  Order Date:
                </sapn>

                {moment(apiData?.createdAt).format('DD-MM-YYYY HH:mm')}
              </p>
              <p>
                <sapn style={{ width: 150, display: 'inline-block' }}>
                  Total Amount:
                </sapn>
                ${apiData?.total}
              </p>
            </div>

            <div className="col-md-4 col-xs-12">
              <h5>NFT Card Details</h5>
              <div className="mt-1 d-flex align-items-center">
                <div style={{ width: 150 }}>Current Owner:</div>
                <div>{apiData?.nftDetails?.nftHolder.replace('_', ' ')}</div>
              </div>
              <div className="mt-1 d-flex align-items-center">
                <div style={{ width: 150 }}>NFT Card:</div>
                <div
                  className="link_button view-link mt-1 cursor-pointer"
                  onClick={() => {
                    setShowNft(true);
                  }}
                >
                  {' '}
                  View Card
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive mt-4">
          <table className="table table-striped table-hover table-bordered">
            <thead>
              <tr>
                {/* <th scope="col">Product ID</th> */}
                <th scope="col">Product</th>
                <th scope="col">Price</th>
                <th scope="col">Quantity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                {/* <td>{apiData?.item?.id}</td> */}
                <td>{apiData?.item?.name}</td>
                <td>${apiData?.item?.price}</td>
                <td>
                  {apiData?.item?.price} {apiData?.item?.unit}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="  mb-3 mt-3">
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
        <div className="  mb-3">
          <div className="row">
            <div className="d-flex align-items-center">
              <h5 className="mb-0">
                PPD Purchase Order:{' '}
                <span>
                  <Link href="" className="fs-6 order-history-link">
                    Click here to view
                  </Link>
                </span>
              </h5>
            </div>
          </div>
        </div>
        {apiData?.shipmentDetails && (
          <div className="  mb-3">
            <div className="row">
              <div className="d-flex align-items-center">
                <h5 className="mb-0">
                  Logistics Label:{' '}
                  <span>
                    <Link
                      href={
                        apiData?.shipmentDetails
                          ? apiData?.shipmentDetails?.labelDownload?.href
                          : ''
                      }
                      className="fs-6 order-history-link"
                      target="_black"
                    >
                      Click here to view
                    </Link>
                  </span>
                </h5>
              </div>
            </div>
          </div>
        )}

        {ASSIGN_DRIVER_STATUS.includes(apiData?.orderStatus) && (
          <div className="  mt-5 mb-10">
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
            <div className="mt-5">
              {apiData?.orderStatus === 'OPEN' && (
                <button
                  className="btn btn-secondary pb-2"
                  disabled={isloading}
                  onClick={() => generateQrCodeHandler()}
                >
                  {!isloading ? (
                    'show QR for pickup'
                  ) : (
                    <>
                      <span
                        className="spinner-border spinner-border-sm loader-btn"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      <span className="sr-only"> Loading...</span>
                    </>
                  )}
                </button>
              )}
              {apiData?.orderStatus === 'IN_TRANSIT' && (
                <button
                  className="btn btn-secondary pb-2"
                  disabled={isloading}
                  onClick={() => setOpenQRModal(true)}
                >
                  {!isloading ? (
                    'Scan QR to confirm delivery'
                  ) : (
                    <>
                      <span
                        className="spinner-border spinner-border-sm loader-btn"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      <span className="sr-only"> Loading...</span>
                    </>
                  )}
                </button>
              )}
              <button className="btn btn-secondary pb-2 mx-2">
                Use NFC to pickup
              </button>
            </div>
          </div>
        )}
      </div>
      {showNft && (
        <NftCardPreview order={apiData} onClose={() => setShowNft(false)} />
      )}
      {openQRModal && (
        <QRCodeModal
          onClose={() => setOpenQRModal(false)}
          setshowNftReceivedCard={setshowNftReceivedCard}
          handleClick={handleClick}
        />
      )}
      {showNftReceivedCard && (
        <NftReceivedCard
          flipped={flipped}
          setFlipped={setFlipped}
          vanished={vanished}
          setVanished={setVanished}
          initial={initial}
          setInitial={setInitial}
          handleClick={handleClick}
          order={apiData}
        />
      )}
      {showQr && <PickupQr onClose={handleClose} generateData={generateData} />}
    </Spinner>
  );
};

export default page;
