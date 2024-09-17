'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import rightVerified from '../../../../../assets/rightVerified.png';
import infoIcon from '../../../../../assets/info-temp-icon.png';
// import React from "react";
import Select from 'react-select';
import Chart from 'chart.js/auto';
import { Line } from 'react-chartjs-2';
import { selectColor } from 'apps/buyer/utils/functions';
import moment from 'moment';

interface TemperatureData {
  temp: string; // Assuming temperature is in string format like '35.09 °C'
  timeStamp: string;
  alert: boolean;
}
interface TemperatureRecord {
  timeStamp: string;
  temp: number;
  alert: boolean;
}

interface TrackOrderDetail {
  liveTemperature?: TemperatureRecord[];
}

// Create a linear gradient for the line color

import { CategoryScale } from 'chart.js';
import {
  SET_TEMPERATURE_ALERT,
} from 'apps/buyer/graphql/queries';
import { useMutation, useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import Stepper from 'apps/buyer/components/stepper/stepper';
import { socket } from '../../../../../utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
const TrackOrder = () => {
  Chart.register(CategoryScale);
  const router = useRouter();
  const [latitude, setlatitude] = useState(0);
  const [trackerList, setTrackerList] = useState<any>([]);
  const [loading, setloading] = useState<boolean>(false);
  const [trackData, settrackData] = useState<any>([]);
  const [trackDataId, setTrackDataId] = useState('AllSummary');
  const [trackerId, setTackerId] = useState<any>({
    label: 'All Summary',
    value: 'AllSummary',
  });
  const [longitude, setlongitude] = useState(0);
  const { id } = useParams();
  const [MaxTemp, setMaxTemp] = useState('');
  const [MinTemp, setMinTemp] = useState('');
  const NUMBER_OF_STEPS = 7;
  const [isloading, setisloading] = useState<boolean>(false);
  Chart.register(CategoryScale);
  const [setAlert] = useMutation(SET_TEMPERATURE_ALERT);
  const token = window.localStorage.getItem('accessToken');
  useSocketHook();
  console.log('socket', socket);
  useEffect(() => {
    if (socket) {
      socket.on('successfullySubscribe', (data) => {
        console.log('Subscription successful:', data);
      });
      socket.on('liveTrackerData', (data) => {
        console.log('Live Tracker Data:', data);
      });

      socket.emit('getTrackerData', { trackerId: '727582727' });
      // return () => {
      //   // @ts-ignore
      //   socket.off('successfullySubscribe');
      //   // @ts-ignore
      //   socket.off('liveTrackerData');
      // };
    }
  }, [socket, trackDataId]);
  const getTrackerList = async () => {
    setloading(true);
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getOrderTracker/${id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();
      if (result) {
        console.log('trackerList', result);
        setloading(false);
        setTrackerList(result?.data);
      }
    } catch (error) {
      setloading(false);
      console.error('Error:', error);
    }
  };
  const getDataByOrderId = async () => {
    setloading(true);
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getCommonTracking/${id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();
      if (result) {
        console.log('result from Order Id', result);
        setloading(false);
        settrackData(result?.data);
      }
    } catch (error) {
      setloading(false);
      console.error('Error:', error);
    }
  };
  const getDataByTrackerID = async () => {
    setloading(true);
    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getTracker/${trackDataId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();
      if (result) {
        console.log('result from TrackerId', result);
        setloading(false);
        settrackData(result?.data);
      }
    } catch (error) {
      setloading(false);
      console.error('Error:', error);
    }
  };
  console.log('trackerID', trackerId);
  useEffect(() => {
    if (trackDataId === 'AllSummary') {
      getDataByOrderId();
    } else {
      getDataByTrackerID();
    }
  }, [trackDataId, token]);
  const TrackOrderDetail = trackData;
  console.log('trackerorderdetail', TrackOrderDetail);
  const LiveTempData = trackData?.liveTemperature;
  const data = {
    labels:
      TrackOrderDetail?.liveTemperature?.length > 0
        ? TrackOrderDetail?.liveTemperature?.map((item: any) => {
            return moment(item?.timeStamp)?.format('MM/DD/YY HH mm');
          })
        : [],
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
            : [],
      },
    ],
  };

  const mapContainerStyle = {
    width: '300px',
    height: '420px',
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
      }
    }
    setMaxTemp(TrackOrderDetail?.maxTemp);
    setMinTemp(TrackOrderDetail?.minTemp);
  }, [TrackOrderDetail]);

  const findMinMaxTemperatures = (LiveTempData: TemperatureData[]) => {
    if (LiveTempData?.length === 0) {
      return { minTemp: null, maxTemp: null };
    }

    // Initialize minTemp and maxTemp with the first element
    let minTemp = LiveTempData?.[0];
    let maxTemp = LiveTempData?.[0];
    let alertCount = 0;

    // Iterate through the array to find min and max temperatures
    LiveTempData?.forEach((item) => {
      // Extract numeric value from temperature string (assuming format 'XX.XX °C')
      const temperature = parseFloat(item?.temp?.split(' ')?.[0]);

      // Update minTemp if current temperature is lower
      if (parseFloat(minTemp?.temp?.split(' ')?.[0]) > temperature) {
        minTemp = item;
      }

      // Update maxTemp if current temperature is higher
      if (parseFloat(maxTemp?.temp?.split(' ')?.[0]) < temperature) {
        maxTemp = item;
      }
      if (item.alert) {
        alertCount++;
      }
    });

    return { minTemp, maxTemp, alertCount };
  };

  // Usage
  const { minTemp, maxTemp, alertCount } = findMinMaxTemperatures(LiveTempData);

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
  };
  const truncateToMinute = (timestamp: string): string => {
    return moment(timestamp)?.startOf('minute')?.toISOString();
  };

  useEffect(() => {
    getTrackerList();
  }, [token]);
  // Filter out records with duplicate timestamps based on minute precision
  const uniqueRecords: TemperatureRecord[] = TrackOrderDetail?.liveTemperature
    ? TrackOrderDetail?.liveTemperature?.reduce(
        (acc: TemperatureRecord[], current: TemperatureRecord) => {
          const truncatedCurrent = truncateToMinute(current?.timeStamp);
          const exists = acc?.some(
            (item) => truncateToMinute(item?.timeStamp) === truncatedCurrent
          );
          if (!exists) {
            return [...acc, current];
          }
          return acc;
        },
        []
      )
    : [];

  console.log('uniqueRecords', uniqueRecords);
  const SetAlertHandler = async () => {
    setisloading(true);
    try {
      if (Number(MinTemp) === 0 || Number(MaxTemp) === 0) {
        toast.error('min and max temperature are mandatory');
        return;
      }

      const { data } = await setAlert({
        variables: {
          input: {
            maxTemp: Number(MaxTemp),
            minTemp: Number(MinTemp),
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

  const handleTrackerChange = (selectedOption: any) => {
    setTackerId(selectedOption); // Set the selected option
    setTrackDataId(selectedOption?.value);
    // console.log('Selected Tracker ID: ', selectedOption?.value);
  };
  console.log('trackerList', trackerList);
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
          <div className="track-card mt-4 mb-4">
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
            <div className="custom-stepper">
              <Stepper
                currentStep={TrackOrderDetail?.changeLog?.length - 1}
                numberOfSteps={NUMBER_OF_STEPS}
                Detail={TrackOrderDetail || []}
                data={TrackOrderDetail?.changeLog || []}
              />
            </div>
          </div>

          <div className="graph-map-card">
            <div className="row">
              <div className="col-4">
                <div className="ps-3 mt-4 mb-4">
                  <div className="row">
                    <div className="col-7">
                      {/* <select
                      className="track-select "
                        placeholder="Tracker(Summary)"
                        value={trackerId}
                        onChange={(e) => {
                          setTackerId(e.target.value);
                        }}
                      >
                        <option value="AllSummary" selected>
                          All Summary 
                        </option>
                        <option value="727582727">
                          {' '}
                          <div className="d-flex gap-3">
                            <div>Pallet 1 Tracker <span className="tracker-yellow-dots"></span></div>
                            <div className="tracker-yellow-dots"></div>
                          </div>
                        </option>
                        <option value="727582728">
                          {' '}
                          <div className="d-flex gap-3">
                            <div>Pallet 2 Tracker</div>
                            <div className="tracker-yellow-dots"></div>
                          </div>
                        </option>
                        <option value="7275827277">
                          {' '}
                          <div className="d-flex gap-3">
                            <div>Pallet 3 Tracker</div>
                            <div className="tracker-yellow-dots"></div>
                          </div>
                        </option>
                      </select> */}
                      <Select
                        value={trackerId} // Controlled value
                        onChange={handleTrackerChange} // Update state on selection change
                        theme={selectColor}
                        styles={{
                          control: (base) => ({
                            ...base,
                            width: '185px', // Custom width
                          }),
                        }}
                        placeholder="Tracker(Summary)"
                        options={[
                          { label: 'All Summary', value: 'AllSummary' }, // Static option
                          // Dynamic mapping of trackerList
                          ...(trackerList?.length > 0
                            ? trackerList.map((item: any) => ({
                                label: (
                                  <div className="d-flex gap-3">
                                    <div>{item.name}</div>{' '}
                                    {/* Assuming 'name' is the tracker name */}
                                    <div
                                      className={`tracker-${item.color}-dots`}
                                    ></div>{' '}
                                    {/* Assuming 'color' represents dot color */}
                                  </div>
                                ),
                                value: item.trackerId, // Assuming 'trackerId' is the unique value
                              }))
                            : []),
                        ]}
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

                  <h3 className="purchase-title f-16 mt-1">
                    Real Time Location
                  </h3>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    zoom={10}
                    center={{
                      lat:
                        +TrackOrderDetail?.liveLocation?.[
                          TrackOrderDetail?.liveLocation?.length - 1
                        ]?.lat || 72.2905715, // default latitude
                      lng:
                        +TrackOrderDetail?.liveLocation?.[
                          TrackOrderDetail?.liveLocation?.length - 1
                        ]?.lan || 80.6337262, // default longitude
                    }}
                  >
                    {TrackOrderDetail?.liveLocation?.length &&
                      TrackOrderDetail?.liveLocation?.map(
                        (marker: any, idx: number) => (
                          <Marker
                            key={idx}
                            position={{
                              lat: +marker?.lat, // default latitude
                              lng: +marker?.lan, // default longitude
                            }}
                          />
                        )
                      )}
                  </GoogleMap>
                  {/* {TrackOrderDetail?.liveLocation?.length > 0 ? (
                    <GoogleMap
                      mapContainerStyle={mapContainerStyle}
                      zoom={10}
                      center={{
                        lat:
                          +TrackOrderDetail?.liveLocation?.[
                            TrackOrderDetail?.liveLocation?.length - 1
                          ]?.lat || 72.2905715, // default latitude
                        lng:
                          +TrackOrderDetail?.liveLocation?.[
                            TrackOrderDetail?.liveLocation?.length - 1
                          ]?.lan || 80.6337262, // default longitude
                      }}
                    >
                      {TrackOrderDetail?.liveLocation?.map(
                        (marker: any, idx: number) => (
                          <Marker
                            key={idx}
                            position={{
                              lat: +marker?.lat || 72.2905715, // default latitude
                              lng: +marker?.lan || 80.6337262, // default longitude
                            }}
                          />
                        )
                      )}
                    </GoogleMap>
                  ) : (
                    <div className='d-flex align-items-center justify-content-center' style={{height:"350px"}}>
                      <h5>
                      No Location found

                      </h5>
                      </div>
                  )} */}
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
                          <label className="track-label">
                            Higher Than (°C)
                          </label>
                        </div>
                        <div>
                          <input
                            type="number"
                            placeholder="0"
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
                          <label className="track-label">Lower Than (°C)</label>
                        </div>
                        <div>
                          <input
                            type="number"
                            style={{ width: '150px' }}
                            placeholder="0"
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
                {TrackOrderDetail?.integrityTracker ? (
                  <>
                    <div
                      style={{
                        width: '100%',
                        height: '350px',
                        marginTop: '9px',
                      }}
                    >
                      <Line data={data} />
                    </div>
                    <div className="row text-center mt-2 px-2">
                      <div className="col-4 border">
                        <p className="track-title">Cargo alert</p>
                        <h5 className="mt-4">{alertCount || '0'}</h5>
                      </div>
                      <div className="col-4 border">
                        <p className="track-title">Cargo temperature (max)</p>
                        <h5 className="mt-4">{maxTemp?.temp || '0°C'}</h5>
                      </div>
                      <div className="col-4 border">
                        <p className="track-title">Cargo temperature (min)</p>
                        <h5 className="mt-4">{minTemp?.temp || '0°C'}</h5>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="blurred-background mt-9">
                      <p>
                        Integrity tracker is not associated with this order.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          {TrackOrderDetail?.integrityTracker && (
            <>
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
                      {uniqueRecords?.length > 0 ? (
                        uniqueRecords?.map((product: any, idx: number) => {
                          return (
                            <tr key={idx} className="cursor-pointer">
                              <td>
                                {moment(product?.timeStamp)?.format(
                                  'MM/DD/YY HH mm'
                                )}
                              </td>
                              <td>{product?.temp}</td>
                              <td>
                                <img
                                  src={
                                    product?.alert
                                      ? rightVerified?.src
                                      : infoIcon?.src
                                  }
                                  alt="tick"
                                  width={18}
                                  height={18}
                                />
                                <span> {product?.alert ? 'Yes' : 'No'}</span>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={3} className="text-center">
                            No records found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Spinner>
  );
};

export default TrackOrder;
