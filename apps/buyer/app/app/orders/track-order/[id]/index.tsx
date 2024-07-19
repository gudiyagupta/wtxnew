'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import cargo from '../../../../../assets/cargoVerified.png';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
// import React from "react";
import Chart from 'chart.js/auto';
import { Line } from 'react-chartjs-2';
import moment from 'moment';

const labels = [
  '15Jul 2024 0h',
  '19Jul 2024 6h',
  '15Jul 2024 18h',
  '15Jul 2024 24h',
];
// Create a linear gradient for the line color

import { CategoryScale } from 'chart.js';
import {
  GET_BUYER_TRACK_ORDER,
  SET_TEMPERATURE_ALERT,
} from 'apps/buyer/graphql/queries';
import { useMutation, useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import Stepper from 'apps/buyer/components/stepper/stepper';
const TrackOrder = () => {
  Chart.register(CategoryScale);
  const router = useRouter();
  const [latitude, setlatitude] = useState(0);
  const [longitude, setlongitude] = useState(0);
  const { id } = useParams();
  const [MaxTemp, setMaxTemp] = useState('');
  const [maxcData, setMaxcData] = useState('');
  const [minData, setMinData] = useState('');
  const [MinTemp, setMinTemp] = useState('');
  const NUMBER_OF_STEPS = 7;
  const [isloading, setisloading] = useState<boolean>(false);
  Chart.register(CategoryScale);
  const [setAlert] = useMutation(SET_TEMPERATURE_ALERT);
  const { data: trackData, loading } = useQuery(GET_BUYER_TRACK_ORDER, {
    variables: {
      orderId: id,
    },
  });
  const TrackOrderDetail = trackData?.getOrderTracking?.data;

  console.log('TrackOrderDetail', TrackOrderDetail);
  const data = {
    labels:
      TrackOrderDetail?.liveTemperature?.length > 0
        ? TrackOrderDetail?.liveTemperature?.map((item: any) => {
            return moment(item?.timeStamp).format('DD/MM/YYYY HH:MM');
          })
        : ['15Jul 2024 0h', '15Jul 2024 0h', '15Jul 2024 0h'],
    datasets: [
      {
        label: '', // Empty string to remove the label
        backgroundColor: 'rgba(76, 223, 232, 1)',
        borderColor: 'rgba(76, 223, 232, 1)',

        data:
          TrackOrderDetail?.liveTemperature?.length > 0
            ? TrackOrderDetail?.liveTemperature?.map((item: any) => {
                return +item?.temp?.split(' ')[0];
              })
            : [12, 26, 72, 11],
      },
    ],
  };

  const mapContainerStyle = {
    width: '280px',
    height: '340px',
  };

  const center = {
    lat: latitude, // default latitude
    lng: longitude, // default longitude
  };
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
  });

  if (loadError) {
    return <div>Error loading maps</div>;
  }
  useEffect(() => {
    if (TrackOrderDetail?.liveLocation?.length) {
      setlatitude(
        TrackOrderDetail?.liveLocation?.[
          TrackOrderDetail?.liveLocation?.length + 1
        ]?.lan
      );
      setlongitude(
        TrackOrderDetail?.liveLocation?.[
          TrackOrderDetail?.liveLocation?.length + 1
        ]?.lat
      );
      if (TrackOrderDetail?.liveTemperature?.length > 0) {
        const tempData = TrackOrderDetail?.liveTemperature.map((item: any) => {
          return +item.temp?.split(' ')[0];
        });
        const min: any = Math.min(...tempData);
        const max: any = Math.max(...tempData);

        setMaxTemp(max);
        setMinTemp(min);
  
      }
    }
  }, [TrackOrderDetail]);
  useEffect(() => {
    if (TrackOrderDetail) {
      setMaxcData(TrackOrderDetail?.maxTemp);
      setMinData(TrackOrderDetail?.minTemp);
    }
  }, [TrackOrderDetail]);
  const getOrderStatus = () => {
 
  switch (TrackOrderDetail?.orderStatus) {
    case 'OPEN':
      return { name: 'Open', class: 'status_open' };
    case 'READY_FOR_PICKUP_SELLER':
      return { name: 'Ready for pickup', class: 'status_pickup' };
    case 'IN_TRANSIT_PPD':
      return { name: 'In Transit PPD', class: 'status_transnit' };
    case 'IN_TRANSIT':
      return { name: 'In Transit', class: 'status_transnit' };
    case 'PROCESSING':
      return { name: 'Processing', class: 'status_open' };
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
  }
  const SetAlertHandler = async () => {
    setisloading(true);
    try {
      const { data } = await setAlert({ 
        variables: {
          input: {
            maxTemp: MaxTemp === '' ? maxcData : Number(MaxTemp),
            minTemp: MinTemp === '' ? minData : Number(MinTemp),
            orderId: id,
          },
        },
      });
      if (data?.setAlert?.success) {
        toast.success(data?.setAlert?.message);
        setTimeout(() => {
          window.location.reload();
        }, 300);
      } else {
        toast.error(data?.setAlert?.message);
      }
      setisloading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setisloading(false);
    }
  };
  return (
    <Spinner show={loading || !isLoaded}>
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
                Estimated Delivery:   {TrackOrderDetail?.estimatedDeliveryDate
                  ? moment(TrackOrderDetail?.estimatedDeliveryDate).format(
                      'DD/MM/YYYY'
                    )
                  : 'N/A'}
              </p>
            </div>
            <div className="custom-stepper">
              <Stepper
                currentStep={TrackOrderDetail?.changeLog?.length - 1}
                numberOfSteps={NUMBER_OF_STEPS}
                data={TrackOrderDetail?.changeLog || []}
              />
            </div>

            {/* <ol className="stepper mt-10 ">
              {TrackOrderDetail?.changeLog?.map((step: any) => (
                <li key={step.userId} className="active">
                  <p className="tb-title f-16">{step.orderStatus}</p>
                  {step.timestamp && (
                    <p className="track-title">
                      {moment(step.timestamp)?.format('YY/MM/DD HH:mm')}
                    </p>
                  )}
                </li>
              ))}
            </ol> */}
          </div>
          <div className="graph-map-card">
            <div className="row">
              <div className="col-4">
                <div className="ps-3 mt-4 mb-4">
                  <h3 className="purchase-title f-16">Real Time Location</h3>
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
                  <div className="ps-3 mt-4 mb-4 d-flex gap-4">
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
                  </div>
                </div>
                <div style={{ width: '100%', height: '210px' }}>
                  <Line data={data} />
                </div>
                <div className="row text-center mt-2 px-2">
                  <div className="col-4 border">
                    <p className="track-title">Cargo alert</p>
                    <h5 className="mt-4">{TrackOrderDetail?.alertCount||"0"}</h5>
                  </div>
                  <div className="col-4 border">
                    <p className="track-title">Cargo temperature (max)</p>
                    <h5 className="mt-4">{TrackOrderDetail?.maxTemp||"0"}&deg;C</h5>
                  </div>
                  <div className="col-4 border">
                    <p className="track-title">Cargo temperature (min)</p>
                    <h5 className="mt-4">{TrackOrderDetail?.minTemp||"0"}&deg;C</h5>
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
                      <span>Cargo Alert</span>
                      <span></span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {TrackOrderDetail?.liveTemperature?.length !== 0
                    ? TrackOrderDetail?.liveTemperature?.map(
                        (product: any, index: number) => {
                          return (
                            <tr key={index} className="cursor-pointer">
                              <td>
                                {moment
                                  ?.unix(product?.timeStamp)
                                  ?.format('YY/MM/DD HH:mm')}
                              </td>
                              <td>{product?.temp} </td>
                              {/* <td>{product?.threshold}</td> */}
                              <td>
                                <img
                                  src={cargo?.src}
                                  alt="tick"
                                  width={18}
                                  height={18}
                                />
                                <span> {product?.alert ? 'Yes' : 'No'}</span>
                              </td>
                            </tr>
                          );
                        }
                      )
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
