import React from 'react';

interface SubOrderDetailsProps {
  subOrderId: string;
  productName: string;
  category?: string;
  subCategory?: string;
  pickUpAddress?: any;
  deliveryAddress?: any;
  packagingDetails?: any;
  estimatedDeliveryTime?: string;
  overallEstimatedPrice?: string;

  onEstimatedDeliveryChange?: (value: string) => void;
  onOverallEstimatedPriceChange?: (value: string) => void;
}

const SubOrderDetails: React.FC<SubOrderDetailsProps> = ({
  subOrderId,
  productName,
  category,
  subCategory,
  pickUpAddress,
  deliveryAddress,
  packagingDetails,
  estimatedDeliveryTime,
  overallEstimatedPrice,
}) => (
  <div className="border border-secondary p-4 rounded mb-4 ml-4">
    <h4 className="text-md font-semibold mb-2">Sub-Order ID #{subOrderId}</h4>
    <div className="grid grid-cols-3 gap-x-8 gap-y-2">
      <div className="col-span-2">
        <span className="font-semibold">Product Name:</span> {productName}
      </div>
      <div className="col-span-3 border-t border-gray-300 mt-2"></div>
      <div className="col-span-2">
        <span className="font-semibold">Pick Up Address:</span>{' '}
        {` ${pickUpAddress?.addressLine1 ?? ''} ${
          pickUpAddress?.addressLine2 ?? ''
        }, ${pickUpAddress?.city ?? ''}, ${pickUpAddress?.state ?? ''},
        
        ${pickUpAddress?.country ?? ''},
         ${
          pickUpAddress?.zipCode ?? ''
        }
        `
        }
      </div>
      <div className="col-span-2">
        <span className="font-semibold">Delivery Address:</span>{' '}
        {` ${deliveryAddress?.addressLine1 ?? ''} ${
          deliveryAddress?.addressLine2 ?? ''
        }, ${deliveryAddress?.city ?? ''}, ${deliveryAddress?.state ?? ''},
        ${deliveryAddress?.country ?? ''},
         ${
          deliveryAddress?.zipCode ?? ''
        }
        `}
      </div>
      {packagingDetails && (
        <div className="col-span-2">
          <span className="font-semibold">Packaging Details:</span>{' '}
          {packagingDetails.length > 0
            ? packagingDetails?.map((items: any, idx: number) => (
                <div key={idx} className=" mb-3">
                  <div className="row">
                    <div className="col-6">
                      <p className="tit-8">
                      {items?.boxCount}{' '}
                      {items?.boxCount > 1 ? 'Boxes' : 'Box'}, {' '}
                        {items?.length || 0} x {items?.width || 0} x{' '}
                        {items?.height || 0} {items?.measurementUnit || 'cm'} (
                        {items?.weight || 0} {items?.unit || 'kg'})
                      </p>
                    </div>
                    {/* <div className="col-4">
                      <p className="titles-7 text-end">
                        {items?.boxCount}{' '}
                        {items?.boxCount > 1 ? 'Boxes' : 'Box'}
                      </p>
                    </div> */}
                  </div>
                </div>
              ))
            : null}
        </div>
      )}

      <div className="col-span-2 flex items-center mt-4">
        <label className="font-semibold w-full">
          Estimated Delivery Time (Days): {estimatedDeliveryTime}
        </label>
      </div>
      <div className="col-span-2 flex items-center mt-3">
        <label className="font-semibold w-full">
          Overall Estimated Price ($) : {overallEstimatedPrice}
        </label>
      </div>
    </div>
  </div>
);

export default SubOrderDetails;
