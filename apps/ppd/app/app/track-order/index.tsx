'use client';
import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import Chart from 'chart.js/auto';
import { Line } from 'react-chartjs-2';
import { CategoryScale } from 'chart.js';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
// import toast from 'react-hot-toast';

import { GET_PPD_TRACK_ORDER } from 'apps/ppd/graphql/queries';
import rightVerified from '../../../assets/rightVerified.png';
import infoIcon from '../../../assets/info-temp-icon.png';

import moment from 'moment';

const labels = [
  '15Jul 2024 0h',
  '19Jul 2024 6h',
  '15Jul 2024 18h',
  '15Jul 2024 24h',
];
const TrackOrder = () => {
  Chart.register(CategoryScale);

  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [MaxTemp, setMaxTemp] = useState();
  const [MinTemp, setMinTemp] = useState();
  const [latitude, setlatitude] = useState();
  const [longitude, setlongitude] = useState();
  const [map, setMap] = React.useState(null);
  const [isloading, setisloading] = useState<boolean>(false);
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

  const mapContainerStyle = {
    width: '700px',
    height: '500px',
  };

  // const [setAlert] = useMutation(SET_TEMPERATURE_ALERT);
  const { data: trackData, loading } = useQuery(GET_PPD_TRACK_ORDER, {
    variables: {
      orderId: id,
    },
  });
  const TrackOrderDetail = trackData?.getOrderTracking?.data;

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

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
  });

  // const onLoad = React.useCallback(function callback(map:any) {
  //   // This is just an example of getting and using the map instance!!! don't just blindly copy!
  //   const bounds = new window.google.maps.LatLngBounds(center);
  //   map.fitBounds(bounds);

  //   setMap(map)
  // }, [])

  // const onUnmount = React.useCallback(function callback(map:any) {
  //   setMap(null)
  // }, [])

  const getOrderStatus = () => {
    // TrackOrderDetail?.orderStatus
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
  };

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
      if(TrackOrderDetail?.liveTemperature?.length > 0){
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
                Estimated Delivery:{' '}
                {TrackOrderDetail?.estimatedDeliveryDate
                  ? moment(TrackOrderDetail?.estimatedDeliveryDate).format(
                      'DD/MM/YYYY'
                    )
                  : 'N/A'}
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
              <li className="inactive">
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
              <div className="col-12">
                <div className="ps-3 mt-4 mb-4">
                  <h3 className="purchase-title f-16">Real Time Location</h3>
                  {TrackOrderDetail?.liveLocation?.length && isLoaded && (
                    <GoogleMap
                      mapContainerStyle={mapContainerStyle}
                      zoom={10}
                      center={{
                        lat:
                          +TrackOrderDetail?.liveLocation?.[
                            TrackOrderDetail?.liveLocation?.length - 1
                          ]?.lan || 72.2905715, // default latitude
                        lng:
                          +TrackOrderDetail?.liveLocation?.[
                            TrackOrderDetail?.liveLocation?.length - 1
                          ]?.lat || 80.6337262, // default longitude
                      }}
                    >
                      <Marker
                        position={{
                          lat:
                            +TrackOrderDetail?.liveLocation?.[
                              TrackOrderDetail?.liveLocation?.length - 1
                            ]?.lan || 72.2905715, // default latitude
                          lng:
                            +TrackOrderDetail?.liveLocation?.[
                              TrackOrderDetail?.liveLocation?.length - 1
                            ]?.lat || 80.6337262, // default longitude
                        }}
                      />
                    </GoogleMap>
                  )}
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-12 ">
                <div className="d-flex justify-content-between">
                  <div className="ps-3 mt-4 mb-4">
                    <h3 className="purchase-title f-16">
                      {' '}
                      Temperature Monitoring
                    </h3>
                  </div>
                </div>
                {TrackOrderDetail?.liveTemperature?.length > 0 && (
                  <div style={{ width: '700px', height: '400px' }}>
                    <Line data={data} />
                  </div>
                )}
                <div className="row text-center mt-2 px-2">
                  <div className="col-4 border">
                    <p className="track-title">Cargo alert</p>
                    <h5 className="mt-4">{TrackOrderDetail?.alertCount}</h5>
                  </div>
                  <div className="col-4 border">
                    <p className="track-title">Cargo temperature (max)</p>
                    <h5 className="mt-4">{MaxTemp || 0}&deg;C</h5>
                  </div>
                  <div className="col-4 border">
                    <p className="track-title">Cargo temperature (min)</p>
                    <h5 className="mt-4">{MinTemp || 0}&deg;C</h5>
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
                  {TrackOrderDetail?.liveTemperature?.length > 0
                    ? TrackOrderDetail?.liveTemperature?.map(
                        (product: any, idx: number) => {
                          return (
                            <tr key={idx} className="cursor-pointer">
                              <td>
                                {moment(product?.timeStamp).format(
                                  'DD/MM/YYYY HH:MM'
                                )}
                              </td>
                              <td>{product?.temp}</td>
                              <td>
                                <img
                                  src={
                                    +product?.temp?.split(' ')[0] >
                                      TrackOrderDetail?.maxTemp ||
                                    +product?.temp?.split(' ')[0] <
                                      TrackOrderDetail?.minTemp
                                      ? infoIcon?.src
                                      : rightVerified?.src
                                  }
                                  alt="tick"
                                  width={18}
                                  height={18}
                                />
                                <span>
                                  {' '}
                                  {+product?.temp?.split(' ')[0] >
                                    TrackOrderDetail?.maxTemp ||
                                  +product?.temp?.split(' ')[0] <
                                    TrackOrderDetail?.minTemp
                                    ? 'Yes'
                                    : 'No'}
                                </span>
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
