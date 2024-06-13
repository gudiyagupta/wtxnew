// 'use client';

// import React, { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { Spinner } from '@wtx/shared/ui';

// const Carrier = () => {
//   const router = useRouter();
//   const [isLoading, setLoading] = useState<boolean>(false);
//   const [carrierList, setCarrierList] = useState([]);

//   useEffect(() => {
//     if (typeof window !== 'undefined') {
//       const shipmentDetails = window?.localStorage?.getItem('shipmentDetails');
//       const extractedShipmentData = shipmentDetails
//         ? JSON.parse(shipmentDetails)
//         : null;
//       carrierData(extractedShipmentData);
//     }
//   }, []);

//   const carrierData = async (orderData: any) => {
//     setLoading(true);
//     const data = {
//       pickupAddress: {
//         addressLine1: orderData?.addressLine1,
//         addressLine2: orderData?.addressLine2,
//         city: orderData?.city,
//         country: orderData?.country,
//         countryCode: orderData?.country,
//         latitude: orderData?.latitude,
//         longitude: orderData?.longitude,
//         phone: orderData?.phone,
//         pincode: orderData?.pincode,
//         state: orderData?.state,
//       },
//       dimensions: [
//         {
//           unit: orderData?.unit ? orderData?.unit : 'ounce',
//           length: orderData?.length,
//           width: orderData?.width ,
//           height: orderData?.height,
//           boxCount: orderData?.boxCount,
//           weight: orderData?.weight,
//           measurementUnit: orderData?.measurementUnit
//             ? orderData?.measurementUnit
//             : 'inch',
//         },
//       ],
//     };

//     try {
//       const response = await fetch(
//         `${process?.env?.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/carriers?order_id=1234567`,
//         {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify(data),
//         }
//       );

//       const result = await response.json();
//       if (result) {
//         setLoading(false);
//         setCarrierList(result);
//       }
//     } catch (error) {
//       console.error('Error:', error);
//     }
//   };

//   const handleNavigate = (selectedCarrier: any) => {
//     const carrierData = JSON.stringify(selectedCarrier);
//     window?.localStorage?.setItem('carriedData', carrierData);
//     router.push(`/app/verify-details/${selectedCarrier?.id}`);
//   };

//   return (
//     <div className="container">
//       <div className="table-tabs rounded rf-det-container">
//         <div className="d-flex justify-content-between align-items-center mb-5">
//           <div
//             className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
//             onClick={() => router.back()}
//           >
//             <i
//               className="fa fa-angle-left back-arrow"
//               style={{
//                 fontSize: '25px',
//                 marginRight: '10px',
//                 color: '#010101',
//               }}
//               aria-hidden="true"
//             ></i>
//             <h5 className="back-button m-0">Go Back</h5>
//           </div>
//           <h5 className="text-center flex-grow-1 mb-0">Select Carrier</h5>
//         </div>

//         {/* Carrier Divs */}
//         <Spinner show={isLoading}>
//           {carrierList?.map((item: any, index: number) => (
//             <div
//               className="border p-5 w-md-75 w-sm-100 mx-auto mb-2 mt-4 carrier-div"
//               onClick={() => handleNavigate(item)}
//             >
//               <div key={index} className="d-flex justify-content-between ">
//                 <div>{item?.friendly_name}</div>
//                 <div>Estimated Price: ${item?.rates}</div>
//               </div>
//             </div>
//           ))}
//         </Spinner>
//         {/* Carrier Divs */}
//       </div>
//     </div>
//   );
// };

// export default Carrier;
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Accordion from 'react-bootstrap/Accordion';
import { Spinner } from '@wtx/shared/ui';

const Carrier = () => {
  const router = useRouter();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [carrierList, setCarrierList] = useState<any>([]);
  const { id } = useParams();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const shipmentDetails = window?.localStorage?.getItem(
        'ppdshipmentDetails'
      );
      const extractedShipmentData = shipmentDetails
        ? JSON.parse(shipmentDetails)
        : null;
      carrierData(extractedShipmentData);
    }
  }, []);

  const carrierData = async (orderData: any) => {
    setLoading(true);

    const data = {
      pickupAddress: {
        addressLine1: orderData?.addressLine1,
        addressLine2: orderData?.addressLine2,
        city: orderData?.city,
        country: orderData?.country,
        countryCode: 'US',
        latitude: '',
        longitude: '',
        phone: '',
        zipCode: orderData?.zipCode,
        state: orderData?.state,
      },
      dimensions: [
        {
          unit: orderData?.unit,
          length: orderData?.length,
          width: orderData?.width,
          height: orderData?.height,
          boxCount: orderData?.boxCount,
          weight: orderData?.weight,
          measurementUnit: orderData?.measurementUnit,
        },
      ],
    };

    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/carriers?order_id=${id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();
      if (result) {
        setLoading(false);
        setCarrierList(result);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };
  console.log('carrierList', carrierList);
  const handleNavigate = (selectedCarrier: any) => {
    const carrierData = JSON.stringify(selectedCarrier);
    window?.localStorage?.setItem('ppdcarriedData', carrierData);
    router.push(`/app/verify-details/${id}`);
  };
  console.log('carrierList', carrierList);
  return (
    <Spinner show={isLoading}>
      <div className="container">
        <div className="table-tabs rounded rf-det-container">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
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
              <h5 className="back-button m-0">Go Back</h5>
            </div>
            <h5 className="text-center flex-grow-1 mb-0">Select Carrier</h5>
          </div>
          {carrierList?.map((item: any, index: any) => {
            return (
              item?.length > 0 && (
                <>
                  <Accordion defaultActiveKey="0">
                    <Accordion.Item eventKey={`${index}`}>
                      <Accordion.Header>
                        {item?.[0]?.carrier_name}
                      </Accordion.Header>
                      <Accordion.Body>
                        <div
                          className={
                            item?.length > 6 ? 'row accordian-scroll' : 'row'
                          }
                        >
                          {item?.map((Citem: any, i: any) => {
                            return (
                              <>
                                <div
                                  key={i}
                                  className="col-4 mt-3 cursor-pointer"
                                  onClick={() => handleNavigate(Citem)}
                                >
                                  <div className="carrier-card  p-4 ">
                                    <div>
                                      {/* <div className="d-flex gap-3">
                                          <div className="fw-bold">
                                            Carrier Name
                                          </div>
                                          <div>{Citem?.carrier_name}</div>
                                        </div> */}
                                      <div className="d-flex gap-3">
                                        <div className="fw-bold">
                                          Service Type
                                        </div>
                                        <div>{Citem?.service_type}</div>
                                      </div>
                                      {Citem?.package_type && (
                                        <div className="d-flex gap-3">
                                          <div className="fw-bold">
                                            Package Type
                                          </div>
                                          <div>{Citem?.package_type}</div>
                                        </div>
                                      )}

                                      <div className="d-flex gap-3">
                                        <div className="fw-bold">
                                          Est. Price
                                        </div>
                                        <div>{Citem?.rates}</div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </>
                            );
                          })}
                        </div>
                      </Accordion.Body>
                    </Accordion.Item>
                  </Accordion>
                </>
              )
            );
          })}
        </div>
      </div>
    </Spinner>
  );
};

export default Carrier;

