'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { BUYER_GET_RFQ_LIST } from 'apps/buyer/graphql/queries';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsModal from '../../../components/modal/view-detail-modal';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from './accepted-action-needed';

const CancelledRFQ = (props: any) => {
  const router = useRouter();
  const [CancelListdata, setCancelListData] = useState([]);
  const [detail, setDetail] = useState([]);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(5); // Set the number of items per page
  const [open, setOpen] = useState(false);
  const [SearchLoading, setsearchloading] = useState<boolean>(true);
  const { CancelledFilter, CancelsearchParam } = props;
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: CancelledFilter,
    },
  });
  const handleDetail = (id: any) => {
    setOpen(true);
    const FilterReason = RaisedData?.searchRFQ?.items?.filter(
      (item: any) => item?.id === id
    );
    setDetail(FilterReason);
  };
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getCancelledList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (CancelsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              title_value: `# ${item?.id}`,
              subtitle1:
                item?.stage === 'PO_Received'
                  ? item?.quote?.productName
                  : item?.productName,
              subtitle2: 'Quantity Ordered: ',
              subtitle2_value: `${item?.quantity} ${item?.unit}`,
              items: item?.openRFQ
                ? [
                    {
                      key: 'Sourcing Quantity: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },

                    {
                      key: 'Posted on: ',
                      value: moment(item?.createdAt)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                  ]
                : [
                    {
                      key: 'Sourcing Quantity: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },
                    {
                      key: 'Seller Name: ',
                      value: item?.sellerName,
                      index: 0,
                    },
                    {
                      key: 'Posted on: ',
                      value: moment(item?.createdAt)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                    {
                      key: 'Overall Estimated Amount: ',
                      value:      formatDecimalPrice(item?.productUnitPrice * item?.quantity),
                    
                      index: 1,
                    },
                  ],
              actions: [
                {
                  type: 'outlined',
                  name: 'View Details',
                  handler: () => {
                    handleDetail(item?.id);
                  },
                },
              ],

              labels: [
                {
                  name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
                  type: 'basic',
                },
                {
                  name: 'Seller',
                  type: 'basic',
                },
              ],
            };
          });
          setsearchloading(false);
          setCancelListData(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = CancelsearchParam.toLowerCase();

            const matchesName = product.productName
              .toLowerCase()
              .includes(searchTerm);

            const matchesRFQID = product.id?.toLowerCase().includes(searchTerm);
            return matchesName || matchesRFQID;
          });
          const FilteredData = filtered?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              title_value: `# ${item?.id}`,
              subtitle1:
                item?.stage === 'PO_Received'
                  ? item?.quote?.productName
                  : item?.productName,
              subtitle2: 'Quantity Ordered: ',
              subtitle2_value: `${item?.quantity} ${item?.unit}`,
              items: item?.openRFQ
                ? [
                    {
                      key: 'Sourcing Quantity: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },

                    {
                      key: 'Posted on: ',
                      value: moment(item?.createdAt)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                  ]
                : [
                    {
                      key: 'Sourcing Quantity: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },
                    {
                      key: 'Seller Name: ',
                      value: item?.sellerName,
                      index: 0,
                    },
                    {
                      key: 'Posted on: ',
                      value: moment(item?.createdAt)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                    {
                      key: 'Overall Estimated Amount: ',
                      value:
                      formatDecimalPrice(item?.productUnitPrice * item?.quantity)
                    
                    ,
                     
                      index: 1,
                    },
                  ],
              actions: [
                {
                  type: 'outlined',
                  name: 'View Details',
                  handler: () => {
                    handleDetail(item?.id);
                  },
                },
              ],

              labels: [
                {
                  name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
                  type: 'basic',
                },
                {
                  name: 'Seller',
                  type: 'basic',
                },
              ],
            };
          });
          setsearchloading(false);
          setCancelListData(FilteredData);
        }
      }
    } catch (error) {
      console.log(error);
      setsearchloading(false);
    }
  };
  useEffect(() => {
    if (RaisedProduct) {
      const timer = setTimeout(() => {
        getCancelledList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [CancelsearchParam, CancelledFilter, RaisedProduct]);
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = CancelListdata.slice(indexOfFirstItem, indexOfLastItem);
  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div>
          <div className="container rfq-container1 p-0 m-0">
            {CancelListdata?.length !== 0 ? (
              CancelListdata?.map((item: any) => (
                <RFQCard
                  data={item}
                  type="open"
                  key={item}
                  onView={() => {
                    window.location.href='/app/rfq-details/open-rfq'
                  // }router.push('/app/rfq-details/open-rfq')
                  }
                }
                />
              ))
            ) : (
              <div className="d-flex align-items-center justify-content-center py-10">
                <p className="f-16">No Data To Display</p>
              </div>
            )}
          </div>
          {open && <ViewDetailsModal detail={detail} setOpen={setOpen} />}
        </div>
      </Spinner>
      <br />
      {/* <PaginatedItems
        itemsPerPage={itemsPerPage}
        items={CancelListdata}
        setItemOffset={setItemOffset}
      /> */}
    </>
  );
};

export default CancelledRFQ;
