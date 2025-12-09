'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  GoogleMap,
  useLoadScript,
  Marker,
  Polyline,
} from '@react-google-maps/api';
import { Line } from 'react-chartjs-2';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import { ArrowLeft, Thermometer, Droplets, Battery } from 'lucide-react';
import moment from 'moment';
import Chart from 'chart.js/auto';
import { CategoryScale } from 'chart.js';
import Select from 'react-select';

import { GET_TRACK_ORDER_DETAILS } from 'apps/seller/graphql/queries/order';
import { formatDate } from 'apps/seller/utils/functions';
import { selectColor } from 'apps/seller/utils/functions';
import { socket } from 'apps/seller/utils/socket';
import { useSocketHook } from 'apps/seller/utils/useSocketHook';
import TrackerNotAssinged from 'apps/seller/components/integrityTracker/trackerNotFound';
import TrackerInformation from 'apps/seller/components/active-order/tracker-information';
import ContentCard from 'apps/seller/components/cards/ContentCard';
import Cookies from 'js-cookie';

import styles from './page.module.css';

Chart.register(CategoryScale);

interface TemperatureData {
  temp: string;
  timeStamp: string;
  alert: boolean;
}

interface TemperatureRecord {
  timeStamp: string;
  temp: number;
  alert: boolean;
}

interface HumidityRecord {
  createdAt: string;
  humidity: number;
}

interface BatteryRecord {
  createdAt: string;
  battery: number;
}

const TrackOrderPage = () => {
  const router = useRouter();
  const { id } = useParams();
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
  const [MaxTemp, setMaxTemp] = useState('');
  const [MinTemp, setMinTemp] = useState('');
  const [alertFrom, setAlertFrom] = useState('');
  const [alertTo, setAlertTo] = useState('');
  const token = Cookies.get('accessToken');

  useSocketHook();

  useEffect(() => {
    if (socket) {
      if (trackDataId !== 'AllSummary') {
        socket.on('successfullySubscribe', (data) => {});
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
        socket.on('successfullySubscribeToSummarize', (data) => {});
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
      socket.on('successfullySubscribeToLocationUpdate', (data) => {});
      socket.on('UpdatedLocations', (data) => {
        settrackData((prevData: any) => ({
          ...prevData, // Keep the existing fields
          liveLocation: [...prevData?.liveLocation, data?.liveLocation], // Merge liveLocation data
        }));
      });

      socket.emit('getLocationUpdates', { orderId: id });
    }
  }, [socket, trackDataId, id]);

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
        if (result?.data?.maxTemp) {
          setMaxTemp(result.data.maxTemp);
        }
        if (result?.data?.minTemp) {
          setMinTemp(result.data.minTemp);
        }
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
        if (result?.data?.maxTemp) {
          setMaxTemp(result.data.maxTemp);
        }
        if (result?.data?.minTemp) {
          setMinTemp(result.data.minTemp);
        }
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
  }, [trackDataId, token, id]);

  useEffect(() => {
    getTrackerList();
  }, [token, id]);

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

  const hasLiveLocation =
    Array.isArray(TrackOrderDetail?.liveLocation) &&
    TrackOrderDetail.liveLocation.length > 0;
  const isAllSummary = trackDataId === 'AllSummary';
  const integrityTracker = !!TrackOrderDetail?.integrityTracker;
  const trackerListExists =
    Array.isArray(trackerList) && trackerList.length > 0;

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

  const LastBatteryData = TrackOrderDetail?.battery?.length > 0
    ? TrackOrderDetail?.battery
        ?.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
    : null;

  // Chart data from real temperature data
  const chartData = {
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

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: function (value: any) {
            return value + '°';
          },
        },
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        ticks: {
          maxTicksLimit: 10,
        },
        grid: {
          display: false,
        },
      },
    },
  };

  const mapContainerStyle = {
    width: '100%',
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

  const handleTrackerChange = (selectedOption: any) => {
    setTackerId(selectedOption);
    setTrackDataId(selectedOption?.value);
  };

  return (
    <Spinner show={loading || !isLoaded}>
      <div className={styles.container}>
        <div className={styles.inner}>
          {/* Back Button */}
          <div className={styles.header}>
            <button
              className={styles.backButton}
              onClick={() => router.back()}
            >
              <ArrowLeft size={20} />
              <span>Back to Order Page</span>
            </button>
          </div>

          {/* Map + Temperature Monitor Section */}
          <div className={styles.mapGraphSection}>
            <div className={styles.mapGraphGrid}>
              {/* LEFT COLUMN - MAP */}
              <div className={styles.mapColumn}>
                {TrackOrderDetail?.integrityTracker && (
                  <div className={styles.trackerSelectWrapper}>
                    <Select
                      value={trackerId}
                      onChange={handleTrackerChange}
                      theme={selectColor}
                      styles={{
                        control: (base) => ({
                          ...base,
                          width: '100%',
                        }),
                      }}
                      placeholder="Tracker(Summary)"
                      options={[
                        { label: 'All Summary', value: 'AllSummary' },
                        ...(trackerList?.length > 0
                          ? trackerList.map((item: any) => ({
                              label: (
                                <div className="d-flex gap-2">
                                  <div>{item.name}</div>
                                  <div className={item?.name && className}></div>
                                </div>
                              ),
                              value: item.trackerId,
                            }))
                          : []),
                      ]}
                    />
                    <div className={styles.lastTransmittedInfo}>
                      Last data transmitted on {LastTransmittedData || 'N/A'}{' '}
                      {LastBatteryData?.battery &&
                        ` with ${LastBatteryData?.battery}% Battery`}
                    </div>
                  </div>
                )}

                {shouldShowMap && (
                  <>
                    <h3 className={styles.mapTitle}>Real Time Location</h3>
                    <div className={styles.mapWrapper}>
                      <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        zoom={10}
                        center={mapCenter}
                      >
                        {!isAllSummary && hasLiveLocation && (
                          <>
                            {TrackOrderDetail.liveLocation
                              .sort(
                                (a: any, b: any) =>
                                  new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
                              )
                              .map((marker: any, idx: any) => (
                                <Marker key={idx} position={{ lat: +marker.lat, lng: +marker.lan }} />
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
                    </div>
                  </>
                )}

                {/* Set Alert below map */}
                {integrityTracker && (
                  <div className={styles.alertSection}>
                    <h4 className={styles.alertTitle}>Set Alert</h4>
                    <div className={styles.alertInputs}>
                      <div className={styles.alertInputGroup}>
                        <input
                          type="text"
                          value={maxTemp?.temp || '0°C'}
                          readOnly
                          className={styles.alertInput}
                        />
                      </div>
                      <div className={styles.alertInputGroup}>
                        <label className={styles.alertLabel}>To</label>
                        <input
                          type="text"
                          value={minTemp?.temp || '0°C'}
                          readOnly
                          className={styles.alertInput}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN - TEMPERATURE MONITOR */}
              <div className={styles.temperatureColumn}>
                <div className={styles.temperatureHeader}>
                  <h3 className={styles.sectionTitle}>
                    Temperature Monitor
                  </h3>
                  <div className={styles.dateTime}>
                    {LastTransmittedData || 'N/A'}
                  </div>
                </div>

                {/* Grey container with tracker radios and chart */}
                {integrityTracker && trackerListExists && (
                  <div className={styles.trackerChartContainer}>
                    {/* Tracker Selection Radio Buttons */}
                    <div className={styles.trackerRadios}>
                      {/* All Summary option */}
                      <label className={styles.radioLabel}>
                        <input
                          type="radio"
                          name="tracker"
                          value="AllSummary"
                          checked={trackDataId === 'AllSummary'}
                          onChange={() => handleTrackerChange({ label: 'All Summary', value: 'AllSummary' })}
                        />
                        <div className={styles.radioContent}>
                          <span className={styles.trackerName}>All Summary</span>
                          {combinedRecords?.length > 0 && (
                            <div className={styles.trackerStats}>
                              <span>
                                <Thermometer size={14} className={styles.inlineIcon} /> {combinedRecords[0]?.temp || '--'}
                              </span>
                              <span>
                                <Droplets size={14} className={styles.inlineIcon} /> {combinedRecords[0]?.humidity ? `${combinedRecords[0].humidity.toFixed(2)}%` : '--'}
                              </span>
                              <span>
                                <Battery size={14} className={styles.inlineIcon} /> {combinedRecords[0]?.battery ? `${combinedRecords[0].battery}% Battery` : '--'}
                              </span>
                            </div>
                          )}
                        </div>
                      </label>
                      
                      {/* Individual tracker options */}
                      {trackerList.map((tracker: any, index: number) => {
                        // Get latest data for currently selected tracker
                        const showData = trackDataId === tracker.trackerId && combinedRecords?.length > 0;
                        
                        return (
                          <label key={tracker.trackerId || index} className={styles.radioLabel}>
                            <input
                              type="radio"
                              name="tracker"
                              value={tracker.trackerId}
                              checked={trackDataId === tracker.trackerId}
                              onChange={() => handleTrackerChange({ label: tracker.name, value: tracker.trackerId })}
                            />
                            <div className={styles.radioContent}>
                              <span className={styles.trackerName}>{tracker.name || tracker.trackerId}</span>
                              {showData && (
                                <div className={styles.trackerStats}>
                                  <span>
                                    <Thermometer size={14} className={styles.inlineIcon} /> {combinedRecords[0]?.temp || '--'}
                                  </span>
                                  <span>
                                    <Droplets size={14} className={styles.inlineIcon} /> {combinedRecords[0]?.humidity ? `${combinedRecords[0].humidity.toFixed(2)}%` : '--'}
                                  </span>
                                  <span>
                                    <Battery size={14} className={styles.inlineIcon} /> {combinedRecords[0]?.battery ? `${combinedRecords[0].battery}% Battery` : '--'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>

                    {/* Temperature Graph */}
                    {integrityTracker && (
                      <div className={styles.chartWrapper}>
                        <Line data={chartData} options={chartOptions} />
                      </div>
                    )}
                  </div>
                )}

                {/* Cargo Alert and Stats below grey container */}
                {integrityTracker && (
                  <div className={styles.alertStatsRow}>
                    {/* Middle: Cargo Alert */}
                    <div className={styles.cargoAlertBox}>
                      <p className={styles.statLabel}>Cargo alert</p>
                      <h5 className={styles.statValue}>{alertCount || '0'}</h5>
                    </div>

                    {/* Right: Maximum and Minimum */}
                    <div className={styles.maxMinBox}>
                      <div className={styles.maxMinItem}>
                        <p className={styles.statLabel}>Maximum</p>
                        <h5 className={styles.statValue}>{maxTemp?.temp || '0°C'}</h5>
                      </div>
                      <div className={styles.maxMinItem}>
                        <p className={styles.statLabel}>Minimum</p>
                        <h5 className={styles.statValue}>{minTemp?.temp || '0°C'}</h5>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tracker Information Table */}
          <TrackerInformation />
        </div>
      </div>
    </Spinner>
  );
};

export default TrackOrderPage;

