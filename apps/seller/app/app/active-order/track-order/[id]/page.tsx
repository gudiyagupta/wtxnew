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
            ...prevData,
            updatedAt: data?.updatedAt,
            alertCount: data?.alertCount,
            liveTemperature: [
              ...prevData?.liveTemperature,
              data?.liveTemperature,
            ],
            liveLocation: [...prevData?.liveLocation, data?.liveLocation],
            battery: [...prevData?.battery, data?.battery],
            humidity: [...prevData?.humidity, data?.humidity],
          }));
        });

        socket.emit('getTrackerData', { trackerId: trackDataId });
      } else {
        socket.on('successfullySubscribeToSummarize', (data) => {});
        socket.on('liveCommonTrackerData', (data) => {
          settrackData((prevData: any) => ({
            ...prevData,
            updatedAt: data?.updatedAt,
            alertCount: data?.alertCount,
            liveTemperature: [
              ...prevData?.liveTemperature,
              data?.liveTemperature,
            ],
            liveLocation: [...prevData?.liveLocation, data?.liveLocation],
            battery: [...prevData?.battery, data?.battery],
            humidity: [...prevData?.humidity, data?.humidity],
          }));
        });

        socket.emit('getAllTrackerData', { orderId: id });
      }
      socket.on('successfullySubscribeToLocationUpdate', (data) => {});
      socket.on('UpdatedLocations', (data) => {
        settrackData((prevData: any) => ({
          ...prevData,
          liveLocation: [...prevData?.liveLocation, data?.liveLocation],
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
    )?.format('MM/DD/YYYY | HH:mm');

  const hasLiveLocation =
    Array.isArray(TrackOrderDetail?.liveLocation) &&
    TrackOrderDetail.liveLocation.length > 0;
  const isAllSummary = trackDataId === 'AllSummary';
  const integrityTracker = !!TrackOrderDetail?.integrityTracker;
  const trackerListExists =
    Array.isArray(trackerList) && trackerList.length > 0;

  // Default to Vilnius, Lithuania center
  let mapCenter = { lat: 54.6872, lng: 25.2797 };
  if (hasLiveLocation && TrackOrderDetail?.liveLocation) {
    const lastLoc =
      TrackOrderDetail.liveLocation[TrackOrderDetail.liveLocation.length - 1];
    mapCenter = { lat: +lastLoc.lat, lng: +lastLoc.lan };
  } else if (TrackOrderDetail?.farmLocation) {
    mapCenter = {
      lat: +TrackOrderDetail.farmLocation.lat,
      lng: +TrackOrderDetail.farmLocation.lan,
    };
  }

  let shouldShowMap = false;
  if (!integrityTracker) {
    shouldShowMap = true;
  } else if (isAllSummary) {
    if (!trackerListExists) {
      shouldShowMap = true;
    } else {
      shouldShowMap = false;
    }
  } else {
    shouldShowMap = true;
  }

  const LastBatteryData =
    TrackOrderDetail?.battery?.length > 0
      ? TrackOrderDetail?.battery?.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0]
      : null;

  // Mock chart data matching UI - exact temperature curve
  // Temperature: starts at 27.5° at 14:00, rises to ~28° by 15:00, peaks at ~29° just before 16:00, 
  // drops to ~28° by 16:00, rises to ~28.8° by 17:00, levels at ~28.5° by 18:00
  const chartData = {
    labels: ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'],
    datasets: [
      {
        label: '',
        backgroundColor: 'rgba(200, 200, 200, 0.3)',
        borderColor: 'rgba(76, 223, 232, 1)',
        fill: true,
        data: [27.5, 27.8, 28, 29, 28, 28.2, 28.8, 28.7, 28.5],
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
        order: 2,
      },
      // Orange highlight for peak area (around 15:30, index 3)
      {
        label: '',
        backgroundColor: 'rgba(255, 165, 0, 0.4)',
        borderColor: 'transparent',
        fill: true,
        data: [null, null, 28, 29, 28, null, null, null, null],
        tension: 0.4,
        pointRadius: 0,
        borderWidth: 0,
        order: 1,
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
        min: 20,
        max: 30,
        ticks: {
          stepSize: 2,
          callback: function (value: any) {
            // Show only: 20°, 22°, 24°, 28°, 30°
            const allowedValues = [20, 22, 24, 28, 30];
            if (allowedValues.includes(value)) {
              return value + '°';
            }
            return '';
          },
        },
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        ticks: {
          maxTicksLimit: 5,
          callback: function(value: any, index: number, ticks: any[]) {
            const labels = ['14:00', '15:00', '16:00', '17:00', '18:00'];
            // Show labels at indices 0, 2, 4, 6, 8 (every 2nd point)
            if (index % 2 === 0 && index / 2 < labels.length) {
              return labels[index / 2];
            }
            return '';
          },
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
    }
    if (TrackOrderDetail?.maxTemp) {
      setMaxTemp(TrackOrderDetail.maxTemp);
    }
    if (TrackOrderDetail?.minTemp) {
      setMinTemp(TrackOrderDetail.minTemp);
    }
  }, [TrackOrderDetail]);

  const findMinMaxTemperatures = (LiveTempData: TemperatureData[]) => {
    if (!LiveTempData || LiveTempData.length === 0) {
      return { minTemp: null, maxTemp: null, alertCount: 0 };
    }

    let minTemp = LiveTempData?.[0];
    let maxTemp = LiveTempData?.[0];
    let alertCount = 0;

    LiveTempData?.forEach((item) => {
      const temperature = parseFloat(item?.temp?.split(' ')?.[0]);

      if (parseFloat(minTemp?.temp?.split(' ')?.[0]) > temperature) {
        minTemp = item;
      }

      if (parseFloat(maxTemp?.temp?.split(' ')?.[0]) < temperature) {
        maxTemp = item;
      }
      if (item.alert) {
        alertCount++;
      }
    });

    return { minTemp, maxTemp, alertCount };
  };

  const { minTemp, maxTemp, alertCount } = findMinMaxTemperatures(LiveTempData);


  const truncateToMinute = (timestamp: string): string => {
    return moment(timestamp)?.startOf('minute')?.toISOString();
  };

  const currentTime = moment();
  const lastUpdateTime = moment(LastTransmittedData, 'MM/DD/YYYY | HH:mm');
  const differenceInMinutes = currentTime.diff(lastUpdateTime, 'minutes');
  let className = '';
  if (differenceInMinutes <= 5) {
    className = 'tracker-green-dots';
  } else if (differenceInMinutes > 5 && differenceInMinutes <= 10) {
    className = 'tracker-yellow-dots';
  } else if (differenceInMinutes > 10 && differenceInMinutes <= 30) {
    className = 'tracker-orange-dots';
  } else if (differenceInMinutes > 30) {
    className = 'tracker-red-dots';
  }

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

    const matchingHumidityRecord = humidityRecords?.find(
      (humidityRecord) =>
        truncateToMinute(humidityRecord?.createdAt) === truncatedTempTime
    );
    const matchingBattingRecord = BatteryRecords?.find(
      (batteryRecord) =>
        truncateToMinute(batteryRecord?.createdAt) === truncatedTempTime
    );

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

  const selectedTrackerData =
    trackDataId !== 'AllSummary'
      ? combinedRecords?.filter((r: any) => {
          // Filter by selected tracker - adjust logic based on your data structure
          return true;
        })
      : combinedRecords;

  let currentTrackerTemp: string | number | null = null;
  if (selectedTrackerData?.length > 0 && selectedTrackerData[0]?.temp !== undefined) {
    const temp = selectedTrackerData[0].temp;
    if (typeof temp === 'string') {
      const tempStr = temp as string;
      currentTrackerTemp = tempStr.split(' ')?.[0] || null;
    } else if (typeof temp === 'number') {
      currentTrackerTemp = (temp as number).toString();
    }
  }
  const currentTrackerHumidity =
    selectedTrackerData?.length > 0 ? selectedTrackerData[0]?.humidity : null;
  const currentTrackerBattery =
    selectedTrackerData?.length > 0 ? selectedTrackerData[0]?.battery : null;

  if (loadError) {
    return <div>Error loading maps</div>;
  }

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
                <div className={styles.mapWrapper}>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    zoom={10}
                    center={mapCenter}
                  >
                    {hasLiveLocation && (
                      <>
                        {TrackOrderDetail?.liveLocation
                          ?.sort(
                            (a: any, b: any) =>
                              new Date(b.timeStamp).getTime() -
                              new Date(a.timeStamp).getTime()
                          )
                          ?.map((marker: any, idx: any) => (
                            <Marker
                              key={idx}
                              position={{ lat: +marker.lat, lng: +marker.lan }}
                            />
                          ))}
                        {TrackOrderDetail?.liveLocation &&
                          TrackOrderDetail.liveLocation.length > 1 && (
                            <Polyline
                              path={TrackOrderDetail.liveLocation.map(
                                (loc: any) => ({
                                  lat: +loc.lat,
                                  lng: +loc.lan,
                                })
                              )}
                              options={{
                                strokeColor: '#000000',
                                strokeOpacity: 1.0,
                                strokeWeight: 3,
                              }}
                            />
                          )}
                      </>
                    )}
                  </GoogleMap>
                </div>

                {/* Set Alert below map */}
                <div className={styles.alertSection}>
                  <h4 className={styles.alertTitle}>Set Alert</h4>
                  <div className={styles.alertInputs}>
                    <div className={styles.alertInputGroup}>
                      <input
                        type="text"
                        defaultValue="28.91 °C"
                        readOnly
                        className={styles.alertInput}
                      />
                    </div>
                    <div className={styles.alertInputGroup}>
                      <label className={styles.alertLabel}>To</label>
                      <input
                        type="text"
                        defaultValue="24.91 °C"
                        readOnly
                        className={styles.alertInput}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN - TEMPERATURE MONITOR */}
              <div className={styles.temperatureColumn}>
                <div className={styles.temperatureHeader}>
                  <h3 className={styles.sectionTitle}>
                    Temperature Monitor
                  </h3>
                  <div className={styles.dateTime}>
                    11/11/2025 | 19:02
                  </div>
                </div>

                {/* Grey container with tracker radios and chart */}
                <div className={styles.trackerChartContainer}>
                  {/* Tracker Selection Radio Buttons */}
                  <div className={styles.trackerRadios}>
                    <label className={styles.radioLabel}>
                      <input type="radio" name="tracker" value="1" />
                      <div className={styles.radioContent}>
                        <span className={styles.trackerName}>UDIDJ38344</span>
                        <div className={styles.trackerStats}>
                          <span>
                            <Thermometer size={14} className={styles.inlineIcon} /> 32 °C
                          </span>
                          <span>
                            <Droplets size={14} className={styles.inlineIcon} /> 65.03%
                          </span>
                          <span>
                            <Battery size={14} className={styles.inlineIcon} /> 100% Battery
                          </span>
                        </div>
                      </div>
                    </label>
                    <label className={styles.radioLabel}>
                      <input type="radio" name="tracker" value="2" defaultChecked />
                      <div className={styles.radioContent}>
                        <span className={styles.trackerName}>UDIDJ38344</span>
                        <div className={styles.trackerStats}>
                          <span>
                            <Thermometer size={14} className={styles.inlineIcon} /> 32 °C
                          </span>
                          <span>
                            <Droplets size={14} className={styles.inlineIcon} /> 65.03%
                          </span>
                          <span>
                            <Battery size={14} className={styles.inlineIcon} /> 100% Battery
                          </span>
                        </div>
                      </div>
                    </label>
                    <label className={styles.radioLabel}>
                      <input type="radio" name="tracker" value="3" />
                      <div className={styles.radioContent}>
                        <span className={styles.trackerName}>UDIDJ38344</span>
                        <div className={styles.trackerStats}>
                          <span>
                            <Thermometer size={14} className={styles.inlineIcon} /> 32 °C
                          </span>
                          <span>
                            <Droplets size={14} className={styles.inlineIcon} /> 65.03%
                          </span>
                          <span>
                            <Battery size={14} className={styles.inlineIcon} /> 100% Battery
                          </span>
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* Temperature Graph */}
                  <div className={styles.chartWrapper}>
                    <Line data={chartData} options={chartOptions} />
                  </div>
                </div>

                {/* Cargo Alert and Stats below grey container */}
                <div className={styles.alertStatsRow}>
                  {/* Middle: Cargo Alert */}
                  <div className={styles.cargoAlertBox}>
                    <p className={styles.statLabel}>Cargo alert</p>
                    <h5 className={styles.statValue}>0</h5>
                  </div>

                  {/* Right: Maximum and Minimum */}
                  <div className={styles.maxMinBox}>
                    <div className={styles.maxMinItem}>
                      <p className={styles.statLabel}>Maximum</p>
                      <h5 className={styles.statValue}>28.91 °C</h5>
                    </div>
                    <div className={styles.maxMinItem}>
                      <p className={styles.statLabel}>Minimum</p>
                      <h5 className={styles.statValue}>24.91 °C</h5>
                    </div>
                  </div>
                </div>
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

