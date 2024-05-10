'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

//Static imports
import Tabs from '../../../components/tabs';
import RFQCard from '../../../components/cards/rfq-card';
import DiscontinueVehicle from '../../../components/modal/discontinue-vehicle';
import AssignDriver from '../../../components/modal/assign-driver';
import Orders from './orders';

const VehicleDetails = (props: any) => {
  const { params } = props;
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [options, setOptions] = useState([
    {
      name: 'Details',
      status: true,
    },
    {
      name: 'Drivers',
      status: false,
    },
    {
      name: 'Orders',
      status: false,
    },
  ]);

  const data = {
    // title: "RFQ ID:",
    // title_value: "#xxxxxx",
    subtitle1: 'Driver Name',
    subtitle2: 'Driver Phone: ',
    subtitle2_value: '+1 123 456 7890',
    // image:
    //   'https://s3-alpha-sig.figma.com/img/d6a6/fffd/2100d987b5946aa1df33cf0f6c34a418?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=RtyVOrrQC72kiTtvOwvYwNbN6MUAbclcOE0FQVNBcFd3LfuEq8LRvCZrCCja5bYGKD868JOySiZe6kPKttwGtMa9H-0TSrCN3quu8qkm--ccm92du6Uqwq-t3BeyIXG95fNDM6KR2Us0N0G7jvGr-IQcSJD0yXclJlJVF0N1VunUN7YV7-pig8HUFumKrxsvkBO0i0-Hb54Bgw0ZPFi9-rP10XIMvN3DxQAhWGioIFM3G5Mmkd7zDLPhXHtWFgDo~IbCWBFoXUak57iv2DZOfQsMOlCJtYDzqK3DLVPeHh7gRl3npMTEHJuFTbcjYKCLvvR9qUfaW--fW9uN~Mtk2w__',
    items: [
      {
        key: 'Email: ',
        value: 'username@gmail.com',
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

  return (
    <div className="table-tabs rounded rf-det-container">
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
          <h5 className="back-button m-0">Vehicle Details</h5>
          <button className='vehicle_status_button ms-3'>Active</button>
        </div>
        <div className="d-flex mt-5 mt-sm-0 detail-top-box1">
          {/* <div>
            <button
              onClick={() => setAssignOpen(true)}
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
            >
              Assign Driver
            </button>
          </div> */}
          <div>
            <button
              onClick={() => setOpen(true)}
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
            >
              Discontinue
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Edit
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5">
        <div className="">
          <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
          </div>
          {assignOpen && <AssignDriver onClose={() => setAssignOpen(false)} />}
          {open && <DiscontinueVehicle onClose={() => setOpen(false)} />}
          <Tabs options={options} updateState={updateOptions} />
          {options[0]?.status && (
            <div className="mt-7">
              <div className="container table-list">
                <div className="row">
                  <div className="col-lg-4">
                    <div className="w-100">
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Vehicle Number</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7"># xxxxx</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Vehicle Type</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Mini Truck</p>
                          </div>
                        </div>
                      </div>
                      {/* <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Fuel Type</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Electric</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Car Maker</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Mercedes-Benz</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Vehicle Model Name</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">Unimog U 4000</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Load Capacity</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">0.5T</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Vehicle Year</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">2016</p>
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <div className="row w-100">
                          <div className="col-4">
                            <p className="tit-8">Rate/KM</p>
                          </div>
                          <div className="col-8">
                            <p className="tit-7">$10.57</p>
                          </div>
                        </div>
                      </div> */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {options[1]?.status && (
            <>
              <div>
                <div className="container">
                  {[...new Array(10)]?.map((item, index) => (
                    <RFQCard
                      data={data}
                      key={index}
                      index={index}
                      type="drivers"
                      cancel={true}
                      onView={() => router.push(`/app/rfq-details/applied`)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
          {options[2]?.status && <Orders />}
        </div>
      </div>
    </div>
  );
};

export default VehicleDetails;
