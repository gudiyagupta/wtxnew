'use client';
import { useQuery } from '@apollo/client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';

import RFQCard from '../../../components/cards/rfq-card-1';
import { BUYER_GET_RFQ_LIST } from '../../../graphql/queries/index';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import { formatDecimalPrice } from './accepted-action-needed';

const OngoingRFQ = (props: any) => {
  const router = useRouter();
  const { OngoingFilter, viewDetails, setViewDetails, OngoingsearchParam } =
    props;
  const [OngoingListData, setOngoingListData] = useState([]);
  const [SearchLoading, setsearchloading] = useState<boolean>(true);
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(5); // Set the number of items per page
  const { loading, data: RaisedData } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: OngoingFilter,
    },
  });
  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (OngoingsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              successText: item?.quote?.quoteUpdated
                ? 'Quote Updated'
                : item?.quote?.newQuote
                ? 'New Quote Received'
                : '',

              title_value: `# ${item?.id}`,
              subtitle1: item?.productName,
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
                      key: 'Quantity Ordered: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },
                    {
                      key: 'Amount: ',
                      value:     formatDecimalPrice(item?.productUnitPrice * item?.quantity),
                    
                      index: 0,
                    },
                    {
                      key: 'Sent to: ',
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
                      key: 'RFQ Expiry Date: ',
                      value: moment(item?.expiryDate)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                  ],

              actions: [
                !item.openRFQ
                  ? {
                      type: 'outlined',
                      name: 'Message',
                      handler: () => {
                        // Handler function for the Message action when item.openRFQ is true
                        // Need attention
                        if (item?.quote?.sellerId) {
                          localStorage.setItem(
                            'mDetails',
                            JSON.stringify({
                              sellerId: item?.quote?.sellerId,
                              name: item?.quote?.sellerName,
                              image: item?.quote?.sellerImage?.image,
                            })
                          );
                          window.location.href='/app/message'
                          // router.push('/app/message');
                        } else {
                          toast.error('No Seller Exist!');
                        }
                      },
                    }
                  : null, // If item.openRFQ is false, include null for the first action
                {
                  type: 'outlined',
                  name: 'View Details',
                  handler: () => {
                    item?.openRFQ
                      ?
                      window.location.href= `/app/rfq/view-details/ongoing/open/${item?.id}`
                      // GTI
                      //  routerr.push(
                      //     `/app/rfq/view-details/ongoing/open/${item?.id}`
                      //   )
                      : 
                      window.location.href= `/app/rfq/view-details/ongoing/invited/${item?.id}`
                      // GTI
                      // routerr.push(
                      //     `/app/rfq/view-details/ongoing/invited/${item?.id}`
                      //   );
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
          setOngoingListData(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = OngoingsearchParam.toLowerCase();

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
              subtitle1: item?.productName,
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
                      key: 'Quantity Ordered: ',
                      value: `${item?.quantity} ${item?.unit}`,
                      index: 0,
                    },
                    {
                      key: 'Amount: ',
                      value:formatDecimalPrice(item?.productUnitPrice * item?.quantity),
                   
                    
                     
                      index: 0,
                    },
                    {
                      key: 'Sent to: ',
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
                      key: 'RFQ Expiry Date: ',
                      value: moment(item?.expiryDate)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
                      index: 1,
                    },
                  ],

              actions: [
                !item.openRFQ
                  ? {
                      type: 'outlined',
                      name: 'Message',
                      handler: () => {
                        // Handler function for the Message action when item.openRFQ is true
                        // Need attention
                        if (item?.quote?.sellerId) {
                          localStorage.setItem(
                            'mDetails',
                            JSON.stringify({
                              sellerId: item?.quote?.sellerId,
                              name: item?.quote?.sellerName,
                              image: item?.quote?.sellerImage?.image,
                            })
                          );
                          window.location.href='/app/message'
                          // router.push('/app/message');
                        } else {
                          toast.error('No Seller Exist!');
                        }
                      },
                    }
                  : null, // If item.openRFQ is false, include null for the first action
                {
                  type: 'outlined',
                  name: 'View Details',
                  handler: () => {
                    item?.openRFQ
                      ?
                      window.location.href= `/app/rfq/view-details/ongoing/open/${item?.id}`
                      // GTI
                      //  routerr.push(
                      //     `/app/rfq/view-details/ongoing/open/${item?.id}`
                      //   )
                      :
                      window.location.href=  `/app/rfq/view-details/ongoing/invited/${item?.id}`
                      // GTI
                      //  routerr.push(
                      //     `/app/rfq/view-details/ongoing/invited/${item?.id}`
                      //   );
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
          setOngoingListData(FilteredData);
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
        getRaisedList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [OngoingsearchParam, OngoingFilter, RaisedProduct]);
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = OngoingListData.slice(indexOfFirstItem, indexOfLastItem);
  console.log('currentItems', currentItems);
  return (
    <>
      <Spinner show={loading || SearchLoading}>
        <div>
          <div className="container rfq-container1 p-0 m-0">
            {viewDetails && (
              <div className="d-flex justify-content-between detail-top-box2 border-0 ms-2 mb-n3">
                <div
                  className="d-flex align-items-center cursor-pointer back-arrow-container"
                  onClick={() => setViewDetails(false)}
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
                  <h5 className="back-button m-0">Details</h5>
                </div>
              </div>
            )}
            {!viewDetails && OngoingListData?.length !== 0 ? (
              OngoingListData?.map((item, index) => (
                <RFQCard
                  data={item}
                  type="open"
                  key={item}
                  onView={()  =>
                    {
                      window.location.href='/app/rfq-details/open-rfq'
                      // GTI
                      // routerr.push('/app/rfq-details/open-rfq')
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
        </div>
      </Spinner>
      <br />
      {/* <PaginatedItems
        itemsPerPage={itemsPerPage}
        items={OngoingListData}
        setItemOffset={setItemOffset}
       
      /> */}
    </>
  );
};

export default OngoingRFQ;
