'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

//Static imports
import Tabs from '../../../components/tabs';
import RFQCard from '../../../components/cards/rfq-card';
import DiscontinueVehicle from '../../../components/modal/discontinue-vehicle';
import Documents from './documents';
import Orders from './order';

const DriverDetails = (props: any) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [options, setOptions] = useState([
    {
      name: 'Details',
      status: true,
    },
    {
      name: 'Vehicles',
      status: false,
    },
    {
      name: 'Documents',
      status: false,
    },
    {
      name: 'Orders',
      status: false,
    },
  ]);

  const data1 = [ 
    {
    title: "none",
    title_value: "none",
    subtitle1: "53' Flatbed",
    subtitle2: 'Vehicle Number: ',
    subtitle2_value: 'XX12YY5468',
    // image:
    //   'https://s3-alpha-sig.figma.com/img/d6a6/fffd/2100d987b5946aa1df33cf0f6c34a418?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=RtyVOrrQC72kiTtvOwvYwNbN6MUAbclcOE0FQVNBcFd3LfuEq8LRvCZrCCja5bYGKD868JOySiZe6kPKttwGtMa9H-0TSrCN3quu8qkm--ccm92du6Uqwq-t3BeyIXG95fNDM6KR2Us0N0G7jvGr-IQcSJD0yXclJlJVF0N1VunUN7YV7-pig8HUFumKrxsvkBO0i0-Hb54Bgw0ZPFi9-rP10XIMvN3DxQAhWGioIFM3G5Mmkd7zDLPhXHtWFgDo~IbCWBFoXUak57iv2DZOfQsMOlCJtYDzqK3DLVPeHh7gRl3npMTEHJuFTbcjYKCLvvR9qUfaW--fW9uN~Mtk2w__',
    items: [],
    features: [],
  }, 
  {
    title: "none",
    title_value: "none",
    subtitle1: "53' Flatbed",
    subtitle2: 'Vehicle Number: ',
    subtitle2_value: 'XX36YY76193',
    // image:
    //   'https://s3-alpha-sig.figma.com/img/d6a6/fffd/2100d987b5946aa1df33cf0f6c34a418?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=RtyVOrrQC72kiTtvOwvYwNbN6MUAbclcOE0FQVNBcFd3LfuEq8LRvCZrCCja5bYGKD868JOySiZe6kPKttwGtMa9H-0TSrCN3quu8qkm--ccm92du6Uqwq-t3BeyIXG95fNDM6KR2Us0N0G7jvGr-IQcSJD0yXclJlJVF0N1VunUN7YV7-pig8HUFumKrxsvkBO0i0-Hb54Bgw0ZPFi9-rP10XIMvN3DxQAhWGioIFM3G5Mmkd7zDLPhXHtWFgDo~IbCWBFoXUak57iv2DZOfQsMOlCJtYDzqK3DLVPeHh7gRl3npMTEHJuFTbcjYKCLvvR9qUfaW--fW9uN~Mtk2w__',
    items: [],
    features: [],
  }, 
  
];

  const data = {
    title: '',
    title_value: '#xxxxxx',
    subtitle1: 'Winnie D. Davalos',
    subtitle2: 'Driver Phone: ',
    subtitle2_value: '+1 908-244-9043',
    image:
      'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ctmcginqc3e.png',
    items: [
      {
        key: '',
        value: 'WinnieDDavalos@gmail.com',
      },
      {
        key: '',
        value: 'Concord, NH, USA',
      },
    ],
    features: [],
  };
  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  const handleNavigate = () => {
    router.push('app/add-new-driver')
  }
  return (
    <div className="table-tabs rounded rf-det-container driverContainer">
      <div className="d-flex justify-content-between detail-top-box">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Driver Details</h5>
          <button className='vehicle_status_button ms-3'>Active</button>
        </div>
        <div className="h-50 d-flex mt-5 mt-sm-0 detail-top-box1 mobile-margin-left-auto">
          <div>
            <button
              onClick={() => {
                setOpen(true);
                setText('Disable Driver');
              }}
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
            >
              Disable
            </button>
            <button
              onClick={() => {
                setOpen(true);
                setText('Remove Driver');
              }}
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
            >
              Remove
            </button>
            <button className="btn-internal-dark" onClick={handleNavigate}>Edit</button>
          </div>
        </div>
      </div>
      <div className="mt-5 innerContainer">
        <div className="">
          <div className="h-100 mb-7 image-container1 d-flex rfq-details2 w-100">
            <div className={`col-sm-12 col-md-10 col-lg-11 right-grid1 d-flex`}>
              <div className="h-100 position-relative">
                <img
                  className="p-image"
                  src={
                    data?.image
                      ? data?.image
                      : 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png'
                  }
                  alt="product"
                />
                {/* <button className="btn-accept-a position-absolute d-block d-sm-none">
                  Available
                </button> */}
              </div>
              <div className="d-flex flex-column prod-detail position-relative h-100">
                {/* <p>
                  <span
                    className={`tit-1 ${data?.title ? 'visible' : 'invisible'}`}
                  >
                    {data?.title ? data?.title : 'RFQ ID: '}{' '}
                  </span>
                  <span
                    className={`tit-2 ${data?.title ? 'visible' : 'invisible'}`}
                  >
                    {' '}
                    {data?.title_value ? data?.title_value : '#xxxxxx'}
                  </span>
                </p> */}
                <p className="tit-3-a mt-0">
                  {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
                </p>
                <p className="tit-4 mb-0 mt-0">
                  {data?.subtitle2 ? data?.subtitle2 : 'Quantity Ordered:'}
                  {data?.subtitle2_value ? data?.subtitle2_value : '1000Units'}
                </p>
                <div className="position-absolute bottom-0">
                  {data?.items?.map((item: any) => (
                    <>
                      <p className="tit-5 mt-4">
                        {item?.key}
                        <b>{item.value}</b>
                      </p>
                    </>
                  ))}
                </div>
              </div>
            </div>
            {/* <div className="d-none d-sm-block col-md-2 col-lg-1 h-50 d-flex justify-content-end">
              <button
                className="btn-accept"
                style={{ marginRight: '10px', borderRadius: '38px' }}
              >
                Available
              </button>
            </div> */}
          </div>
          {open && (
            <DiscontinueVehicle title={text} onClose={() => setOpen(false)} />
          )}
          <Tabs options={options} updateState={updateOptions} />
          {options[0]?.status && (
            <div className="mt-7">
              <div className="container table-list">
                <div className="row">
                  <div className="col-lg-6">
                    <div className="w-100">
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Driver Name</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Winnie D. Davalos</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Email</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">winnieDDavolos@gmail.com</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Mobile Number</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">+1 908-244-9043
</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Location</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Concord, NH, USA</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Date of Birth (Age)</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">05 Oct, 1983 (40)
</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Experience</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">10 Yrs</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">License Number</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">ST XX EP XXXX
</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Current Vehicle Type</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">53' Step Deck</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1 mb-5">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Current Vehicle Number</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">XX12YY5468</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {options[1]?.status && (
            <>
              <div>
                <div className="container rfq-container1">
                  {data1?.map((item: any, index: number) => (
                    <RFQCard
                      data={item}
                      key={index}
                      index={index}
                      type="vehicles"
                      cancel={true}
                      onView={() => router.push(`/app/rfq-details/applied`)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
          {options[2]?.status && <Documents />}
          {options[3]?.status && <Orders />}
        </div>
      </div>
    </div>
  );
};

export default DriverDetails;
