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
    subtitle2: 'Phone Number: ',
    subtitle2_value: '(316) 555-0127',
    image:
      'https://s3-alpha-sig.figma.com/img/d6a6/fffd/2100d987b5946aa1df33cf0f6c34a418?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=RtyVOrrQC72kiTtvOwvYwNbN6MUAbclcOE0FQVNBcFd3LfuEq8LRvCZrCCja5bYGKD868JOySiZe6kPKttwGtMa9H-0TSrCN3quu8qkm--ccm92du6Uqwq-t3BeyIXG95fNDM6KR2Us0N0G7jvGr-IQcSJD0yXclJlJVF0N1VunUN7YV7-pig8HUFumKrxsvkBO0i0-Hb54Bgw0ZPFi9-rP10XIMvN3DxQAhWGioIFM3G5Mmkd7zDLPhXHtWFgDo~IbCWBFoXUak57iv2DZOfQsMOlCJtYDzqK3DLVPeHh7gRl3npMTEHJuFTbcjYKCLvvR9qUfaW--fW9uN~Mtk2w__',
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
      <div className="d-flex justify-content-between detail-top-box1">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Vehicle Name</h5>
        </div>
        <div className="h-50 d-flex mt-5 mt-sm-0 detail-top-box1">
          <div>
            <button className="btn-internal-2" onClick={() => setAssignOpen(true)} style={{ marginRight: '10px' }}>
              Assign Driver
            </button>
          </div>
          <div>
            <button className="btn-internal-1" onClick={() => setOpen(true)} style={{ marginRight: '10px' }}>
              Discontinue
            </button>
            <button
              className="btn-internal-1"
              style={{
                marginRight: '10px',
                background: '#183B59',
                color: 'white',
              }}
            >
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
              src="https://s3-alpha-sig.figma.com/img/8d28/9127/863dba79d8e9a1c2d2b01ce279512398?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=fy0pHzwfb6DC43GGvOAf0wtXvQEDjNjIaZQ3FvgTSD3oaF5yeW1z~~3vSGFQ9heFgO48sQn9OOJGz9E-17HS9NJcY7BDY0EPpGljsFPzeMRWIKAFTy--0t-jqjq0jcR0cPFcOBu8wAq-ltcXmScMW3R8BWukSrKzy4EthS6~L3BnqvhRQxAbP--stElc9nXVBXwHuhVGnmP7dieTxyU~IjGshpiHyIC2Ydv6ppJxLeAEr87NlTb0Z6FJ7K81Y-oL4wiY-mBe57M1366Cy5K4MMm4gY3IpT2KI~O6j8DoojuZ4KhP-FHbOaPGkO0-qy8lHkJDzrOenCJJzRZk0EGZ-w__"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://s3-alpha-sig.figma.com/img/8d28/9127/863dba79d8e9a1c2d2b01ce279512398?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=fy0pHzwfb6DC43GGvOAf0wtXvQEDjNjIaZQ3FvgTSD3oaF5yeW1z~~3vSGFQ9heFgO48sQn9OOJGz9E-17HS9NJcY7BDY0EPpGljsFPzeMRWIKAFTy--0t-jqjq0jcR0cPFcOBu8wAq-ltcXmScMW3R8BWukSrKzy4EthS6~L3BnqvhRQxAbP--stElc9nXVBXwHuhVGnmP7dieTxyU~IjGshpiHyIC2Ydv6ppJxLeAEr87NlTb0Z6FJ7K81Y-oL4wiY-mBe57M1366Cy5K4MMm4gY3IpT2KI~O6j8DoojuZ4KhP-FHbOaPGkO0-qy8lHkJDzrOenCJJzRZk0EGZ-w__"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://s3-alpha-sig.figma.com/img/8d28/9127/863dba79d8e9a1c2d2b01ce279512398?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=fy0pHzwfb6DC43GGvOAf0wtXvQEDjNjIaZQ3FvgTSD3oaF5yeW1z~~3vSGFQ9heFgO48sQn9OOJGz9E-17HS9NJcY7BDY0EPpGljsFPzeMRWIKAFTy--0t-jqjq0jcR0cPFcOBu8wAq-ltcXmScMW3R8BWukSrKzy4EthS6~L3BnqvhRQxAbP--stElc9nXVBXwHuhVGnmP7dieTxyU~IjGshpiHyIC2Ydv6ppJxLeAEr87NlTb0Z6FJ7K81Y-oL4wiY-mBe57M1366Cy5K4MMm4gY3IpT2KI~O6j8DoojuZ4KhP-FHbOaPGkO0-qy8lHkJDzrOenCJJzRZk0EGZ-w__"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://s3-alpha-sig.figma.com/img/8d28/9127/863dba79d8e9a1c2d2b01ce279512398?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=fy0pHzwfb6DC43GGvOAf0wtXvQEDjNjIaZQ3FvgTSD3oaF5yeW1z~~3vSGFQ9heFgO48sQn9OOJGz9E-17HS9NJcY7BDY0EPpGljsFPzeMRWIKAFTy--0t-jqjq0jcR0cPFcOBu8wAq-ltcXmScMW3R8BWukSrKzy4EthS6~L3BnqvhRQxAbP--stElc9nXVBXwHuhVGnmP7dieTxyU~IjGshpiHyIC2Ydv6ppJxLeAEr87NlTb0Z6FJ7K81Y-oL4wiY-mBe57M1366Cy5K4MMm4gY3IpT2KI~O6j8DoojuZ4KhP-FHbOaPGkO0-qy8lHkJDzrOenCJJzRZk0EGZ-w__"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://s3-alpha-sig.figma.com/img/8d28/9127/863dba79d8e9a1c2d2b01ce279512398?Expires=1711324800&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=fy0pHzwfb6DC43GGvOAf0wtXvQEDjNjIaZQ3FvgTSD3oaF5yeW1z~~3vSGFQ9heFgO48sQn9OOJGz9E-17HS9NJcY7BDY0EPpGljsFPzeMRWIKAFTy--0t-jqjq0jcR0cPFcOBu8wAq-ltcXmScMW3R8BWukSrKzy4EthS6~L3BnqvhRQxAbP--stElc9nXVBXwHuhVGnmP7dieTxyU~IjGshpiHyIC2Ydv6ppJxLeAEr87NlTb0Z6FJ7K81Y-oL4wiY-mBe57M1366Cy5K4MMm4gY3IpT2KI~O6j8DoojuZ4KhP-FHbOaPGkO0-qy8lHkJDzrOenCJJzRZk0EGZ-w__"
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
                        <p className="tit-8">User Name</p>
                        <p className="tit-7">Century Agro Pvt. Ltd</p>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <p className="tit-8">User Address</p>
                        <p className="tit-7">City Name, State</p>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <p className="tit-8">Rating</p>
                        <p className="tit-7">4.2/5</p>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <p className="tit-8">Present on platform since</p>
                        <p className="tit-7">2 yrs</p>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <p className="tit-8">Avg orders/year</p>
                        <p className="tit-7">25</p>
                      </div>
                      <div className="d-flex align-items-center info-item1">
                        <p className="tit-8">Business Category</p>
                        <p className="tit-7">Raw Seeds</p>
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
                  {[...new Array(10)]?.map((item) => (
                    <RFQCard
                      data={data}
                      key={item}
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
