import React, { useEffect, useState } from 'react';
import moment from 'moment';
import rightVerified from '../../assets/check.png';
import info from '../../assets/pending-status-icon.png';

const Stepper = (props: any) => {
  const [label, setLabel] = useState<any>([]);
  const { currentStep, numberOfSteps, data } = props;
  const activeColor = (index: number) =>
    currentStep >= index ? 'bar-green' : 'bar-yellow';
  const isFinalStep = (index: number,data:any) => {
    let step = data?.isPPD ? 1 : 4
   return index === numberOfSteps - Number(step)
  };

  const ppdlabel = [
    {
      name: 'Open',
    },
    {
      name: 'Ready for Pickup (Seller)',
    },
    {
      name: 'In Transit (PPD)',
    },
    {
      name: 'Processing',
    },
    {
      name: 'Ready for Pickup (PPD)',
    },
    {
      name: 'In Transit',
    },
    {
      name: 'Delivered',
    },
  ];
  const otherlabel = [
    {
      name: 'Open',
    },
    {
      name: 'Ready for Pickup (Seller)',
    },
    {
      name: 'In Transit',
    },
    {
      name: 'Delivered',
    },
  ];

  useEffect(() => {
    if (data?.isPPD) {
      setLabel(ppdlabel);
    } else {
      setLabel(otherlabel);
    }
  }, [data]);
  return (
    <div className="d-flex align-items-center justify-content-center">
      { label.map((_: any, index: number) => (
        <React.Fragment key={index}>
          <div className={`w-6 h-6 rounded-full stepper-title`}>
            <img
              src={currentStep >= index - 1 ? rightVerified?.src : info?.src}
              height={18}
              width={18}
            />
            <div className="stepper-label">
              {_.name} <br></br>
              {index < data?.changeLog?.length &&
                moment(data?.changeLog[index]?.timestamp).format(
                  'MM/DD/YYYY, HH:MM'
                )}
            </div>
          </div>
          {isFinalStep(index,data) ? null : (
            <div className={`w-12 h-1 ${activeColor(index)}`}></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
export default Stepper;
