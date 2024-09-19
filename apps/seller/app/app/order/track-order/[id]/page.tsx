'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import { Line } from 'react-chartjs-2';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';

import rightVerified from '../../../../../assets/rightVerified.png';
import infoIcon from '../../../../../assets/info-temp-icon.png';

import Chart from 'chart.js/auto';
import { CategoryScale } from 'chart.js';
import moment from 'moment';
// import Stepper from 'apps/buyer/components/stepper/stepper';
import { GET_TRACK_ORDER_DETAILS } from 'apps/seller/graphql/queries/order';
import { formatDate } from 'apps/seller/utils/functions';
import { selectColor } from 'apps/seller/utils/functions';
import Select from 'react-select';

import './index.css';
import Stepper from 'apps/seller/components/stepper/stepper';
import { socket } from 'apps/seller/utils/socket';
import { useSocketHook } from 'apps/seller/utils/useSocketHook';

interface TemperatureData {
  temp: string; // Assuming temp is in string format like '35.09 °C'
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
interface TrackOrderDetail {
  liveTemperature?: TemperatureRecord[];
}

// const TrackOrder = () => {
//   Chart.register(CategoryScale);
//   const router = useRouter();
//   const [latitude, setlatitude] = useState(0);
//   const [longitude, setlongitude] = useState(0);
//   const { id } = useParams();
//   const [MaxTemp, setMaxTemp] = useState('');
//   const [MinTemp, setMinTemp] = useState('');
//   const NUMBER_OF_STEPS = 7;
//   const [isloading, setisloading] = useState<boolean>(false);
//   Chart.register(CategoryScale);
//   const { data: trackData, loading } = useQuery(GET_TRACK_ORDER_DETAILS, {
//     variables: {
//       orderId: id,
//     },
//     skip: !id,
//   });

//   const TrackOrderDetail = trackData?.getOrderTracking?.data;
//   const LiveTempData = trackData?.getOrderTracking?.data?.liveTemperature;
//   const data = {
//     labels:
//       TrackOrderDetail?.liveTemperature?.length > 0
//         ? TrackOrderDetail?.liveTemperature?.map((item: any) => {
//             return formatDate(item?.timeStamp);
//           })
//         : [],
//     datasets: [
//       {
//         label: '', // Empty string to remove the label
//         backgroundColor: 'rgba(76, 223, 232, 1)',
//         borderColor: 'rgba(76, 223, 232, 1)',

//         data:
//           TrackOrderDetail?.liveTemperature?.length > 0
//             ? TrackOrderDetail?.liveTemperature?.map((item: any) => {
//                 return +item?.temp?.split(' ')[0];
//               })
//             : [],
//       },
//     ],
//   };

//   const mapContainerStyle = {
//     width: '300px',
//     height: '420px',
//   };
//   const { isLoaded, loadError } = useLoadScript({
//     googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
//   });

//   if (loadError) {
//     return <div>Error loading maps</div>;
//   }

//   useEffect(() => {
//     if (TrackOrderDetail?.liveLocation?.length) {
//       setlatitude(
//         TrackOrderDetail?.liveLocation?.[
//           TrackOrderDetail?.liveLocation?.length + 1
//         ]?.lan
//       );
//       setlongitude(
//         TrackOrderDetail?.liveLocation?.[
//           TrackOrderDetail?.liveLocation?.length + 1
//         ]?.lat
//       );
//       if (TrackOrderDetail?.liveTemperature?.length > 0) {
//         const tempData = TrackOrderDetail?.liveTemperature.map((item: any) => {
//           return +item.temp?.split(' ')[0];
//         });
//         const min: any = Math.min(...tempData);
//         const max: any = Math.max(...tempData);
//       }
//     }
//     setMaxTemp(TrackOrderDetail?.maxTemp);
//     setMinTemp(TrackOrderDetail?.minTemp);
//   }, [TrackOrderDetail]);

//   const findMinMaxTemperatures = (LiveTempData: TemperatureData[]) => {
//     if (LiveTempData?.length === 0) {
//       return { minTemp: null, maxTemp: null };
//     }

//     // Initialize minTemp and maxTemp with the first element
//     let minTemp = LiveTempData?.[0];
//     let maxTemp = LiveTempData?.[0];
//     let alertCount = 0;

//     // Iterate through the array to find min and max temperatures
//     LiveTempData?.forEach((item) => {
//       // Extract numeric value from temperature string (assuming format 'XX.XX °C')
//       const temperature = parseFloat(item?.temp?.split(' ')?.[0]);

//       // Update minTemp if current temperature is lower
//       if (parseFloat(minTemp?.temp?.split(' ')?.[0]) > temperature) {
//         minTemp = item;
//       }

//       // Update maxTemp if current temperature is higher
//       if (parseFloat(maxTemp?.temp?.split(' ')?.[0]) < temperature) {
//         maxTemp = item;
//       }
//       if (item.alert) {
//         alertCount++;
//       }
//     });

//     return { minTemp, maxTemp, alertCount };
//   };

//   // Usage
//   const { minTemp, maxTemp, alertCount } = findMinMaxTemperatures(LiveTempData);

//   const getOrderStatus = () => {
//     switch (TrackOrderDetail?.orderStatus) {
//       case 'OPEN':
//         return { name: 'Open', class: 'status_open' };
//       case 'READY_FOR_PICKUP_SELLER':
//         return { name: 'Ready for pickup', class: 'status_pickup' };
//       case 'IN_TRANSIT_PPD':
//         return { name: 'In Transit PPD', class: 'status_transnit' };
//       case 'IN_TRANSIT':
//         return { name: 'In Transit', class: 'status_transnit' };
//       case 'PROCESSING':
//         return { name: 'Processing', class: 'status_open' };
//       case 'READY_FOR_PICKUP_PPD':
//         return { name: 'Ready for pickup', class: 'status_pickup' };
//       case 'DELIVERED':
//         return { name: 'Delivered', class: 'status_delivered' };
//       case 'RETURNED':
//         return { name: 'Returned', class: 'status_returned' };
//       case 'CANCELLED':
//         return { name: 'Cancelled', class: 'status_returned' };
//       default:
//         return;
//     }
//   };
  
//   const truncateToMinute = (timestamp: string): string => {
//     return moment(timestamp).startOf('minute').toISOString();
//   };

//   // Filter out records with duplicate timestamps based on minute precision
//   const uniqueRecords: TemperatureRecord[] = TrackOrderDetail?.liveTemperature
//     ? TrackOrderDetail.liveTemperature.reduce(
//         (acc: TemperatureRecord[], current: TemperatureRecord) => {
//           const truncatedCurrent = truncateToMinute(current.timeStamp);
//           const exists = acc.some(
//             (item) => truncateToMinute(item.timeStamp) === truncatedCurrent
//           );
//           if (!exists) {
//             return [...acc, current];
//           }
//           return acc;
//         },
//         []
//       )
//     : [];

//   return (
//     <Spinner show={loading || !isLoaded}>
//       <div className="container mt-4 mb-4 track-order-detail bg-white">
//         <div className="h-100 pb-10">
//           <div className="d-flex justify-content-between detail-top-box2 ms-2 px-3">
//             <div
//               className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
//               onClick={() => router.back()}
//             >
//               <i
//                 className="fa fa-angle-left back-arrow arrow-icon"
//                 aria-hidden="true"
//               ></i>
//               <h5 className="back-button m-0">Track Order</h5>
//             </div>
//           </div>
//           <div className="track-card mt-4 mb-4">
//             <div className="ps-3 text-center">
//               <p className="mb-1 purchase-title f-18">
//                 Order Status: {getOrderStatus()?.name}
//               </p>
//               <p className="mb-1 purchase-title f-18">
//                 Estimated Delivery:{' '}
//                 {TrackOrderDetail?.estimatedDeliveryDate
//                   ? formatDate(
//                       TrackOrderDetail?.estimatedDeliveryDate,
//                       'MM/DD/YYYY'
//                     )
//                   : 'N/A'}
//               </p>
//             </div>
//             <div className="custom-stepper">
//               <Stepper
//                 currentStep={TrackOrderDetail?.changeLog?.length - 1}
//                 numberOfSteps={NUMBER_OF_STEPS}
//                 Detail={TrackOrderDetail || []}
//                 data={TrackOrderDetail?.changeLog || []}
//               />
//             </div>
//           </div>

//           <div className="graph-map-card">
//             <div className="row">
//               <div className="col-4">
//                 <div className="ps-3 mt-4 mb-4">
//                 <div className="row">
//                     <div className="col-7">
//                       <Select
//                         theme={selectColor}
//                         styles={{
//                           control: (base) => ({
//                             ...base,
//                             width: '185px', // Custom width
//                           }),
//                         }}
//                         placeholder="Tracker(Summary)"
//                         options={[
//                           { label: 'All Summary', value: 'All Summary' },
//                           {
//                             label: (
//                               <div className="d-flex gap-3">
//                                 <div>Pallet 1 Tracker</div>
//                                 <div className="tracker-yellow-dots"></div>
//                               </div>
//                             ),
//                             value: 'Pallet 1 Tracker',
//                           },
//                           {
//                             label: (
//                               <div className="d-flex gap-3">
//                                 <div>Pallet 2 Tracker</div>
//                                 <div className="tracker-green-dots"></div>
//                               </div>
//                             ),
//                             value: 'Pallet 2 Tracker',
//                           },
//                           {
//                             label: (
//                               <div className="d-flex gap-3">
//                                 <div>Pallet 3 Tracker</div>
//                                 <div className="tracker-yellow-dots"></div>
//                               </div>
//                             ),
//                             value: 'Pallet 3 Tracker',
//                           },
//                         ]}

//                         // defaultValue={{ label: orderDetails?.orderStatus, value: orderDetails?.orderStatus }}
//                         // onChange={(e) => updateOrderStatus(e?.value!)}
//                       />
//                     </div>
//                     <div className="col-1">
//                       <div className="tracker-green-dots"></div>
//                     </div>
//                     <div className="col-3">
//                       <div className="purchase-title">
//                         Last data transmitted on 04/09/2024 | 09:23
//                       </div>
//                     </div>
//                   </div>
//                   <h3 className="purchase-title f-16 mt-1">Real Time Location</h3>
//                   {/* {TrackOrderDetail?.liveLocation?.length > 0 ? ( */}
//                   <GoogleMap
//                     mapContainerStyle={mapContainerStyle}
//                     zoom={5}
//                     center={{
//                       lat:
//                         +TrackOrderDetail?.liveLocation?.[
//                           TrackOrderDetail?.liveLocation?.length - 1
//                         ]?.lat || 72.2905715, // default latitude
//                       lng:
//                         +TrackOrderDetail?.liveLocation?.[
//                           TrackOrderDetail?.liveLocation?.length - 1
//                         ]?.lan || 80.6337262, // default longitude
//                     }}
//                   >
//                     {TrackOrderDetail?.liveLocation?.length &&
//                       TrackOrderDetail?.liveLocation?.map(
//                         (marker: any, idx: number) => (
//                           <Marker
//                             key={idx}
//                             position={{
//                               lat: +marker?.lat, // default latitude
//                               lng: +marker?.lan, // default longitude
//                             }}
//                           />
//                         )
//                       )}
//                   </GoogleMap>
//                   {/* ) : (
//                     <div
//                       className="d-flex align-items-center justify-content-center border"
//                       style={{ height: '350px' }}
//                     >
//                       <h5>No Location found</h5>
//                     </div>
//                   )} */}
//                 </div>
//               </div>
//               <div className="col-8 ">
//                 <div className="d-flex justify-content-between">
//                   <div className="ps-3 mt-4 mb-4">
//                     <h3 className="purchase-title f-16">
//                       {' '}
//                       Temperature Monitoring
//                     </h3>
//                   </div>
//                 </div>
//                 {TrackOrderDetail?.integrityTracker ? (
//                   <>
//                     <div style={{ width: '100%', height: '350px' }} className='mt-9'>
//                       <Line data={data} />
//                     </div>
//                     <div className="row text-center mt-2 px-2">
//                       <div className="col-4 border">
//                         <p className="track-title">Cargo alert</p>
//                         <h5 className="mt-4">{alertCount || '0'}</h5>
//                       </div>
//                       <div className="col-4 border">
//                         <p className="track-title">Cargo temperature (max)</p>
//                         <h5 className="mt-4">{maxTemp?.temp || '0°C'}</h5>
//                       </div>
//                       <div className="col-4 border">
//                         <p className="track-title">Cargo temperature (min)</p>
//                         <h5 className="mt-4">{minTemp?.temp || '0°C'}</h5>
//                       </div>
//                     </div>
//                   </>
//                 ) : (
//                   <>
//                     <div className="blurred-background mt-9">
//                       <p>
//                         Integrity tracker is not associated with this order.
//                       </p>
//                     </div>
//                   </>
//                 )}
//               </div>
//             </div>
//           </div>
//           {TrackOrderDetail?.integrityTracker && (
//             <>
//               <div className="card-body p-0 pb-4 mt-3">
//                 <div className="table-responsive">
//                   <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox ">
//                     <thead className="">
//                       <tr>
//                         <th className="w-25">
//                           <span>Time Stamp</span>
//                           <span></span>
//                         </th>
//                         <th>
//                           <span>Cargo Temperature</span>
//                           <span></span>
//                         </th>
//                         <th>
//                           <span>Cargo Alert</span>
//                           <span></span>
//                         </th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {uniqueRecords?.length > 0 ? (
//                         uniqueRecords?.map(
//                           (product: any, idx: number) => {
//                             return (
//                               <tr key={idx} className="cursor-pointer">
//                                 <td>
//                                   {formatDate(
//                                     product?.timeStamp,
//                                     'MM/DD/YY, HH:mm'
//                                   )}
//                                 </td>
//                                 <td>{product?.temp}</td>
//                                 <td>
//                                   <img
//                                     src={
//                                       product?.alert
//                                         ? rightVerified?.src
//                                         : infoIcon?.src
//                                     }
//                                     alt="tick"
//                                     width={18}
//                                     height={18}
//                                   />
//                                   <span> {product?.alert ? 'Yes' : 'No'}</span>
//                                 </td>
//                               </tr>
//                             );
//                           }
//                         )
//                       ) : (
//                         <tr>
//                           <td colSpan={3} className="text-center">
//                             No records found
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </>
//           )}
//         </div>
//       </div>
//     </Spinner>
//   );
// };
const TrackOrder = () => {
  Chart.register(CategoryScale);
  const router = useRouter();
  const [latitude, setlatitude] = useState(0);
  const [trackerList, setTrackerList] = useState<any>([]);
  const [loading, setloading] = useState<boolean>(false);
  const { id } = useParams();
  const [trackData, settrackData] = useState<any>([]);
  const [trackDataId, setTrackDataId] = useState('AllSummary');
  const [trackerId, setTackerId] = useState<any>({
    label: 'All Summary',
    value: 'AllSummary',
  });
  const [longitude, setlongitude] = useState(0);
  const [MaxTemp, setMaxTemp] = useState('');
  const [MinTemp, setMinTemp] = useState('');
  const NUMBER_OF_STEPS = 7;
  const [isloading, setisloading] = useState<boolean>(false);
  Chart.register(CategoryScale);
  const token = window.localStorage.getItem('accessToken');
  useSocketHook();
  console.log('socket', socket);
  useEffect(() => {
    if (socket) {
      if (trackDataId !== 'AllSummary') {
        socket.on('successfullySubscribe', (data) => {
          console.log('Subscription successful:', data);
        });
        socket.on('liveTrackerData', (data) => {
          settrackData((prevData: any) => ({
            ...prevData, // Keep the existing fields
            updatedAt: data.updatedAt, // Update only specific fields with new data
            alertCount: data.alertCount,
            liveTemperature: [
              ...prevData.liveTemperature,
              data.liveTemperature,
            ],
            liveLocation: [...prevData.liveLocation, data.liveLocation], // Merge liveLocation data
            battery: [...prevData.battery, data.battery], // Merge battery data
            humidity: [...prevData.humidity, data.humidity], // Merge humidity data
          }));

          console.log('Live Tracker Data:', data);
        });

        socket.emit('getTrackerData', { trackerId: trackDataId });
      } else {
        socket.on('successfullySubscribeToSummarize', (data) => {
          console.log('successfullySubscribeToSummarize successful:', data);
        });
        socket.on('liveCommonTrackerData', (data) => {
          settrackData((prevData: any) => ({
            ...prevData, // Keep the existing fields
            updatedAt: data.updatedAt, // Update only specific fields with new data
            alertCount: data.alertCount,
            liveTemperature: [
              ...prevData.liveTemperature,
              data.liveTemperature,
            ],
            liveLocation: [...prevData.liveLocation, data.liveLocation], // Merge liveLocation data
            battery: [...prevData.battery, data.battery], // Merge battery data
            humidity: [...prevData.humidity, data.humidity], // Merge humidity data
          }));
          console.log('liveCommonTrackerData', data);
        });

        socket.emit('getAllTrackerData', { orderId: id });
      }
      socket.on('successfullySubscribeToLocationUpdate', (data) => {
        console.log('successfullySubscribeToLocationUpdate successful:', data);
      });
      socket.on('UpdatedLocations', (data) => {
        console.log('UpdatedLocations', data);
        settrackData((prevData: any) => ({
          ...prevData, // Keep the existing fields

          liveLocation: [...prevData.liveLocation, data.liveLocation], // Merge liveLocation data
        }));
      });

      socket.emit('getLocationUpdates', { orderId: id });
    }
  }, [socket, trackDataId]);
  console.log('trackData', trackData);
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
  const LiveTempData = trackData?.liveTemperature;
  const LastTransmittedData =
    TrackOrderDetail?.liveTemperature?.length > 0 &&
    moment(
      TrackOrderDetail?.liveTemperature?.sort((a: any, b: any) => {
        return (
          new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
        );
      })[0]?.timeStamp
    )?.format('MM/DD/YY HH mm');
    const LastBatteryData = TrackOrderDetail?.battery?.length > 0
    ? TrackOrderDetail?.battery
        ?.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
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
    humidity: matchingHumidityRecord ? matchingHumidityRecord.humidity : undefined,
    battery: matchingBattingRecord ? matchingBattingRecord.battery : undefined,
  };
});
  const handleTrackerChange = (selectedOption: any) => {
    setTackerId(selectedOption);
    setTrackDataId(selectedOption?.value);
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
                                    <div>{item.name}</div>{' '}
                                    <div
                                       className={item?.name?`tracker-yellow-dots`:""}
                                    ></div>{' '}
                                  </div>
                                ),
                                value: item.trackerId,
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
                        Last data transmitted on{' '}
                        {LastTransmittedData && LastTransmittedData}
                        {LastBatteryData?.battery && ` with ${LastBatteryData?.battery} % Battery` } 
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
                                    'MM/DD/YY HH mm'
                                  )}
                                </td>
                                <td>{product?.temp}</td>
                                <td>{product?.humidity}</td>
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
