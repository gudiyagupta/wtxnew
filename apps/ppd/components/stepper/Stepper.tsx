import React from 'react';
import rightVerified from '../../assets/check.png';
import info from '../../assets/pending-status-icon.png';
import moment from 'moment';

export default function Stepper (props:any) {
    const {currentStep, numberOfSteps,data} =props
  const activeColor = (index:number) => currentStep >= index ? 'bar-green' : 'bar-yellow'
  const isFinalStep = (index:number) => index === numberOfSteps - 1
const label =[
  {
    name:'Order Created'
  },
  {
    name:'Ready for Pickup (Seller)'
  },
  {
    name:'In Transit (PPD)'
  },
  {
    name:'Processing'
  },
  {
    name:'Ready for Pickup (PPD)'
  },
  {
    name:'In Transit'
  },
  {
    name:'Delivered'
  }
]
  return (
    <div className="d-flex align-items-center justify-content-center">
      {label.map((_, index) => (
        <React.Fragment key={index}>
          <div className={`w-6 h-6 rounded-full stepper-title`}>
            <img src={currentStep >= index -1 ? rightVerified?.src : info?.src} height={18} width={18}/>
            <div className='stepper-label'>{_.name} <br></br>{index < data?.changeLog?.length && moment(data?.changeLog[index]?.timestamp).format("MM/DD/YYYY, HH:MM")}</div>
            </div>
          {isFinalStep(index) ? null : <div className={`w-12 h-1 ${activeColor(index)}`}></div>}
        </React.Fragment>
      ))}
    </div>
  )
}