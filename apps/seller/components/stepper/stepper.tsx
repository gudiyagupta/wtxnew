import React from 'react';
import rightVerified from '../../assets/check.png';
import info from '../../assets/pending-status-icon.png';
import { formatDate } from 'apps/seller/utils/functions';
import './stepper.css';

interface StepperProps {
  currentStep: number;
  data: { timestamp: string }[];
  Detail: {
    transXOrderType: string;
    transxPo?: {
      isBST?: boolean;
      isBuyerToBuyerDelivery?: boolean;
    };
  };
}

const Stepper: React.FC<StepperProps> = ({ currentStep, data, Detail }) => {
  const activeColor = (index: number) =>
    currentStep >= index ? 'bar-green' : 'bar-yellow';

  const getLabels = (): string[] => {
    const { transXOrderType, transxPo } = Detail || {};
    const isBST = transxPo?.isBST;
    const isB2B = transxPo?.isBuyerToBuyerDelivery;

    switch (true) {
      case transXOrderType === 'Transx_Pickup' && isBST === false:
        return [
          'OPEN',
          'READY_FOR_PICKUP_SELLER',
          'IN_TRANSIT_PPD',
          'DELIVERED',
        ];
      case transXOrderType === 'Transx_Delivery' && isB2B === true:
        return ['OPEN', 'READY_FOR_PICKUP_BUYER', 'IN_TRANSIT', 'DELIVERED'];
      case transXOrderType === 'Transx_Delivery' && isBST === false && !isB2B:
        return ['OPEN', 'READY_FOR_PICKUP_PPD', 'IN_TRANSIT', 'DELIVERED'];
      case transXOrderType === 'Transx_Delivery' && isBST === true:
        return ['OPEN', 'READY_FOR_PICKUP_SELLER', 'IN_TRANSIT', 'DELIVERED'];
      case transXOrderType === 'Transx_Main' && !isBST && !isB2B:
        return [
          'OPEN',
          'PROCESSING',
          'IN_TRANSIT_PPD',
          'READY_FOR_PICKUP_PPD',
          'IN_TRANSIT',
          'DELIVERED',
        ];
      case transXOrderType === 'Transx_Main' && (isBST || isB2B):
        return ['OPEN', 'IN_TRANSIT', 'DELIVERED'];
      default:
        return ['OPEN', 'READY_FOR_PICKUP', 'IN_TRANSIT', 'DELIVERED'];
    }
  };

  const steps = getLabels();
  const isFinalStep = (index: number) => index === steps?.length - 1;
  return (
    
    <div className="d-flex align-items-center justify-content-center mobile-stepper">
      {steps?.map((step, index) => (
        <React.Fragment key={index}>
          <div className="w-6 h-6 rounded-full stepper-title">
            <img
              src={currentStep >= index ? rightVerified?.src : info?.src}
              height={18}
              width={18}
              alt="step"
            />
            <div className="stepper-label">
              {step}
              <br />
              {data?.[index]?.timestamp &&
                formatDate(data[index]?.timestamp, 'MM/DD/YY, HH:mm')}
            </div>
          </div>
          {!isFinalStep(index) && (
            <div className={`w-12 h-1 ${activeColor(index)}`}></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default Stepper;
