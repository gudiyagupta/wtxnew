// 'use client';

// import React from 'react';

// interface PackageDetailCardProps {
//   packageName: string;
//   dimensions: string;
//   weightRange: string;
//   pricePerWeight: string;
//   transitTime: string;
//   shipmentType: string;
//   fuelCharge: string;
//   flightType: string;
//   priority: string;
//   freightType?: string;
//   truckType?: string;
// }

// const PackageDetailCard: React.FC<PackageDetailCardProps> = ({
//   packageName,
//   dimensions,
//   weightRange,
//   pricePerWeight,
//   transitTime,
//   shipmentType,
//   fuelCharge,
//   flightType,
//   priority,
//   freightType,
//   truckType,
// }) => {
//   return (
//     <div className="card p-3 shadow-sm rounded border-0 mt-3">
//       <div className="card-body">
//         <div className="d-flex align-items-center mb-3">
//           <i className="bi bi-box fs-4 me-2"></i>
//           <h5 className="mb-0">{packageName}</h5>
//         </div>

//         <div className="row">
//           {dimensions && (
//             <div className="col-md-6 mb-2">
//               <small className="text-muted">Dimensions</small>
//               <div>
//                 <strong>{dimensions}</strong>
//               </div>
//             </div>
//           )}

//           <div className="col-md-6 mb-2">
//             <small className="text-muted">Weight Range</small>
//             <div>
//               <strong>{weightRange}</strong>
//             </div>
//           </div>

//           <div className="col-md-6 mb-2">
//             <small className="text-muted">Price per Weight</small>
//             <div>
//               <strong>${pricePerWeight}</strong>
//             </div>
//           </div>

//           <div className="col-md-6 mb-2">
//             <small className="text-muted">Transit Time</small>
//             <div>
//               <strong>{transitTime}</strong>
//             </div>
//           </div>

//           <div className="col-md-6 mb-2">
//             <small className="text-muted">Shipment Type</small>
//             <div>
//               <strong className="text-uppercase">{shipmentType}</strong>
//             </div>
//           </div>
//          {freightType && (
//   <div className="col-md-6 mb-2">
//     <small className="text-muted">
//       {freightType === 'Air' ? 'Flight Type' : 'Truck Type'}
//     </small>
//     <div>
//       <strong className="text-uppercase">
//         {freightType === 'Air' ? flightType : truckType}
//       </strong>
//     </div>
//   </div>
// )}
//           <div className="col-md-6 mb-2">
//             <small className="text-muted">
//               {freightType === 'Air'
//                 ? 'Flight Typ'
//                 : freightType === 'Road'
//                 ? 'Truck Type'
//                 : ''}
//             </small>
//             <div>
//               <strong className="text-uppercase">
//                 {freightType === 'Air'
//                   ? flightType
//                   : freightType === 'Road'
//                   ? truckType
//                   : ''}
//               </strong>
//             </div>
//           </div>

//           <div className="col-md-6 mb-2">
//             <small className="text-muted">Fuel Charge</small>
//             <div>
//               <strong>${fuelCharge}</strong>
//             </div>
//           </div>

//           <div className="col-md-6 mb-2">
//             <small className="text-muted">Priority</small>
//             <div>
//               <strong className="text-uppercase">{priority}</strong>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PackageDetailCard;
'use client';

import React from 'react';

interface PackageDetailCardProps {
  packageName: string;
  dimensions: string;
  weightRange: string;
  pricePerWeight: string;
  transitTime: string;
  shipmentType: string;
  fuelCharge: string;
  flightType: string;
  priority: string;
  freightType?: string;
  truckType?: string;
}

const PackageDetailCard: React.FC<PackageDetailCardProps> = ({
  packageName,
  dimensions,
  weightRange,
  pricePerWeight,
  transitTime,
  shipmentType,
  fuelCharge,
  flightType,
  priority,
  freightType,
  truckType,
}) => {
  return (
    <div className="card p-3 shadow-sm rounded border-0 mt-3">
      <div className="card-body">
        <div className="d-flex align-items-center mb-3">
          <i className="bi bi-box fs-4 me-2"></i>
          <h5 className="mb-0">{packageName}</h5>
        </div>

        <div className="row g-3">
          {dimensions && (
            <div className="col-md-6">
              <small className="text-muted">Dimensions</small>
              <div>
                <strong>{dimensions}</strong>
              </div>
            </div>
          )}

          <div className="col-md-6">
            <small className="text-muted">Weight Range</small>
            <div>
              <strong>{weightRange}</strong>
            </div>
          </div>

          <div className="col-md-6">
            <small className="text-muted">Price per Weight</small>
            <div>
              <strong>${pricePerWeight}</strong>
            </div>
          </div>

          <div className="col-md-6">
            <small className="text-muted">Transit Time</small>
            <div>
              <strong>{transitTime}</strong>
            </div>
          </div>

          <div className="col-md-6">
            <small className="text-muted">Shipment Type</small>
            <div>
              <strong className="text-uppercase">{shipmentType}</strong>
            </div>
          </div>

          {freightType === 'Air' && (
            <div className="col-md-6">
              <small className="text-muted">Flight Type</small>
              <div>
                <strong className="text-uppercase">{flightType}</strong>
              </div>
            </div>
          )}

          {freightType === 'Road' && (
            <div className="col-md-6">
              <small className="text-muted">Truck Type</small>
              <div>
                <strong className="text-uppercase">{truckType}</strong>
              </div>
            </div>
          )}

          <div className="col-md-6">
            <small className="text-muted">Fuel Charge</small>
            <div>
              <strong>${fuelCharge}</strong>
            </div>
          </div>

          <div className="col-md-6">
            <small className="text-muted">Priority</small>
            <div>
              <strong className="text-uppercase">{priority}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetailCard;
