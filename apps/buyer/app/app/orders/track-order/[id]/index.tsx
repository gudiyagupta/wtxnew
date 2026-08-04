'use client';
import React, { useEffect, useState } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import {
  GoogleMap,
  useLoadScript,
  Marker,
  Polyline,
} from '@react-google-maps/api';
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
interface HumidityRecord {
  createdAt: string;
  humidity: number;
}
interface BatteryRecord {
  createdAt: string;
  battery: number;
}
// Create a linear gradient for the line color

import { CategoryScale } from 'chart.js';
import { SET_TEMPERATURE_ALERT } from 'apps/buyer/graphql/queries';
import { GET_ORDER_DETAIL } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { useMutation, useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import Stepper from 'apps/buyer/components/stepper/stepper';
import { socket } from '../../../../../utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { AlertTriangle, Route, ChevronRight } from 'lucide-react';
import TrackerNotAssinged from 'apps/buyer/components/integrityTracker/trackerNotFound';
import Cookies from 'js-cookie';
import FullRouteMapModal from './FullRouteMapModal';
const TrackOrder = () => {
  Chart.register(CategoryScale);
  const router = useRouter();
  const pathName = usePathname();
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
  const [isloading, setisloading] = useState<boolean>(false);
  const [showFullRoute, setShowFullRoute] = useState<boolean>(false);
  Chart.register(CategoryScale);
  const [setAlert] = useMutation(SET_TEMPERATURE_ALERT);
  const token = Cookies.get('accessToken');

  // Order detail supplies the delivery destination (and pickup) for the
  // "View Full Route" map. The tracking endpoints only carry farmLocation, so
  // destination coords/text come from the order model — preferred coords, else
  // geocode the address text inside the modal. This is a one-time order fetch;
  // it does not touch the tracking data or socket.
  const { data: orderDetailData } = useQuery(GET_ORDER_DETAIL, {
    variables: { getOrderId: id as string },
    skip: !id,
  });
  const orderDetail = orderDetailData?.getOrder?.data;

  // Called the custom Socket Hook
  useSocketHook(pathName);
  useEffect(() => {
    if (socket) {
      if (trackDataId !== 'AllSummary') {
        socket.on('successfullySubscribe', (data) => {
        });
        socket.on('liveTrackerData', (data) => {
          settrackData((prevData: any) => ({
            ...prevData, // Keep the existing fields
            updatedAt: data?.updatedAt, // Update only specific fields with new data
            alertCount: data?.alertCount,
            liveTemperature: [
              ...prevData?.liveTemperature,
              data?.liveTemperature,
            ],
            liveLocation: [...prevData?.liveLocation, data?.liveLocation], // Merge liveLocation data
            battery: [...prevData?.battery, data?.battery], // Merge battery data
            humidity: [...prevData?.humidity, data?.humidity], // Merge humidity data
          }));

        });

        socket.emit('getTrackerData', { trackerId: trackDataId });
      } else {
        socket.on('successfullySubscribeToSummarize', (data) => {
        });
        socket.on('liveCommonTrackerData', (data) => {
          settrackData((prevData: any) => ({
            ...prevData, // Keep the existing fields
            updatedAt: data?.updatedAt, // Update only specific fields with new data
            alertCount: data?.alertCount,
            liveTemperature: [
              ...prevData?.liveTemperature,
              data?.liveTemperature,
            ],
            liveLocation: [...prevData?.liveLocation, data?.liveLocation], // Merge liveLocation data
            battery: [...prevData?.battery, data?.battery], // Merge battery data
            humidity: [...prevData?.humidity, data?.humidity], // Merge humidity data
          }));
        });

        socket.emit('getAllTrackerData', { orderId: id });
      }
      socket.on('successfullySubscribeToLocationUpdate', (data) => {
      });
      socket.on('UpdatedLocations', (data) => {
        settrackData((prevData: any) => ({
          ...prevData, // Keep the existing fields

          liveLocation: [...prevData?.liveLocation, data?.liveLocation], // Merge liveLocation data
        }));
      });

      socket.emit('getLocationUpdates', { orderId: id });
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
        `${process?.env?.NEXT_PUBLIC_SOCKET_URL}/getTracker/${trackDataId}/${id}`,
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
        setloading(false);
        settrackData(result?.data);
      }
    } catch (error) {
      setloading(false);
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    if (trackDataId === 'AllSummary') {
      getDataByOrderId();
    } else {
      getDataByTrackerID();
    }
  }, [trackDataId, token]);
  const TrackOrderDetail = trackData;
  const LiveTempData = trackData?.liveTemperature;
  const LastTransmittedData: any =
    TrackOrderDetail?.liveTemperature?.length > 0 &&
    moment(
      TrackOrderDetail?.liveTemperature?.sort((a: any, b: any) => {
        return (
          new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
        );
      })[0]?.timeStamp
    )?.format('MM/DD/YY HH mm');

  const hasLiveLocation = Array.isArray(TrackOrderDetail?.liveLocation) && TrackOrderDetail.liveLocation.length > 0;
  const isAllSummary = trackDataId === 'AllSummary';
  const integrityTracker = !!TrackOrderDetail?.integrityTracker;
  const trackerListExists = Array.isArray(trackerList) && trackerList.length > 0;

  // Map center logic
  let mapCenter = { lat: 0, lng: 0 };
  if (hasLiveLocation) {
    // Use last live location
    const lastLoc = TrackOrderDetail.liveLocation[TrackOrderDetail.liveLocation.length - 1];
    mapCenter = { lat: +lastLoc.lat, lng: +lastLoc.lan };
  } else if (TrackOrderDetail?.farmLocation) {
    // Use farm location
    mapCenter = {
      lat: +TrackOrderDetail.farmLocation.lat,
      lng: +TrackOrderDetail.farmLocation.lan,
    };
  }

  // Map display condition
  let shouldShowMap = false;

  if (!integrityTracker) {
    // Tracker not required: always show map (live or farm location)
    shouldShowMap = true;
  } else if (isAllSummary) {
    // Tracker required, All Summary tab
    if (!trackerListExists) {
      // No trackers assigned at all: show map (farm location)
      shouldShowMap = true;
    } else {
      // Trackers assigned: never show map in All Summary
      shouldShowMap = false;
    }
  } else {
    // Tracker required, tracker tab
    shouldShowMap = true;
  }

  // ---- "View Full Route" (Feature A) derived values ----
  // Null when coords are missing/NaN or the (0,0) failure sentinel.
  const pickPlottableCoords = (
    lat: any,
    lng: any
  ): { lat: number; lng: number } | null => {
    const la = parseFloat(lat);
    const ln = parseFloat(lng);
    if (Number.isNaN(la) || Number.isNaN(ln)) return null;
    if (la === 0 && ln === 0) return null;
    return { lat: la, lng: ln };
  };

  // Current vehicle position = latest live-location point (lat/lan keys).
  const sortedLiveLocations = (
    Array.isArray(TrackOrderDetail?.liveLocation)
      ? TrackOrderDetail.liveLocation
      : []
  )
    .filter(Boolean)
    .sort(
      (a: any, b: any) =>
        new Date(a?.timeStamp || 0).getTime() -
        new Date(b?.timeStamp || 0).getTime()
    );
  const lastLiveLocation = sortedLiveLocations.length
    ? sortedLiveLocations[sortedLiveLocations.length - 1]
    : null;
  const currentPoint = lastLiveLocation
    ? pickPlottableCoords(lastLiveLocation.lat, lastLiveLocation.lan)
    : null;

  // Pickup (green): order pickup coords → tracking farmLocation → none.
  const pickupPoint =
    pickPlottableCoords(
      orderDetail?.pickupAddress?.latitude,
      orderDetail?.pickupAddress?.longitude
    ) ||
    pickPlottableCoords(
      TrackOrderDetail?.farmLocation?.lat,
      TrackOrderDetail?.farmLocation?.lan
    );

  // Destination (red): prefer real coords, else geocode the text in the modal.
  const destinationCoords = pickPlottableCoords(
    orderDetail?.deliveryAddress?.latitude,
    orderDetail?.deliveryAddress?.longitude
  );
  const destinationAddressText = [
    orderDetail?.deliveryAddress?.addressLine1,
    orderDetail?.deliveryAddress?.addressLine2,
    orderDetail?.deliveryAddress?.city,
    orderDetail?.deliveryAddress?.state,
    orderDetail?.deliveryAddress?.postalCode,
    orderDetail?.deliveryAddress?.country,
  ]
    .filter(Boolean)
    .join(', ');
  const transportedBy = orderDetail?.transportedBy || '';

  // Button only shows when a destination is plottable (coords or text).
  const canShowFullRoute =
    Boolean(destinationCoords) || destinationAddressText.trim().length > 0;

  const LastBatteryData =
    TrackOrderDetail?.battery?.length > 0
      ? TrackOrderDetail?.battery?.sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0]
      : null;
  const data = {
    labels:
      TrackOrderDetail?.liveTemperature?.length > 0
        ? TrackOrderDetail?.liveTemperature
          ?.sort((a: any, b: any) => {
            return (
              new Date(b.timeStamp).getTime() -
              new Date(a.timeStamp).getTime()
            );
          })
          ?.map((item: any) => {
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
            ? TrackOrderDetail?.liveTemperature
              ?.sort((a: any, b: any) => {
                return (
                  new Date(b.timeStamp).getTime() -
                  new Date(a.timeStamp).getTime()
                );
              })
              ?.map((item: any) => {
                return +item?.temp?.split(' ')[0];
              })
            : [],
      },
    ],
  };

  const mapContainerStyle = {
    // width: '300px',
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
  }, [TrackOrderDetail]);
  useEffect(() => {
    if (TrackOrderDetail?.minTemp && TrackOrderDetail?.maxTemp) {
      setMaxTemp(TrackOrderDetail?.maxTemp);
      setMinTemp(TrackOrderDetail?.minTemp);
    }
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
  const truncateToMinute = (timestamp: string): string => {
    return moment(timestamp)?.startOf('minute')?.toISOString();
  };

  useEffect(() => {
    getTrackerList();
  }, [token]);
  // Comapre with time
  const currentTime = moment();
  const lastUpdateTime = moment(LastTransmittedData, 'MM/DD/YY HH mm');
  const differenceInMinutes = currentTime.diff(lastUpdateTime, 'minutes');
  let className = '';
  if (differenceInMinutes === 5) {
    className = 'tracker-green-dots';
  } else if (differenceInMinutes > 5 && differenceInMinutes === 10) {
    className = 'tracker-yellow-dots';
  } else if (differenceInMinutes > 10 && differenceInMinutes === 30) {
    className = 'tracker-orange-dots';
  } else if (differenceInMinutes > 30) {
    className = 'tracker-red-dots';
  } else {
    className = '';
  }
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
  const humidityRecords: HumidityRecord[] = TrackOrderDetail?.humidity || [];
  const BatteryRecords: BatteryRecord[] = TrackOrderDetail?.battery || [];

  const combinedRecords = uniqueRecords.map((tempRecord) => {
    const truncatedTempTime = truncateToMinute(tempRecord?.timeStamp);

    // Find the matching humidity record
    const matchingHumidityRecord = humidityRecords?.find(
      (humidityRecord) =>
        truncateToMinute(humidityRecord?.createdAt) === truncatedTempTime
    );
    const matchingBattingRecord = BatteryRecords?.find(
      (batteryRecord) =>
        truncateToMinute(batteryRecord?.createdAt) === truncatedTempTime
    );

    // If matching humidity is found, add it to the temperature record
    return {
      ...tempRecord,
      humidity: matchingHumidityRecord
        ? matchingHumidityRecord.humidity
        : undefined,
      battery: matchingBattingRecord
        ? matchingBattingRecord.battery
        : undefined,
    };
  });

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
    setTackerId(selectedOption);
    setTrackDataId(selectedOption?.value);
  };

  return (
    <Spinner show={loading || !isLoaded}>
      <div className="container mt-9 mt-md-4 mb-4 track-order-detail bg-white">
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
                Detail={TrackOrderDetail || []}
                data={TrackOrderDetail?.changeLog || []}
              />
            </div>
          </div>

          {/* <div className="graph-map-card"> */}
            <div className="d-flex flex-column flex-md-row justify-content-center align-items-center justify-content-md-between">
              <div className="col-8 col-md-5">
                <div className="ps-3 mt-4 mb-4">
                  {(TrackOrderDetail?.transXOrderType === 'Transx_Pickup' ||
                    (TrackOrderDetail?.transXOrderType === 'Transx_Delivery' &&
                      TrackOrderDetail?.transxPo?.isBST)) &&
                    TrackOrderDetail?.integrityTracker && (
                      <div className="row">
                        <div className="col-6">
                          <Select
                            value={trackerId}
                            onChange={handleTrackerChange}
                            theme={selectColor}
                            styles={{
                              control: (base) => ({
                                ...base,
                                width: '185px',
                              }),
                            }}
                            placeholder="Tracker(Summary)"
                            options={[
                              { label: 'All Summary', value: 'AllSummary' },
                              ...(trackerList?.length > 0
                                ? trackerList.map((item: any) => ({
                                  label: (
                                    <div className="d-flex gap-3">
                                      <div>{item.name}</div>
                                      <div
                                        className={item?.name && className}
                                      ></div>
                                    </div>
                                  ),
                                  value: item.trackerId,
                                }))
                                : []),
                            ]}
                          />
                        </div>
                        <div className="col-1">
                          <div className={className}></div>
                        </div>
                        <div className="col-5">
                          <div className="purchase-title">
                            Last data transmitted on{' '}
                            {LastTransmittedData && LastTransmittedData}
                            {LastBatteryData?.battery &&
                              ` with ${LastBatteryData?.battery} % Battery`}
                          </div>
                        </div>
                      </div>
                    )}


                  {/* <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    zoom={10}
                    center={{
                      lat:
                        +TrackOrderDetail?.liveLocation?.[
                          TrackOrderDetail?.liveLocation?.length - 1
                        ]?.lat || TrackOrderDetail?.farmLocation?.lat, // default latitude

                      lng:
                        +TrackOrderDetail?.liveLocation?.[
                          TrackOrderDetail?.liveLocation?.length - 1
                        ]?.lan || TrackOrderDetail?.farmLocation?.lan, // default longitude
                    }}
                  >
                    {TrackOrderDetail?.liveLocation?.length &&
                      TrackOrderDetail?.liveLocation
                        ?.sort((a: any, b: any) => {
                          return (
                            new Date(b.timeStamp).getTime() -
                            new Date(a.timeStamp).getTime()
                          );
                        })
                        ?.map((marker: any, idx: number) => (
                          <Marker
                            key={idx}
                            position={{
                              lat: +marker?.lat, // default latitude
                              lng: +marker?.lan, // default longitude
                            }}
                          />
                        ))}
                    {TrackOrderDetail?.liveLocation?.length > 1 && (
                      <Polyline
                        path={TrackOrderDetail?.liveLocation?.map(
                          (loc: any) => ({
                            lat: +loc.lat,
                            lng: +loc.lan,
                          })
                        )}
                        options={{
                          strokeColor: '#87CEEB', // Sky blue (asmani) color
                          strokeOpacity: 1.0, // Fully opaque
                          strokeWeight: 6, // Thickness of the line
                        }}
                      />
                    )}
                  </GoogleMap> */}
                  {shouldShowMap && (
                    <>
                      <h3 className="purchase-title f-16 mt-1">
                        Real Time Location
                      </h3>
                      <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        zoom={10}
                        center={mapCenter}
                      >
                        {/* Only show markers/polyline if liveLocation exists and not AllSummary */}
                        {!isAllSummary && hasLiveLocation && (
                          <>
                            {TrackOrderDetail.liveLocation
                              .sort((a: any, b: any) => new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime())
                              .map((marker: any, idx: any) => (
                                <Marker
                                  key={idx}
                                  position={{ lat: +marker.lat, lng: +marker.lan }}
                                />
                              ))}
                            {TrackOrderDetail.liveLocation.length > 1 && (
                              <Polyline
                                path={TrackOrderDetail.liveLocation.map((loc: any) => ({
                                  lat: +loc.lat,
                                  lng: +loc.lan,
                                }))}
                                options={{
                                  strokeColor: '#87CEEB',
                                  strokeOpacity: 1.0,
                                  strokeWeight: 6,
                                }}
                              />
                            )}
                          </>
                        )}
                      </GoogleMap>
                      {/* {!isAllSummary && !hasLiveLocation && (
                        <div>No data available yet</div>
                      )} */}
                    </>
                  )}

                  {/* View Full Route (Feature A) — shown only when a destination
                      is plottable (real coords or address text to geocode). */}
                  {canShowFullRoute && (
                    <div
                      role="button"
                      onClick={() => setShowFullRoute(true)}
                      className="cursor-pointer mt-3"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '12px 14px',
                        border: '1px solid #e5e7eb',
                        borderRadius: 10,
                        background: '#fff',
                      }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          background: '#eef4ff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Route size={20} color="#0d63f3" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          className="purchase-title"
                          style={{ fontWeight: 600 }}
                        >
                          View Full Route
                        </div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>
                          Pickup, current location &amp; destination
                        </div>
                      </div>
                      <ChevronRight size={20} color="#9ca3af" />
                    </div>
                  )}
                </div>
              </div>
              <div className="col-8 col-md-5">
                {(TrackOrderDetail?.transXOrderType === 'Transx_Pickup' ||
                  (TrackOrderDetail?.transXOrderType === 'Transx_Delivery' &&
                    TrackOrderDetail?.transxPo?.isBST)) &&
                  TrackOrderDetail?.integrityTracker && (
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
                            <div className="d-flex">
                              <input
                                type="number"
                                placeholder="0"
                                style={{ width: '150px' }}
                                value={MaxTemp}
                                onChange={(e: any) =>
                                  setMaxTemp(e.target.value)
                                }
                              />
                              <button
                                className="btn-filled ms-1 ml-2 h"
                                style={{ height: '32px' }}
                                onClick={SetAlertHandler}
                              >
                                {TrackOrderDetail?.maxTemp ? 'Edit' : 'Save'}
                              </button>
                            </div>
                          </div>
                          <div className="d-flex gap-2 align-items-center">
                            <div>
                              <label className="track-label">
                                Lower Than (°C)
                              </label>
                            </div>
                            <div className="d-flex">
                              <input
                                type="number"
                                style={{ width: '150px' }}
                                placeholder="0"
                                value={MinTemp}
                                onChange={(e: any) =>
                                  setMinTemp(e.target.value)
                                }
                              />
                              <button
                                className="btn-filled ms-1 ml-2"
                                style={{ height: '32px' }}
                                onClick={SetAlertHandler}
                              >
                                {TrackOrderDetail?.minTemp ? 'Edit' : 'Save'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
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
                    <TrackerNotAssinged />
                  </>
                )}
              </div>
            </div>
          {/* </div> */}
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
                          <span>Humidity</span>
                          <span></span>
                        </th>
                        <th>
                          <span>Cargo Alert</span>
                          <span></span>
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {combinedRecords?.length > 0 ? (
                        combinedRecords
                          ?.sort((a: any, b: any) => {
                            return (
                              new Date(b.timeStamp).getTime() -
                              new Date(a.timeStamp).getTime()
                            );
                          })
                          ?.map((product: any, idx: number) => {
                            return (
                              <tr key={idx} className="cursor-pointer">
                                <td>
                                  {moment(product?.timeStamp)?.format(
                                    'MM/DD/YY HH mm ss'
                                  )}
                                </td>
                                <td>{product?.temp}</td>
                                <td>{Number(product.humidity).toFixed(2)} %</td>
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

      {/* Full-screen route map. Reuses this page's live trackData (current
          position + farmLocation) — no new tracking fetch and no second socket.
          Destination comes from the order's delivery address. */}
      <FullRouteMapModal
        isOpen={showFullRoute}
        onClose={() => setShowFullRoute(false)}
        isLoaded={isLoaded}
        currentPoint={currentPoint}
        pickupPoint={pickupPoint}
        destinationCoords={destinationCoords}
        destinationAddressText={destinationAddressText}
        transportedBy={transportedBy}
      />
    </Spinner>
  );
};

export default TrackOrder;
