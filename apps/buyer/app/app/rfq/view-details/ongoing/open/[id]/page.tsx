'use client';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { TableHeader } from '../../../../../../../components/table-header/TableHeader';
import ViewDetailsCard from '../../../../../../../components/cards/rfq-card';
// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import { Spinner } from '@wtx/shared/ui';
import { GET_ONGOING_OPEN_RFQ_QUOTE } from 'apps/buyer/graphql/queries';
import { useQuery } from '@apollo/client';
import moment from 'moment';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const [data, setData] = useState([]);
  const RfqId: any = params.id;
  const { loading, data: QueteData } = useQuery(GET_ONGOING_OPEN_RFQ_QUOTE, {
    variables: {
      input: {
        rfqId: RfqId,
        rfqType: 'Seller',
        sort: 'NEW_TO_OLD',
      },
    },
  });
  const OnGoing_Rfq_Detail = QueteData?.getQuotesRFQ?.items;
  console.log('OnGoing_Rfq_Detail', OnGoing_Rfq_Detail);
  const getRaisedList = () => {
    const list = OnGoing_Rfq_Detail?.map((item: any) => {
      return {
        successText: item?.quoteUpdated ? 'Quote updated!' : '',
        image:
          'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-dkd5ssshyum.png',
        title: 'Quote ID: ',
        title_value: `# ${item?.id}` || 'N/A',
        items: [
          {
            key: 'Sent By: ',
            value: item?.sellerName || 'N/A',
            index: 0,
            verified: item?.sellerVerified ? true : false,
          },
          {
            key: 'Product Name: ',
            value: item?.productName || 'N/A',
            index: 1,
          },
          {
            key: 'Sent Date: ',
            value: moment(item?.createdAt)
              .local()
              .format('D-MMM-YY, HH:mm')
              .toString(),
            index: 1,
          },
          {
            key: 'Product Rating: ',
            value: item?.productRating || 0,
            index: 2,
          },
          {
            key: 'Overall Estimated Amount: ',
            value: `$${item?.overallPrice || 'N/A'}`,
            index: 2,
          },
        ],
        actions: [
          {
            type: 'outlined',
            name: 'Message',
            handler: () => {
              //
            },
          },
          {
            type: 'outlined',
            name: 'View Quote',
            handler: () => {
              router.push(`/app/rfq/view-details/ongoing/quote/${RfqId}/${item?.id}`);
            },
          },
        ],
      };
    });
    setData(list);
  };
  useEffect(() => {
    getRaisedList();
  }, [OnGoing_Rfq_Detail]);
  return (
    <>
      <Spinner show={loading}>
        <div>
          <div className="container rfq-container1 p-0 m-0">
            <div className="d-flex flex-column flex-sm-row justify-content-end w-100 align-items-center mb-n5 mt-n2">
              <div className="w-100 w-sm-75">
                <TableHeader
                  isCalendar={false}
                  customFilter
                  statusOptions={['Filter 1']}
                  searchPlaceholder="Search"
                />
              </div>

              <button
                onClick={() => router.push('/app/rfq/raise-open-rfq')}
                className="btn-filled width-140px ms-1"
              >
                Raise Open RFQ
              </button>
            </div>
            <div className="d-flex justify-content-between detail-top-box2 ms-2">
              <div
                className="d-flex align-items-center cursor-pointer back-arrow-container mt-2"
                onClick={() => router.back()}
              >
                <i
                  className="fa fa-angle-left back-arrow"
                  style={{
                    fontSize: '25px',
                    marginRight: '10px',
                    color: '010101',
                  }}
                  aria-hidden="true"
                ></i>
                <h5 className="back-button m-0">View Details</h5>
              </div>
            </div>

            {data?.map((item) => (
              <>
                <ViewDetailsCard
                  data={item}
                  type="open"
                  key={item}
                  onView={() => router.push('/app/rfq-details/open-rfq')}
                />
              </>
            ))}
          </div>
        </div>
      </Spinner>
    </>
  );
}
