'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AcceptedRFQCard from '../../../components/cards/accepted-rfq-card';
import moment from 'moment';
import { AnyARecord } from 'dns';

const AppliedRFQ = (props: any) => {
  const router = useRouter();
  const apiData = props?.data?.getRfqList?.list;

  const newArray: {
    title: string;
    title_value: string;
    subtitle1: string;
    subtitle2: string;
    subtitle2_value: string;
    subtitle3: string;
    subtitle3_value: string;
    subtitle4: string;
    subtitle4_value: string;
    subtitle5: string;
    subtitle5_value: string;
  }[] = [];

  const [selctedTabIndex, setSelctedTabIndex] = useState('0');
  const [options, setOptions] = useState([
    {
      name: 'Accepted',
      status: false,
    },
    // {
    //   name: 'Logistics',
    //   status: false,
    // },
  ]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    window.localStorage.setItem('AppliedRFQTabIndex', index.toString());
    setOptions(updatedStatus);
  };

  useEffect(() => {
    const getTabIndex =
      window.localStorage.getItem('AppliedRFQTabIndex') || '0';
    setSelctedTabIndex(getTabIndex);
  }, [options]);

  apiData?.forEach((item: any, index: number) => {
    const newItem :any= {
      title: 'PO ID:',
      title_value: `${item?.poId}`,
      subtitle1: `${item?.productName}`,
      subtitle2: 'Sourcing Quantity: ',
      subtitle2_value: `${item?.quantity} ${item?.unit}`,
      subtitle3: 'Posted On: ',
      subtitle3_value: `${moment(item?.createdAt).format('MM/DD/YYYY, HH:mm')}`,
      // subtitle4: 'Seller Name: ',
      // subtitle4_value: `${item?.sellerName}`,
      subtitle5: 'Overall Estimated Amount: ',
      subtitle5_value: `$${item?.expectedPrice}`,
      id: item?.id,
      // isLoagistic: item?.isLogisticAssign,
      // canApplyForLogistic: item?.canApplyForLogistic,
      buyerId:item?.buyerId,
      buyerName:item?.buyerName,
      buyerImage:'',
    };
    newArray.push(newItem);
  });

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        <div>
          <ul className="nav nav-tabs applied-tab">
            {options.map((item: any, index: number) => (
              <li className="nav-item" key={index}>
                <a
                  className={`nav-link ${
                    (item?.status || selctedTabIndex === index.toString()) &&
                    'active'
                  }`}
                  aria-current="page"
                  onClick={() => updateOptions(index)}
                >
                  {item?.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {newArray?.length > 0 ? (
          <>
            {newArray?.map((item: any, index: number) => (
              <AcceptedRFQCard
                data={item}
                index={index}
                key={index}
                type="applied"
                onViewQuote={() =>{
                  window.location.href='/app/rfq/view-quote'
                }}
                //  router.push('/app/rfq/view-quote')}
                onViewRaiseRFQ={() =>
                {
                  window.location.href=`/app/rfq/raise-rfq/${item?.title_value}`
                }
                  // router.push(`/app/rfq/raise-rfq/${item?.title_value}`)
                }
                cancel={true}
                onView={() =>
                {
                  window.location.href=`/app/rfq-details/applied-${item?.title_value}`
                }
                  // router.push(`/app/rfq-details/applied-${item?.title_value}`)
                }
                options={options}
                selctedTabIndex={selctedTabIndex}
              />
            ))}
          </>
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-4">
              <i className="fa fa-warning me-2" />
              No List Found
            </h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppliedRFQ;
