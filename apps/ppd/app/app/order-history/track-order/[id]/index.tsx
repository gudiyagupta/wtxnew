'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
// import React from "react";
import Chart from 'chart.js/auto';
import { Line } from 'react-chartjs-2';
import rightVerified from '../../../../../assets/rightVerified.png';
import infoIcon from '../../../../../assets/info-temp-icon.png';
import Select from 'react-select';
// import { selectColor } from 'apps/admin/components/utils/utils';


const labels = [
  '15Jul 2024 0h',
  '19Jul 2024 6h',
  '15Jul 2024 18h',
  '15Jul 2024 24h',
];
// Create a linear gradient for the line color

import { CategoryScale } from 'chart.js';
import { GET_PPD_TRACK_ORDER } from 'apps/ppd/graphql/queries';
// import {
//   GET_BUYER_TRACK_ORDER,
//   SET_TEMPERATURE_ALERT,
// } from 'apps/buyer/graphql/queries';
import { useMutation, useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import { selectColor } from 'apps/ppd/utils';
const TrackOrder = () => {
  const router = useRouter();
  const { id } = useParams();
  const [MaxTemp, setMaxTemp] = useState();
  const [MinTemp, setMinTemp] = useState();
  const [latitude, setlatitude] = useState(0);
  const [longitude, setlongitude] = useState(0);
  const [isloading, setisloading] = useState<boolean>(false);
  Chart.register(CategoryScale);
  const [productList, setProductList] = useState([
    {
      id: '1',
      timeStamp: '15/07/24 00:00',
      cargo: '9.0℃',
      threshold: '5.0℃ ',
      cargoAlert: 1,
    },
    {
      id: '1',
      timeStamp: '15/07/24 00:00',
      cargo: '9.0℃',
      threshold: '5.0℃ ',
      cargoAlert: 1,
    },
    {
      id: '1',
      timeStamp: '15/07/24 00:00',
      cargo: '9.0℃',
      threshold: '5.0℃ ',
      cargoAlert: 1,
    },
    {
      id: '1',
      timeStamp: '15/07/24 00:00',
      cargo: '9.0℃',
      threshold: '5.0℃ ',
      cargoAlert: 1,
    },
    {
      id: '1',
      timeStamp: '15/07/24 00:00',
      cargo: '9.0℃',
      threshold: '5.0℃ ',
      cargoAlert: 1,
    },
  ]);
  // const [setAlert] = useMutation(SET_TEMPERATURE_ALERT);
  const { data: trackData, loading } = useQuery(GET_PPD_TRACK_ORDER, {
    variables: {
      orderId: id,
    },
  });
  const TrackOrderDetail = trackData?.getOrderTracking?.data;

  const data = {
    labels: labels,
    datasets: [
      {
        label: '', // Empty string to remove the label
        backgroundColor: 'rgba(76, 223, 232, 1)',
        borderColor: 'rgba(76, 223, 232, 1)',

        data: [10, 18, 15, 20, 38, 27, 30, 40],
      },
    ],
  };
  const mapContainerStyle = {
    width: '280px',
    height: '340px',
  };

  const center = {
    lat: 7.2905715, // default latitude
    lng: 80.6337262, // default longitude
  };
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
  });

  if (loadError) {
    return <div>Error loading maps</div>;
  }

  if (!isLoaded) {
    return <div>Loading maps</div>;
  }
  const getOrderStatus = () => {
    // TrackOrderDetail?.orderStatus
    switch (TrackOrderDetail?.orderStatus) {
      case 'PAYMENT_INITIATED':
        return { name: 'Payment Initiated', class: 'status_open' };
      case 'PAYMENT_FAILED':
        return { name: 'Payment Failed', class: 'status_open' };
      case 'OPEN':
        return { name: 'Open', class: 'status_open' };
      case 'READY_FOR_PICKUP_SELLER':
        return { name: 'Ready for pickup', class: 'status_pickup' };
      case 'IN_TRANSIT':
        return { name: 'In Transit', class: 'status_transnit' };
      case 'PROCESSING':
        return { name: 'Processing', class: 'status_open' };
        case 'PROCESS':
          return { name: 'Process', class: 'status_open' };
      case 'READY_FOR_PICKUP_PPD':
        return { name: 'Ready for pickup', class: 'status_pickup' };
      case 'DELIVERED':
        return { name: 'Delivered', class: 'status_delivered' };
      case 'RETURNED':
        return { name: 'Returned', class: 'status_returned' };
      case 'CANCELLED':
        return { name: 'Cancelled', class: 'status_returned' };
      default:
        return;
    }
  };
  useEffect(() => {
    if (TrackOrderDetail) {
      setlatitude(TrackOrderDetail?.liveLocation?.[0]?.lat);
      setlongitude(TrackOrderDetail?.liveLocation?.[0]?.lan);
      // setMaxcData(TrackOrderDetail?.maxTemp);
      // setMinData(TrackOrderDetail?.minTemp);
    }
  }, [TrackOrderDetail]);
  // const SetAlertHandler = async () => {
  //   setisloading(true);
  //   try {
  //     const { data } = await setAlert({
  //       variables: {
  //         input: {
  //           maxTemp: MaxTemp,
  //           minTemp: MinTemp,
  //           orderId: id,
  //         },
  //       },
  //     });
  //     if (data?.setAlert?.success) {
  //       toast.success(data?.setAlert?.message);
  //     } else {
  //       toast.error(data?.setAlert?.message);
  //     }
  //     setisloading(false);
  //   } catch (err: any) {
  //     console.log(err);
  //     toast.error(err.message);
  //     setisloading(false);
  //   }
  // };
  return (
    <Spinner show={isloading}>
      <div className="container mt-4 mb-4 track-order-detail bg-white">
        <div className="h-100 pb-10">
          <div className="d-flex justify-content-between detail-top-box2 ms-2 px-3">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow arrow-icon"
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">Track Order</h5>
            </div>
          </div>
          <div className="track-card">
            <div className="ps-3 text-center">
              <p className="mb-1 purchase-title f-18">
                Order Status: {getOrderStatus()?.name}
              </p>
              <p className="mb-1 purchase-title f-18">
                Estimated Delivery: July 20, 2024
              </p>
            </div>

            <ol className="stepper mt-10 ">
              <li className="active">
                <p className="tb-title f-16">Order Confirmed</p>
                <p className="track-title">
                  {' '}
                  04-08-2024 <br /> 15:00 (GMT+8)
                </p>
              </li>
              <li className="active">
                <p className="tb-title f-16">Picked Up</p>
                <p className="track-title">
                  {' '}
                  04-08-2024 <br /> 17:00(GMT+8)
                </p>
              </li>
              <li className="active">
                <p className="tb-title f-16">In Transit</p>
              </li>
              <li className="active">
                <p className="tb-title f-16">Processing</p>
              </li>

              <li className="active">
                <p className="tb-title f-16">Ready for Pickup (Logistics)</p>
              </li>

              <li className="active">
                <p className="tb-title f-16">In Transit</p>
              </li>

              <li>
                <p className="tb-title f-16">Delivered</p>
              </li>
            </ol>
          </div>
          <div className="graph-map-card">
            <div className="row">
              <div className="col-4">
                <div className="ps-3 mt-4 mb-4">
                <div className="row">
                    <div className="col-7">
                      <Select
                        theme={selectColor}
                        styles={{
                          control: (base) => ({
                            ...base,
                            width: '185px', // Custom width
                          }),
                        }}
                        placeholder="Tracker(Summary)"
                        options={[
                          { label: 'All Summary', value: 'All Summary' },
                          {
                            label: (
                              <div className="d-flex gap-3">
                                <div>Pallet 1 Tracker</div>
                                <div className="tracker-yellow-dots"></div>
                              </div>
                            ),
                            value: 'Pallet 1 Tracker',
                          },
                          {
                            label: (
                              <div className="d-flex gap-3">
                                <div>Pallet 2 Tracker</div>
                                <div className="tracker-green-dots"></div>
                              </div>
                            ),
                            value: 'Pallet 2 Tracker',
                          },
                          {
                            label: (
                              <div className="d-flex gap-3">
                                <div>Pallet 3 Tracker</div>
                                <div className="tracker-yellow-dots"></div>
                              </div>
                            ),
                            value: 'Pallet 3 Tracker',
                          },
                        ]}

                        // defaultValue={{ label: orderDetails?.orderStatus, value: orderDetails?.orderStatus }}
                        // onChange={(e) => updateOrderStatus(e?.value!)}
                      />
                    </div>
                    <div className="col-1">
                      <div className="tracker-green-dots"></div>
                    </div>
                    <div className="col-3">
                      <div className="purchase-title">
                        Last data transmitted on 04/09/2024 | 09:23
                      </div>
                    </div>
                  </div>
                  <h3 className="purchase-title f-16 mt-1">Real Time Location</h3>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    zoom={10}
                    center={center}
                  >
                    <Marker position={center} />
                  </GoogleMap>
                </div>
              </div>
              <div className="col-8 ">
                <div className="d-flex justify-content-between">
                  <div className="ps-3 mt-4 mb-4">
                    <h3 className="purchase-title f-16">
                      {' '}
                      Temperature Monitoring
                    </h3>
                  </div>
                  {/* <div className="ps-3 mt-4 mb-4 d-flex gap-4">
                    <div>
                      <h3 className="purchase-title ">Set Alert</h3>
                    </div>
                    <div
                      className="d-flex flex-column gap-4"
                      style={{ marginTop: '-8px' }}
                    >
                      <div className="d-flex gap-2 align-items-center">
                        <div>
                          <label className="track-label">Higher Than (c)</label>
                        </div>
                        <div>
                          <input
                            type="number"
                            placeholder="10"
                            style={{ width: '150px' }}
                            value={MaxTemp}
                            onChange={(e: any) => setMaxTemp(e.target.value)}
                          />
                          <button
                            className="btn-filled ms-1 ml-2 h"
                            style={{ height: '32px' }}
                            onClick={SetAlertHandler}
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                      <div className="d-flex gap-2 align-items-center">
                        <div>
                          <label className="track-label">Lower Than (c)</label>
                        </div>
                        <div>
                          <input
                            type="number"
                            style={{ width: '150px' }}
                            placeholder="40"
                            value={MinTemp}
                            onChange={(e: any) => setMinTemp(e.target.value)}
                          />
                          <button
                            className="btn-filled ms-1 ml-2"
                            style={{ height: '32px' }}
                            onClick={SetAlertHandler}
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  </div> */}
                </div>
                <div style={{ width: '100%', height: '210px' }} className='mt-9'>
                  <Line data={data} />
                </div>
                <div className="row text-center mt-2 px-2">
                  <div className="col-4 border">
                    <p className="track-title">Cargo alert</p>
                    <h5 className="mt-4">0</h5>
                  </div>
                  <div className="col-4 border">
                    <p className="track-title">Cargo temperature (max)</p>
                    <h5 className="mt-4">19.3&deg;C</h5>
                  </div>
                  <div className="col-4 border">
                    <p className="track-title">Cargo temperature (min)</p>
                    <h5 className="mt-4">3.6&deg;C</h5>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="card-body p-0 pb-4 mt-3">
            <div className="table-responsive">
              <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox ">
                <thead className="">
                  <tr>
                    <th className="w-25">
                      <span>Time Stamp</span>
                      <span></span>
                    </th>
                    <th>
                      <span>Cargo Temperature</span>
                      <span></span>
                    </th>
                    <th>
                      <span>Temperature Threshold</span>
                      <span></span>
                    </th>
                    <th>
                      <span>Cargo Alert</span>
                      <span></span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {productList.length !== 0
                    ? productList.map((product: any) => {
                        return (
                          <tr key={product?.id} className="cursor-pointer">
                            <td>{product?.timeStamp}</td>
                            <td>{product?.cargo}</td>
                            <td>{product?.threshold}</td>
                            <td>
                              <img
                                src={product?.cargoAlert !== 1 ? rightVerified?.src : infoIcon?.src}
                                alt="tick"
                                width={18}
                                height={18}
                              />
                              <span>
                                {' '}
                                {product?.cargoAlert === 1 ? 'Yes' : 'No'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    : ''}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
};

export default TrackOrder;
